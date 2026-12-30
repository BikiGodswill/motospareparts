import PageHero from "@/components/PageHero";
import Catalogue from "@/components/catalogue/Catalogue";
import { listCategories, missing } from "@/lib/data";
import { pageMeta } from "@/lib/seo";

const find = async (slug) => (await listCategories()).find((c) => c.slug === slug);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const c = await find(slug);
  return c ? pageMeta(`/categories/${slug}`, { title: c.seo_title || c.name, description: c.seo_description || c.description, image: c.image_url }) : {};
}

export default async function Category({ params, searchParams }) {
  const { slug } = await params;
  const c = (await find(slug)) || (await missing(`/categories/${slug}`));
  return (<><PageHero title={c.name} text={c.description} crumbs={[["Categories", "/categories"], [c.name, `/categories/${slug}`]]} />
    <Catalogue params={await searchParams} path={`/categories/${slug}`} fixed={{ category: slug }} /></>);
}
