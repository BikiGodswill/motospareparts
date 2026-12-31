import PageHero from "@/components/PageHero";
import TileGrid from "@/components/TileGrid";
import { listCategories } from "@/lib/data";
import { pageMeta } from "@/lib/seo";

export const generateMetadata = () => pageMeta("/categories", { title: "Part Categories" });

export default async function Categories() {
  return (<><PageHero title="Categories" crumbs={[["Categories", "/categories"]]} />
    <div className="wrap py-10"><TileGrid items={(await listCategories()).filter((c) => !c.parent_id)} base="/categories" imageKey="image_url" empty="No categories yet." /></div></>);
}
