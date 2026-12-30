"use client";
import { useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import ImageCard from "./ImageCard";
import { reorderImages } from "@/app/admin/actions/images";

export default function ImageManager({ images }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const dragged = useRef(null);

  function move(from, to) {
    if (from === null || to < 0 || to >= images.length || from === to) return;
    const ids = images.map((i) => i.id);
    ids.splice(to, 0, ...ids.splice(from, 1));
    start(async () => {
      const result = await reorderImages(ids);
      (result.ok ? toast.success : toast.error)(result.message);
      router.refresh();
    });
  }
  return (
    <ul className={`grid gap-3 sm:grid-cols-2 lg:grid-cols-3 ${pending ? "opacity-60" : ""}`}>
      {images.map((image, i) => (
        <li key={image.id} draggable onDragStart={() => { dragged.current = i; }} onDragOver={(e) => e.preventDefault()} onDrop={() => move(dragged.current, i)}>
          <ImageCard image={image} primary={i === 0} onPrimary={() => move(i, 0)} onUp={() => move(i, i - 1)} onDown={() => move(i, i + 1)} />
        </li>
      ))}
    </ul>
  );
}
