import ContentPage from "@/components/ContentPage";
import { getSettings } from "@/lib/data";
import { pageMeta } from "@/lib/seo";
import { faq } from "@/lib/defaultContent";

export const generateMetadata = () => pageMeta("/faq", { title: "Frequently Asked Questions" });

export default async function Faq() {
  const s = await getSettings();
  return <ContentPage title="FAQ" path="/faq" source={s.faq_body || faq(s)} />;
}
