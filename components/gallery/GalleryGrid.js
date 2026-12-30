"use client";
import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import Lightbox from "../Lightbox";
import EmptyState from "../EmptyState";

export default function GalleryGrid({ items }) {
  const [filter, setFilter] = useState("All");
  const [index, setIndex] = useState(null);
  if (!items.length) return <EmptyState title="The gallery is empty for now." />;
  const categories = ["All", ...new Set(items.map((i) => i.category).filter(Boolean))];
  const shown = items.filter((i) => filter === "All" || i.category === filter);
  const images = shown.map((i) => ({ url: i.image_url, alt: i.alt, caption: i.caption }));
  return (
    <>
      {categories.length > 1 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {categories.map((c) => <button key={c} aria-pressed={c === filter} className={`btn ${c === filter ? "btn-red" : "btn-dark"}`} onClick={() => setFilter(c)}>{c}</button>)}
        </div>
      )}
      <div className="columns-2 gap-3 lg:columns-3 xl:columns-4">
        <AnimatePresence>
          {shown.map((item, i) => (
            <motion.button layout key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="group mb-3 block w-full break-inside-avoid overflow-hidden border border-white/10" onClick={() => setIndex(i)}>
              <Image src={item.image_url} alt={item.alt || "Gallery photo"} width={item.width || 800} height={item.height || 800}
                sizes="(min-width:1280px) 300px, (min-width:1024px) 33vw, 50vw" className="h-auto w-full transition duration-500 group-hover:scale-105" />
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
      {index !== null && <Lightbox images={images} index={index} onIndex={setIndex} onClose={() => setIndex(null)} title="Gallery" />}
    </>
  );
}
