"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import UploadItem from "./UploadItem";
import { uploadImage } from "@/lib/admin/upload";
import { registerUpload } from "@/app/admin/actions/images";

export default function BulkUploader({ target, productId, name }) {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [over, setOver] = useState(false);
  const patch = (id, change) => setItems((list) => list.map((i) => (i.id === id ? { ...i, ...change } : i)));

  async function send(item) {
    patch(item.id, { error: null, progress: 0 });
    try {
      const alt = name || item.file.name.replace(/\.\w+$/, "").replace(/[-_]+/g, " ");
      const uploaded = await uploadImage(item.file, { folder: target === "product" ? "products" : target === "gallery" ? "content" : "library", name: alt, onProgress: (progress) => patch(item.id, { progress }) });
      const result = await registerUpload(target, productId, { ...uploaded, alt: name || null });
      if (!result.ok) throw new Error(result.message);
      patch(item.id, { progress: 100, done: true });
    } catch (error) {
      patch(item.id, { error: error.message });
    }
  }

  async function add(files) {
    const next = [...files].map((file) => ({ id: crypto.randomUUID(), file, preview: URL.createObjectURL(file), progress: 0 }));
    setItems((list) => [...list, ...next]);
    for (const item of next) await send(item); // one at a time keeps order and memory use low
    toast("Upload batch finished");
    router.refresh();
  }

  return (
    <div>
      <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
        className={`block cursor-pointer border-2 border-dashed p-8 text-center focus-within:border-racing ${over ? "border-racing bg-oxblood/20" : "border-white/20"}`}>
        Drop photos here or tap to choose several
        <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
      </label>
      {items.length > 0 && <ul className="mt-3 grid grid-cols-3 gap-2 md:grid-cols-6">{items.map((i) => <UploadItem key={i.id} item={i} onRetry={() => send(i).then(() => router.refresh())} />)}</ul>}
    </div>
  );
}
