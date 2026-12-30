import ContentPage from "@/components/ContentPage";
import { getSettings } from "@/lib/data";
import { pageMeta } from "@/lib/seo";
import { terms } from "@/lib/defaultContent";

export const generateMetadata = () => pageMeta("/terms", { title: "Terms" });

export default async function Terms() {
  const s = await getSettings();
  return <ContentPage title="Terms" path="/terms" source={s.terms_body || terms(s)} />;
}
