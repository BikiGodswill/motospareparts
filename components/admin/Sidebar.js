"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { browserDb } from "@/lib/supabase/browser";

const LINKS = [["", "Dashboard"], ["products", "Products"], ["catalogue", "Catalogue"], ["vehicles", "Vehicles"], ["photos", "Photo library"], ["quotes", "Quotes", "manager"], ["categories", "Categories"], ["brands", "Brands"], ["gallery", "Gallery"], ["blog", "Blog"], ["blog-categories", "Blog categories"], ["seo", "Page SEO"], ["redirects", "Redirects"], ["settings", "Settings", "manager"], ["users", "Users", "super"], ["audit", "Audit log", "manager"]];

export default function Sidebar({ role }) {
  const pathname = usePathname();
  const router = useRouter();
  const allowed = LINKS.filter(([, , need]) => !need || (need === "super" ? role === "super_admin" : role !== "editor"));
  async function logout() {
    await browserDb().auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  }
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto border-b border-white/10 bg-charcoal p-2 lg:h-screen lg:w-56 lg:flex-col lg:border-b-0 lg:border-r">
      {allowed.map(([slug, label]) => {
        const href = slug ? `/admin/${slug}` : "/admin";
        const active = slug ? pathname === href || pathname.startsWith(`${href}/`) : pathname === href;
        return <Link key={href} href={href} className={`whitespace-nowrap px-3 py-2 text-sm ${active ? "bg-crimson text-white" : "text-white/70 hover:bg-graphite"}`}>{label}</Link>;
      })}
      <Link href="/admin/update-password" className="whitespace-nowrap px-3 py-2 text-sm text-white/70">Password</Link>
      <button onClick={logout} className="whitespace-nowrap px-3 py-2 text-left text-sm text-racing">Log out</button>
    </nav>
  );
}
