import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import FloatingActions from "@/components/layout/FloatingActions";
import JsonLd from "@/components/JsonLd";
import { getSettings } from "@/lib/data";
import { businessSchema, websiteSchema } from "@/lib/seo";
import { whatsappLink } from "@/lib/utils";

export const revalidate = 60;

export async function generateMetadata() {
  const s = await getSettings();
  return s.favicon_url ? { icons: { icon: s.favicon_url } } : {};
}

export default async function SiteLayout({ children }) {
  const s = await getSettings();
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-racing focus:p-3"
      >
        Skip to content
      </a>
      <JsonLd data={businessSchema(s)} />
      <JsonLd data={websiteSchema(s)} />
      <Header name={s.business_name} logo={s.logo_url} />
      <main id="main" className="min-h-[60vh]">
        {children}
      </main>
      <Footer settings={s} />
      <FloatingActions
        whatsapp={whatsappLink(s.whatsapp)}
        messenger={s.messenger_url}
      />
    </>
  );
}
