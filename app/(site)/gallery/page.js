import PageHero from "@/components/PageHero";
import GalleryGrid from "@/components/gallery/GalleryGrid";
import { publicDb } from "@/lib/supabase/public";
import { pageMeta } from "@/lib/seo";

export const generateMetadata = () => pageMeta("/gallery", { title: "Gallery" });

export default async function Gallery() {
  const { data, error } = await publicDb().from("gallery_images").select("*").order("sort_order").order("created_at", { ascending: false }).limit(300);
  if (error) throw error;
  return (<><PageHero title="Gallery" crumbs={[["Gallery", "/gallery"]]} /><div className="wrap py-10"><GalleryGrid items={data} /></div></>);
}
