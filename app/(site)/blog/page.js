import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import EmptyState from "@/components/EmptyState";
import { publicDb } from "@/lib/supabase/public";
import { pageMeta } from "@/lib/seo";

export const generateMetadata = () =>
  pageMeta("/blog", { title: "Guides & Tips" });

export default async function Blog() {
  const { data, error } = await publicDb()
    .from("blog_posts")
    .select("id,title,slug,excerpt,cover_url,blog_categories(name)")
    .eq("is_published", true)
    .order("published_at", { ascending: false })
    .limit(60);
  if (error) throw error;
  return (
    <>
      <PageHero
        title="Blog"
        text="Maintenance, compatibility and buying guides."
        crumbs={[["Blog", "/blog"]]}
      />
      <div className="wrap py-10">
        {!data.length ? (
          <EmptyState title="No articles yet." />
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((post) => (
              <li key={post.id}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="gradient-border block h-full transition hover:shadow-glow"
                >
                  {post.cover_url && (
                    <Image
                      src={post.cover_url}
                      alt=""
                      width={600}
                      height={340}
                      className="aspect-video w-full object-cover"
                    />
                  )}
                  <div className="p-4">
                    <p className="text-xs uppercase text-racing">
                      {post.blog_categories?.name}
                    </p>
                    <h2 className="text-2xl font-bold">{post.title}</h2>
                    <p className="mt-1 text-sm text-white/60">{post.excerpt}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
z