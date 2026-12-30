"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FaChevronLeft, FaChevronRight, FaTimes, FaSearchPlus, FaSearchMinus } from "react-icons/fa";
import Modal from "./Modal";

export default function Lightbox({ images, index, onIndex, onClose, title }) {
  const [zoom, setZoom] = useState(1);
  const image = images[index];
  const go = (step) => { setZoom(1); onIndex((index + step + images.length) % images.length); };

  useEffect(() => {
    const onKey = (e) => { if (e.key === "ArrowLeft") go(-1); if (e.key === "ArrowRight") go(1); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const control = "glass grid h-11 w-11 place-items-center disabled:opacity-30";
  return (
    <Modal label={title} onClose={onClose} className="!bg-black/95" panel="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 p-3">
        <p className="truncate text-sm">{title} <span className="text-white/50">{index + 1} / {images.length}</span></p>
        <div className="flex gap-2">
          <button className={control} aria-label="Zoom out" disabled={zoom <= 1} onClick={() => setZoom(zoom - 0.5)}><FaSearchMinus /></button>
          <button className={control} aria-label="Zoom in" disabled={zoom >= 3} onClick={() => setZoom(zoom + 0.5)}><FaSearchPlus /></button>
          <button className={control} aria-label="Close" onClick={onClose}><FaTimes /></button>
        </div>
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <motion.img key={image.url + zoom} src={image.url} alt={image.alt || title} draggable={false}
          className={`h-full w-full object-contain ${zoom > 1 ? "cursor-grab" : "touch-pan-y"}`}
          initial={{ scale: zoom }} animate={{ scale: zoom }}
          drag={zoom > 1 ? true : "x"} dragConstraints={zoom > 1 ? { left: -300 * zoom, right: 300 * zoom, top: -300 * zoom, bottom: 300 * zoom } : { left: 0, right: 0 }}
          onDragEnd={(_, info) => { if (zoom === 1 && Math.abs(info.offset.x) > 60) go(info.offset.x > 0 ? -1 : 1); }} />
        {images.length > 1 && <>
          <button className={`${control} absolute left-3 top-1/2`} aria-label="Previous image" onClick={() => go(-1)}><FaChevronLeft /></button>
          <button className={`${control} absolute right-3 top-1/2`} aria-label="Next image" onClick={() => go(1)}><FaChevronRight /></button>
        </>}
      </div>
      <p className="min-h-10 p-3 text-center text-sm text-white/70">{image.caption}</p>
    </Modal>
  );
}
