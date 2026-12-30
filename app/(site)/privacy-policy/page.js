import ContentPage from "@/components/ContentPage";
import { getSettings } from "@/lib/data";
import { pageMeta } from "@/lib/seo";
import { privacy } from "@/lib/defaultContent";

export const generateMetadata = () => pageMeta("/privacy-policy", { title: "Privacy Policy" });

export default async function Privacy() {
  const s = await getSettings();
  return <ContentPage title="Privacy Policy" path="/privacy-policy" source={s.privacy_body || privacy(s)} />;
}
