import{u as L,r,j as e,A as h,B as x,am as c,C as R,f as w,k as g,s as _}from"./index-CnwS5lL6.js";import{L as E}from"./LoadingSpinner-1Euowynp.js";import{E as S}from"./EmptyState-C2aXswbA.js";import{R as $,D as A}from"./receipt-eR1-2OPJ.js";import{F as T}from"./file-text-BuuBjVJF.js";function I(){const{user:n}=L(),[i,j]=r.useState([]),[b,l]=r.useState(!0),[v,d]=r.useState(null),m=async()=>{if(!n)return;l(!0),d(null);const{data:s,error:t}=await _.from("transactions").select("*").order("created_at",{ascending:!1});t?d(t.message):j(s||[]),l(!1)};r.useEffect(()=>{m()},[n]);const u={pending:{label:"En attente",color:"bg-warning/15 text-warning border-warning/30"},success:{label:"Réussi",color:"bg-success/15 text-success border-success/30"},failed:{label:"Échoué",color:"bg-destructive/15 text-destructive border-destructive/30"}},y={on_hold:"En séquestre",released:"Libéré",disputed:"Litige"},N=s=>{var f;const t=`
═══════════════════════════════════════
        FACTURE TRADELINK
═══════════════════════════════════════

Numéro: ${s.invoice_number}
Date: ${new Date(s.created_at).toLocaleDateString("fr-FR")}

───────────────────────────────────────
Montant du service:     ${c(s.currency)} ${s.amount_service.toLocaleString("fr-FR")}
Commission TRADELINK:   ${c(s.currency)} ${s.commission_tradelink.toLocaleString("fr-FR")}
───────────────────────────────────────
TOTAL PAYÉ:             ${c(s.currency)} ${s.amount_total.toLocaleString("fr-FR")}

Méthode: ${s.payment_method||"N/A"}
Statut: ${((f=u[s.status])==null?void 0:f.label)||s.status}

═══════════════════════════════════════
TRADELINK - Plateforme B2B
gracias-bidossessi.github.io/tradelink-b2b
═══════════════════════════════════════
    `.trim(),a=new Blob([t],{type:"text/plain;charset=utf-8"}),p=URL.createObjectURL(a),o=document.createElement("a");o.href=p,o.download=`${s.invoice_number}.txt`,o.click(),URL.revokeObjectURL(p)};return b?e.jsx(h,{children:e.jsx("div",{className:"container py-6",children:e.jsx(E,{size:"lg",text:"Chargement...",className:"py-20"})})}):e.jsx(h,{children:e.jsxs("div",{className:"container py-6 max-w-3xl",children:[e.jsxs("div",{className:"flex items-center gap-3 mb-6",children:[e.jsx("div",{className:"w-10 h-10 rounded-lg bg-primary flex items-center justify-center",children:e.jsx($,{className:"h-5 w-5 text-primary-foreground"})}),e.jsxs("div",{children:[e.jsx("h1",{className:"text-2xl font-bold",children:"Mes Transactions"}),e.jsx("p",{className:"text-sm text-muted-foreground",children:"Historique et factures"})]})]}),v?e.jsxs("div",{className:"text-center py-12 space-y-3",children:[e.jsx("p",{className:"text-muted-foreground",children:"Impossible de charger vos transactions."}),e.jsx(x,{variant:"outline",size:"sm",onClick:()=>void m(),children:"Réessayer"})]}):i.length===0?e.jsx(S,{icon:T,title:"Aucune transaction",description:"Vos transactions apparaîtront ici après un paiement."}):e.jsx("div",{className:"space-y-3",children:i.map(s=>{const t=c(s.currency),a=u[s.status]||{label:s.status,color:""};return e.jsx(R,{children:e.jsx(w,{className:"p-4",children:e.jsxs("div",{className:"flex flex-col sm:flex-row sm:items-center justify-between gap-3",children:[e.jsxs("div",{className:"space-y-1",children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("span",{className:"font-mono text-sm font-medium",children:s.invoice_number}),e.jsx(g,{variant:"outline",className:a.color,children:a.label}),s.status==="success"&&e.jsx(g,{variant:"outline",className:"text-xs",children:y[s.escrow_status]||s.escrow_status})]}),e.jsxs("p",{className:"text-xs text-muted-foreground",children:[new Date(s.created_at).toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"}),s.payment_method&&` • ${s.payment_method}`]})]}),e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsxs("div",{className:"text-right",children:[e.jsxs("p",{className:"font-semibold",children:[t," ",s.amount_total.toLocaleString("fr-FR")]}),e.jsxs("p",{className:"text-xs text-muted-foreground",children:["dont ",t," ",s.commission_tradelink.toLocaleString("fr-FR")," commission"]})]}),s.status==="success"&&e.jsx(x,{size:"sm",variant:"outline",onClick:()=>N(s),children:e.jsx(A,{className:"h-4 w-4"})})]})]})})},s.id)})})]})})}export{I as default};
