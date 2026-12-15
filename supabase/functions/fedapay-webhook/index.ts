import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

async function verifyFedaPaySignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string
): Promise<boolean> {
  if (!signatureHeader || !secret) return false;

  try {
    const parts: Record<string, string> = {};
    for (const part of signatureHeader.split(",")) {
      const [key, ...rest] = part.split("=");
      parts[key.trim()] = rest.join("=").trim();
    }

    const timestamp = parts["t"];
    const signature = parts["s"];
    if (!timestamp || !signature) return false;

    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const signed = await crypto.subtle.sign("HMAC", key, encoder.encode(`${timestamp}.${rawBody}`));
    const expected = Array.from(new Uint8Array(signed)).map(b => b.toString(16).padStart(2, "0")).join("");

    if (expected.length !== signature.length) return false;
    let mismatch = 0;
    for (let i = 0; i < expected.length; i++) {
      mismatch |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
    }
    return mismatch === 0;
  } catch (e) {
    console.error("Signature verification error:", e);
    return false;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const webhookSecret = Deno.env.get("FEDAPAY_WEBHOOK_SECRET");
    if (!webhookSecret) {
      console.error("FEDAPAY_WEBHOOK_SECRET is not configured");
      return new Response(JSON.stringify({ error: "Server misconfiguration" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const signatureHeader = req.headers.get("x-fedapay-signature");
    const rawBody = await req.text();

    if (!(await verifyFedaPaySignature(rawBody, signatureHeader, webhookSecret))) {
      console.error("Invalid FedaPay webhook signature");
      return new Response(JSON.stringify({ error: "Invalid signature" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const body = JSON.parse(rawBody);
    console.log("FedaPay webhook received:", JSON.stringify({ event: body.event || body.name, transaction_id: (body.entity || body.object || body)?.id, status: (body.entity || body.object || body)?.status }));

    const event = body.event || body.name;
    const entity = body.entity || body.object || body;
    const transactionId = entity?.id || entity?.transaction_id;
    const status = entity?.status;

    if (!transactionId) {
      console.error("No transaction ID in webhook payload");
      return new Response(JSON.stringify({ received: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const refId = String(transactionId);

    // Map FedaPay status to our status
    let newStatus: "pending" | "success" | "failed" = "pending";
    if (
      status === "approved" ||
      status === "transferred" ||
      event === "transaction.approved"
    ) {
      newStatus = "success";
    } else if (
      status === "declined" ||
      status === "canceled" ||
      status === "refunded" ||
      event === "transaction.declined" ||
      event === "transaction.canceled"
    ) {
      newStatus = "failed";
    }

    // Find transaction by FedaPay reference
    const { data: txn, error: findErr } = await supabase
      .from("transactions")
      .select("*")
      .eq("reference_fedapay", refId)
      .maybeSingle();

    if (findErr) {
      console.error("Error finding transaction:", findErr);
    }

    if (txn) {
      const updateData: Record<string, unknown> = { status: newStatus };

      // Extract payment method if available
      if (entity?.mode || entity?.payment_method) {
        updateData.payment_method = entity.mode || entity.payment_method;
      }

      const { error: updateErr } = await supabase
        .from("transactions")
        .update(updateData)
        .eq("id", txn.id);

      if (updateErr) {
        console.error("Error updating transaction:", updateErr);
      }

      // If payment successful, update related deal status
      if (newStatus === "success" && txn.deal_id) {
        await supabase
          .from("deals")
          .update({ deal_status: "active", payment_status: "paid" })
          .eq("id", txn.deal_id);
      }

      // Create notification for user
      if (newStatus === "success") {
        await supabase.from("notifications").insert({
          user_id: txn.user_id,
          title: "Paiement confirmé",
          message: `Votre paiement de ${txn.amount_total} ${txn.currency} a été confirmé. Facture: ${txn.invoice_number}`,
          channel: "inapp",
        });
      } else if (newStatus === "failed") {
        await supabase.from("notifications").insert({
          user_id: txn.user_id,
          title: "Paiement échoué",
          message: `Votre paiement de ${txn.amount_total} ${txn.currency} a échoué.`,
          channel: "inapp",
        });
      }
    } else {
      console.warn("Transaction not found for FedaPay ref:", refId);
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("Webhook error:", error);
    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
