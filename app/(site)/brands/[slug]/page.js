import PageHero from "@/components/PageHero";
import Catalogue from "@/components/catalogue/Catalogue";
import { listBrands, missing } from "@/lib/data";
import { pageMeta } from "@/lib/seo";
import { safeUrl } from "@/lib/utils";

const find = async (slug) => (await listBrands()).find((b) => b.slug === slug);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const b = await find(slug);
  return b ? pageMeta(`/brands/${slug}`, { title: b.seo_title || `${b.name} parts`, description: b.seo_description || b.description, image: b.logo_url }) : {};
}

export default async function Brand({ params, searchParams }) {
  const { slug } = await params;
  const b = (await find(slug)) || (await missing(`/brands/${slug}`));
  return (<><PageHero title={b.name} text={[b.country, b.description].filter(Boolean).join(". ")} crumbs={[["Brands", "/brands"], [b.name, `/brands/${slug}`]]} />
    {safeUrl(b.website) && <p className="wrap pt-4"><a href={b.website} target="_blank" rel="noopener noreferrer" className="text-racing">Brand website</a></p>}
    <Catalogue params={await searchParams} path={`/brands/${slug}`} fixed={{ brand: slug }} /></>);
}
