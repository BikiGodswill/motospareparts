import { cache } from "react";
import Image from "next/image";
import PageHero from "@/components/PageHero";
import RichText from "@/components/RichText";
import JsonLd from "@/components/JsonLd";
import { publicDb } from "@/lib/supabase/public";
import { getSettings, missing } from "@/lib/data";
import { pageMeta } from "@/lib/seo";
import { siteUrl } from "@/lib/utils";

const getPost = cache(async (slug) => (await publicDb().from("blog_posts").select("*").eq("slug", slug).eq("is_published", true).maybeSingle()).data);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getPost(slug);
  return p ? pageMeta(`/blog/${slug}`, { title: p.seo_title || p.title, description: p.seo_description || p.excerpt, image: p.cover_url, type: "article" }) : {};
}

export default async function Post({ params }) {
  const { slug } = await params;
  const post = (await getPost(slug)) || (await missing(`/blog/${slug}`));
  const s = await getSettings();
  return (
    <article>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: post.title, image: post.cover_url || undefined,
        datePublished: post.published_at, dateModified: post.updated_at, mainEntityOfPage: siteUrl(`/blog/${slug}`),
        author: { "@type": "Organization", name: s.business_name }, publisher: { "@type": "Organization", name: s.business_name } }} />
      <PageHero title={post.title} text={post.excerpt} crumbs={[["Blog", "/blog"], [post.title, `/blog/${slug}`]]} />
      <div className="wrap py-10"><div className="max-w-3xl">
        {post.cover_url && <Image src={post.cover_url} alt={post.title} width={1200} height={675} className="mb-8 w-full" />}
        <RichText source={post.body} />
      </div></div>
    </article>
  );
}
