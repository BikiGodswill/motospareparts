import Image from "next/image";
import Link from "next/link";
import { FaFacebookF, FaInstagram, FaYoutube, FaWhatsapp, FaFacebookMessenger } from "react-icons/fa";
import { NAV } from "./nav";
import { LOGO, whatsappLink } from "@/lib/utils";

export default function Footer({ settings: s }) {
  const social = [["Facebook", s.facebook_url, FaFacebookF], ["Instagram", s.instagram_url, FaInstagram], ["YouTube", s.youtube_url, FaYoutube],
    ["WhatsApp", whatsappLink(s.whatsapp), FaWhatsapp], ["Messenger", s.messenger_url, FaFacebookMessenger]].filter(([, url]) => url);
  return (
    <footer className="mt-20 border-t border-racing/30 bg-gradient-to-b from-charcoal to-black pb-24 pt-12 text-sm text-white/65">
      <div className="wrap grid gap-8 md:grid-cols-3">
        <address className="space-y-1 not-italic">
          <Image src={s.logo_url || LOGO} alt={`${s.business_name} logo`} width={112} height={112} className="mb-2 h-28 w-28 object-contain" />
          <p className="font-display text-xl uppercase text-white">{s.business_name}</p>
          <p>{s.category_label}</p><p>{s.location}</p>
          <p><a href={`mailto:${s.email}`} className="hover:text-racing">{s.email}</a></p>
          {s.business_hours && <p className="whitespace-pre-line">{s.business_hours}</p>}
        </address>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-2">
          {[...NAV, ["Blog", "/blog"], ["FAQ", "/faq"], ["Privacy", "/privacy-policy"], ["Terms", "/terms"]].map(([l, h]) => <Link key={h} href={h} className="hover:text-racing">{l}</Link>)}
        </nav>
        <div>
          <p className="label">Markets</p><p>{s.markets}</p>
          {social.length > 0 && (
            <>
              <p className="label mt-4">Follow us</p>
              <ul className="flex flex-wrap gap-3">
                {social.map(([label, url, Icon]) => (
                  <li key={label}><a href={url} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className="glass grid h-11 w-11 place-items-center rounded-full text-lg hover:border-racing hover:text-racing"><Icon aria-hidden /></a></li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </footer>
  );
}
