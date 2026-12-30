"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import Lightbox from "../Lightbox";

export default function ImageViewer({ images, title }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const touch = useRef(null);
  const swiped = useRef(false);
  if (!images.length) return <div className="gradient-border grid aspect-square place-items-center text-white/40">No photo yet</div>;
  const image = images[index];
  const go = (step) => setIndex((i) => (i + step + images.length) % images.length);

  return (
    <div>
      <button type="button" className="gradient-border group relative block aspect-square w-full overflow-hidden" aria-label="Open full screen image"
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; swiped.current = false; }}
        onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 50) { swiped.current = true; go(dx > 0 ? -1 : 1); } }}
        onClick={() => !swiped.current && setOpen(true)}>
        <Image src={image.url} alt={image.alt || title} fill priority sizes="(min-width:1024px) 600px, 100vw"
          placeholder={image.blur_data_url ? "blur" : "empty"} blurDataURL={image.blur_data_url || undefined}
          className="cursor-zoom-in object-contain transition duration-500 group-hover:scale-105" />
      </button>
      {image.caption && <p className="mt-2 text-sm text-white/55">{image.caption}</p>}
      {images.length > 1 && (
        <ul className="mt-3 flex gap-2 overflow-x-auto pb-2">
          {images.map((img, i) => (
            <li key={img.url} className="shrink-0">
              <button type="button" aria-label={`Show image ${i + 1}`} aria-current={i === index} onClick={() => setIndex(i)}
                className={`relative h-20 w-20 border bg-charcoal ${i === index ? "border-racing shadow-glow" : "border-white/10"}`}>
                <Image src={img.url} alt="" fill sizes="80px" className="object-contain" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {open && <Lightbox images={images} index={index} onIndex={setIndex} onClose={() => setOpen(false)} title={title} />}
    </div>
  );
}
