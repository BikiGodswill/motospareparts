import PageHero from "@/components/PageHero";
import TileGrid from "@/components/TileGrid";
import { listBrands } from "@/lib/data";
import { pageMeta } from "@/lib/seo";

export const generateMetadata = () => pageMeta("/brands", { title: "Brands" });

export default async function Brands() {
  return (<><PageHero title="Brands" crumbs={[["Brands", "/brands"]]} />
    <div className="wrap py-10"><TileGrid items={await listBrands()} base="/brands" imageKey="logo_url" empty="No brands yet." /></div></>);
}
