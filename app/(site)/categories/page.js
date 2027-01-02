import PageHero from "@/components/PageHero";
import EmptyState from "@/components/EmptyState";
import CategoryShowcase from "@/components/home/CategoryShowcase";
import { categoryCovers } from "@/lib/covers";
import { getSettings, listCategories } from "@/lib/data";
import { pageMeta } from "@/lib/seo";

export const generateMetadata = () => pageMeta("/categories", { title: "Part Categories" });

export default async function Categories() {
  const [s, categories] = await Promise.all([getSettings(), listCategories()]);
  const covers = await categoryCovers(categories);
  return (
    <>
      <PageHero title="Categories" crumbs={[["Categories", "/categories"]]} />
      <div className="wrap py-10">
        {covers.length ? <CategoryShowcase covers={covers} currency={s.currency} /> : <EmptyState title="No categories yet." />}
      </div>
    </>
  );
}
