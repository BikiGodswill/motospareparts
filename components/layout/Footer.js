import Image from "next/image";
import Link from "next/link";
import { NAV } from "./nav";
import { LOGO } from "@/lib/utils";

export default function Footer({ settings: s }) {
  const social = [["Facebook", s.facebook_url], ["Instagram", s.instagram_url], ["YouTube", s.youtube_url]].filter(([, url]) => url);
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
          <p className="mt-4 flex gap-4">{social.map(([l, url]) => <a key={l} href={url} target="_blank" rel="noopener noreferrer" className="hover:text-racing">{l}</a>)}</p>
        </div>
      </div>
    </footer>
  );
}
