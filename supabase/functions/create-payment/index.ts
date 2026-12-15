import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const COMMISSION_RATE = 0.03;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const FEDAPAY_SECRET_KEY = Deno.env.get("FEDAPAY_SECRET_KEY");
    if (!FEDAPAY_SECRET_KEY) {
      throw new Error("FEDAPAY_SECRET_KEY is not configured");
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(
      authHeader.replace("Bearer ", "")
    );
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = claimsData.claims.sub as string;

    const { amount_service, currency, supplier_offer_id, deal_id, description, customer } =
      await req.json();

    const MAX_AMOUNT = 10_000_000; // business ceiling
    if (
      amount_service === undefined ||
      amount_service === null ||
      typeof amount_service !== "number" ||
      !Number.isFinite(amount_service) ||
      amount_service <= 0 ||
      amount_service > MAX_AMOUNT ||
      !Number.isSafeInteger(Math.round(amount_service))
    ) {
      return new Response(
        JSON.stringify({ error: "Invalid amount" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const allowedCurrencies = new Set(["XOF", "XAF", "USD", "EUR", "NGN", "GHS"]);
    if (currency && !allowedCurrencies.has(String(currency))) {
      return new Response(
        JSON.stringify({ error: "Unsupported currency" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const commission = Math.round(amount_service * COMMISSION_RATE);
    const totalAmount = amount_service + commission;

    // Create transaction record
    const { data: txn, error: txnError } = await supabase
      .from("transactions")
      .insert({
        user_id: userId,
        amount_service,
        commission_tradelink: commission,
        amount_total: totalAmount,
        currency: currency || "XOF",
        supplier_offer_id: supplier_offer_id || null,
        deal_id: deal_id || null,
        status: "pending",
        escrow_status: "on_hold",
      })
      .select()
      .single();

    if (txnError) {
      console.error("Transaction insert error:", txnError);
      throw new Error("Failed to create transaction");
    }

    // Create FedaPay transaction
    const fedapayRes = await fetch("https://api.fedapay.com/v1/transactions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${FEDAPAY_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        description: description || `Paiement TRADELINK - ${txn.invoice_number}`,
        amount: totalAmount,
        currency: { iso: currency || "XOF" },
        callback_url: `${Deno.env.get("SUPABASE_URL")}/functions/v1/fedapay-webhook`,
        customer: customer || {},
      }),
    });

    const fedapayData = await fedapayRes.json();

    if (!fedapayRes.ok) {
      console.error("FedaPay error:", fedapayData);
      // Update transaction as failed
      await supabase
        .from("transactions")
        .update({ status: "failed" })
        .eq("id", txn.id);
      throw new Error("FedaPay transaction creation failed");
    }

    const fedapayTxnId = fedapayData.v1?.transaction?.id || fedapayData.id;

    // Update with FedaPay reference
    await supabase
      .from("transactions")
      .update({ reference_fedapay: String(fedapayTxnId) })
      .eq("id", txn.id);

    // Generate payment token/URL
    const tokenRes = await fetch(
      `https://api.fedapay.com/v1/transactions/${fedapayTxnId}/token`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${FEDAPAY_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const tokenData = await tokenRes.json();
    const paymentUrl = tokenData.url || tokenData.v1?.url;
    const token = tokenData.token || tokenData.v1?.token;

    return new Response(
      JSON.stringify({
        transaction_id: txn.id,
        invoice_number: txn.invoice_number,
        amount_service,
        commission_tradelink: commission,
        amount_total: totalAmount,
        payment_url: paymentUrl,
        payment_token: token,
        fedapay_id: fedapayTxnId,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Payment error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
