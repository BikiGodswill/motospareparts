import PageHero from "@/components/PageHero";
import Catalogue from "@/components/catalogue/Catalogue";
import { pageMeta } from "@/lib/seo";

export const generateMetadata = () =>
  pageMeta("/products", { title: "All Motorcycle Parts & Accessories" });

export default async function Products({ searchParams }) {
  return (
    <>
      <PageHero title="Products" crumbs={[["Products", "/products"]]} />
      <Catalogue params={await searchParams} path="/products" />
    </>
  );
}
