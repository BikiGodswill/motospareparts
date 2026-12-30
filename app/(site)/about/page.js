import ContentPage from "@/components/ContentPage";
import { getSettings } from "@/lib/data";
import { pageMeta } from "@/lib/seo";
import { about } from "@/lib/defaultContent";

export const generateMetadata = () => pageMeta("/about", { title: "About Us" });

export default async function About() {
  const s = await getSettings();
  return (
    <ContentPage
      title="About"
      path="/about"
      source={s.about_body || about(s)}
    />
  );
}
