import PageHero from "@/components/PageHero";
import Catalogue from "@/components/catalogue/Catalogue";

export const metadata = { title: "Search parts", robots: { index: false, follow: true } };

export default async function Search({ searchParams }) {
  const params = await searchParams;
  return (<><PageHero title={params.q ? `Results for "${params.q}"` : "Search"} crumbs={[["Search", "/search"]]} /><Catalogue params={params} path="/search" /></>);
}
