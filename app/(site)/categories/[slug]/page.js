import PageHero from "@/components/PageHero";
import Catalogue from "@/components/catalogue/Catalogue";
import { categoryCover } from "@/lib/covers";
import { listCategories, missing } from "@/lib/data";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";

const find = async (slug) => (await listCategories()).find((c) => c.slug === slug);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const c = await find(slug);
  return c ? pageMeta(`/categories/${slug}`, { title: c.seo_title || c.name, description: c.seo_description || c.description, image: c.image_url }) : {};
}

const SubCategories = ({ list }) => list.length > 0 && (
  <nav aria-label="Subcategories" className="wrap flex flex-wrap gap-2 pt-6">
    {list.map((x) => <Link key={x.id} href={`/categories/${x.slug}`} className="glass px-3 py-2 text-sm hover:text-racing">{x.name}</Link>)}
  </nav>
);

export default async function Category({ params, searchParams }) {
  const { slug } = await params;
  const c = (await find(slug)) || (await missing(`/categories/${slug}`));
  const { image } = await categoryCover(c, await listCategories());
  return (<><PageHero image={image?.url} title={c.name} text={c.description} crumbs={[["Categories", "/categories"], [c.name, `/categories/${slug}`]]} />
    <SubCategories list={(await listCategories()).filter((x) => x.parent_id === c.id)} />
    <Catalogue params={await searchParams} path={`/categories/${slug}`} fixed={{ category: slug }} /></>);
}
