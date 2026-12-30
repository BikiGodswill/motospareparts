import { FaWhatsapp, FaFacebookMessenger, FaEnvelope } from "react-icons/fa";
import PageHero from "@/components/PageHero";
import QuoteForm from "@/components/quote/QuoteForm";
import QuoteButton from "@/components/quote/QuoteButton";
import { getSettings } from "@/lib/data";
import { pageMeta } from "@/lib/seo";
import { whatsappLink } from "@/lib/utils";

export const generateMetadata = () => pageMeta("/contact", { title: "Contact Us" });

export default async function Contact() {
  const s = await getSettings();
  const wa = whatsappLink(s.whatsapp);
  return (
    <>
      <PageHero title="Contact" crumbs={[["Contact", "/contact"]]} />
      <div className="wrap grid gap-8 py-10 lg:grid-cols-2">
        <div className="space-y-5">
          <address className="glass space-y-1 p-6 not-italic">
            <p className="font-display text-2xl uppercase">{s.business_name}</p>
            <p>{s.category_label}</p><p>{s.location}</p><p>{s.email}</p>
            {s.business_hours && <p className="whitespace-pre-line text-white/60">{s.business_hours}</p>}
          </address>
          <div className="flex flex-wrap gap-3">
            <a className="btn btn-dark" href={`mailto:${s.email}`}><FaEnvelope aria-hidden /> Email</a>
            {wa && <a className="btn btn-dark" href={wa} target="_blank" rel="noopener noreferrer"><FaWhatsapp aria-hidden /> WhatsApp</a>}
            {s.messenger_url && <a className="btn btn-dark" href={s.messenger_url} target="_blank" rel="noopener noreferrer"><FaFacebookMessenger aria-hidden /> Messenger</a>}
            <QuoteButton />
          </div>
        </div>
        <section className="gradient-border p-6"><h2 className="mb-4 text-2xl font-bold">Send a message</h2><QuoteForm /></section>
      </div>
    </>
  );
}
