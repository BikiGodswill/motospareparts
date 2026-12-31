import Link from "next/link";
import { notFound } from "next/navigation";
import ActionForm from "@/components/admin/ActionForm";
import ActionButton from "@/components/admin/ActionButton";
import CopyButton from "@/components/admin/CopyButton";
import StatusBadge from "@/components/admin/StatusBadge";
import { setQuoteStatus, archiveQuote, deleteQuote, resendNotification, setSourcing } from "@/app/admin/actions/quotes";
import { requireRole, MANAGERS } from "@/lib/auth";
import { QUOTE_STATUS, REQUEST_TYPE, SOURCING, formatPrice, whatsappLink } from "@/lib/utils";

export default async function Quote({ params }) {
  const { id } = await params;
  const { db } = await requireRole(MANAGERS);
  const { data: q } = await db.from("quote_requests").select("*,products(slug)").eq("id", id).maybeSingle();
  if (!q) notFound();
  const { data: s } = await db.from("site_settings").select("business_name").single();
  const product = q.product_name_snapshot || "your enquiry";
  const greeting = `Hello ${q.customer_name}, this is ${s.business_name} about your request for ${product}.`;
  const rows = [["Email", q.customer_email], ["WhatsApp / phone", q.customer_phone], ["Product", q.product_name_snapshot], ["Request type", REQUEST_TYPE[q.request_type]],
    ["Price at request", q.product_name_snapshot && formatPrice(q.product_price_snapshot, q.currency_snapshot || "USD")],
    ["SKU", q.product_sku_snapshot], ["Received", new Date(q.created_at).toUTCString()], ["Admin email", q.email_status], ["Email error", q.email_error]];
  return (
    <div className="max-w-2xl space-y-5">
      <h1 className="title">{q.customer_name}</h1>
      <StatusBadge status={q.status} />
      <dl className="divide-y divide-white/10">{rows.filter(([, v]) => v).map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2 text-sm"><dt className="text-white/50">{k}</dt><dd className="break-all text-right">{v}</dd></div>)}</dl>
      <p className="glass whitespace-pre-line p-4">{q.customer_message}</p>
      <section><h2 className="mb-2 text-xl font-bold">Contact customer</h2>
        <div className="flex flex-wrap gap-2">
          <a className="btn btn-red" href={`mailto:${encodeURIComponent(q.customer_email)}?subject=${encodeURIComponent(`Your request: ${product}`)}&body=${encodeURIComponent(greeting)}`}>Email</a>
          <a className="btn btn-red" target="_blank" rel="noopener noreferrer" href={whatsappLink(q.customer_phone, greeting)}>WhatsApp</a>
          <CopyButton text={q.customer_email} label="Copy email" /><CopyButton text={q.customer_phone} label="Copy number" />
          {q.products && <Link className="btn btn-dark" href={`/products/${q.products.slug}`}>Open product</Link>}
        </div>
      </section>
      {q.product_name_snapshot && (
        <ActionForm action={setSourcing.bind(null, q.id)} submit="Save availability">
          <label className="block"><span className="label">Can we supply it?</span><select key={q.sourcing || ""} name="sourcing" defaultValue={q.sourcing || ""} className="input"><option value="">Not checked yet</option>{Object.entries(SOURCING).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        </ActionForm>
      )}
      <ActionForm action={setQuoteStatus.bind(null, q.id)} submit="Update status">
        <label className="block"><span className="label">Status</span><select key={q.status} name="status" defaultValue={q.status} className="input">{Object.entries(QUOTE_STATUS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
      </ActionForm>
      <div className="flex flex-wrap gap-2">
        <ActionButton action={resendNotification.bind(null, q.id)}>Resend notification</ActionButton>
        <ActionButton action={archiveQuote.bind(null, q.id, !q.archived_at)}>{q.archived_at ? "Restore" : "Archive"}</ActionButton>
        <ActionButton confirm="Permanently delete this quote?" action={deleteQuote.bind(null, q.id)}>Delete</ActionButton>
      </div>
    </div>
  );
}
