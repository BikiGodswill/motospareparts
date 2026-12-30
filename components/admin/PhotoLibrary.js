"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ActionButton from "./ActionButton";
import { assignPhotos, deleteImage } from "@/app/admin/actions/images";

export default function PhotoLibrary({ photos, products }) {
  const router = useRouter();
  const [picked, setPicked] = useState([]);
  const [product, setProduct] = useState("");
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const then = async (work) => { const result = await work(); if (result.ok) { setPicked([]); router.refresh(); } return result; };

  if (!photos.length) return <p className="text-white/50">No unassigned photos.</p>;
  return (
    <>
      <div className="glass sticky top-0 z-10 mb-3 flex flex-wrap items-center gap-2 p-3">
        <span className="text-sm">{picked.length} selected</span>
        <select value={product} onChange={(e) => setProduct(e.target.value)} aria-label="Product" className="input !w-64">
          <option value="">Choose a product</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        {picked.length > 0 && <>
          {product && <ActionButton action={() => then(() => assignPhotos(product, picked))}>Assign</ActionButton>}
          <Link href={`/admin/products/new?photos=${picked.join(",")}`} className="btn btn-red">New product from selection</Link>
          <ActionButton confirm="Delete selected photos?" action={() => then(async () => {
            let result;
            for (const id of picked) { result = await deleteImage(id); if (!result.ok) break; }
            return result;
          })}>Delete</ActionButton>
        </>}
      </div>
      <ul className="grid grid-cols-3 gap-2 md:grid-cols-6">
        {photos.map((photo) => (
          <li key={photo.id}>
            <button type="button" aria-pressed={picked.includes(photo.id)} onClick={() => toggle(photo.id)} className={`relative block aspect-square w-full border-2 ${picked.includes(photo.id) ? "border-racing shadow-glow" : "border-transparent"}`}>
              <Image src={photo.url} alt={photo.alt || "Unassigned photo"} fill sizes="200px" className="object-contain" />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
