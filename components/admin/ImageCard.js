"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import ActionForm from "./ActionForm";
import ActionButton from "./ActionButton";
import { updateImage, deleteImage, replaceImage } from "@/app/admin/actions/images";
import { uploadImage } from "@/lib/admin/upload";

export default function ImageCard({ image, primary, onPrimary, onUp, onDown }) {
  const router = useRouter();
  async function replace(file) {
    if (!file) return;
    try {
      const uploaded = await uploadImage(file, { folder: "products", name: image.alt || "product" });
      const result = await replaceImage(image.id, uploaded);
      if (!result.ok) throw new Error(result.message);
      toast.success(result.message);
      router.refresh();
    } catch (error) { toast.error(error.message); }
  }
  const small = "border border-white/20 px-2 py-1 text-xs hover:border-racing";
  return (
    <div className="glass space-y-2 p-2">
      <Image src={image.url} alt={image.alt || ""} width={400} height={300} className="h-44 w-full object-contain" />
      <div className="flex flex-wrap gap-1">
        {primary ? <span className="bg-crimson px-2 py-1 text-xs">Primary</span> : <button type="button" className={small} onClick={onPrimary}>Set primary</button>}
        <button type="button" className={small} onClick={onUp}>Move earlier</button>
        <button type="button" className={small} onClick={onDown}>Move later</button>
        <label className={`${small} cursor-pointer`}>Replace<input type="file" accept="image/*" className="sr-only" onChange={(e) => replace(e.target.files[0])} /></label>
        <ActionButton className={small} confirm="Delete this image?" action={async () => { const r = await deleteImage(image.id); router.refresh(); return r; }}>Delete</ActionButton>
      </div>
      <ActionForm action={updateImage.bind(null, image.id)} submit="Save text" className="space-y-2">
        <input name="alt" defaultValue={image.alt || ""} placeholder="Alt text" aria-label="Alt text" className="input" />
        <input name="caption" defaultValue={image.caption || ""} placeholder="Caption" aria-label="Caption" className="input" />
      </ActionForm>
    </div>
  );
}
