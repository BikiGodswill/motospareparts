"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { FaBars, FaSearch } from "react-icons/fa";
import MobileDrawer from "./MobileDrawer";
import SearchOverlay from "../search/SearchOverlay";
import QuoteButton from "../quote/QuoteButton";
import { NAV } from "./nav";
import { LOGO } from "@/lib/utils";

export default function Header({ name, logo }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [search, setSearch] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => { setDrawer(false); setSearch(false); }, [pathname]);

  return (
    <header className={`fixed inset-x-0 top-0 z-40 border-b backdrop-blur-xl transition-colors ${scrolled ? "border-racing/30 bg-black/85" : "border-white/10 bg-black/20"}`}>
      <div className="wrap flex h-[4.5rem] items-center justify-between gap-3">
        <Link href="/" className="flex min-w-0 items-center gap-2 font-display text-lg font-extrabold uppercase leading-none">
          <Image src={logo || LOGO} alt="" width={56} height={56} priority className="h-14 w-14 shrink-0 object-contain" />
          <span className="text-sm sm:text-lg">{name}</span>
        </Link>
        <nav aria-label="Main" className="hidden gap-5 text-sm xl:flex">
          {NAV.map(([label, href]) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={active ? "text-racing" : "text-white/75 hover:text-white"}>{label}</Link>;
          })}
        </nav>
        <div className="flex items-center gap-1">
          <button aria-label="Search" className="p-3" onClick={() => setSearch(true)}><FaSearch /></button>
          <QuoteButton className="btn btn-red !hidden sm:!inline-flex" />
          <button aria-label="Open menu" className="p-3 xl:hidden" onClick={() => setDrawer(true)}><FaBars /></button>
        </div>
      </div>
      <AnimatePresence>{drawer && <MobileDrawer onClose={() => setDrawer(false)} />}</AnimatePresence>
      {search && <SearchOverlay onClose={() => setSearch(false)} />}
    </header>
  );
}
