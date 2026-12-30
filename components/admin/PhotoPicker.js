"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { uploadImage } from "@/lib/admin/upload";
import { registerUpload, deleteImage } from "@/app/admin/actions/images";

// uploads photos while a new product is being written; they are attached when it is saved
export default function PhotoPicker({ initial = "" }) {
  const [ids] = useState(() => initial.split(",").filter(Boolean));
  const [added, setAdded] = useState([]);
  const [busy, setBusy] = useState(0);

  async function add(files) {
    const list = [...files];
    setBusy((n) => n + list.length);
    for (const file of list) {
      try {
        const uploaded = await uploadImage(file, { folder: "library", name: file.name.replace(/\.\w+$/, "") });
        const result = await registerUpload("library", null, uploaded);
        if (!result.ok) throw new Error(result.message);
        setAdded((all) => [...all, { id: result.id, url: uploaded.url }]);
      } catch (error) {
        toast.error(`${file.name}: ${error.message}`);
      } finally {
        setBusy((n) => n - 1);
      }
    }
  }
  async function remove(id) {
    const result = await deleteImage(id);
    if (result.ok) setAdded((all) => all.filter((p) => p.id !== id));
    else toast.error(result.message);
  }

  return (
    <fieldset className="space-y-2">
      <legend className="label">Product photos (the first one is the main photo)</legend>
      <input type="hidden" name="photos" value={[...ids, ...added.map((p) => p.id)].join(",")} />
      {ids.length > 0 && <p className="text-sm text-white/60">{ids.length} photo(s) from the library will be attached.</p>}
      <label className="block cursor-pointer border-2 border-dashed border-white/20 p-6 text-center focus-within:border-racing">
        Tap to choose photos
        <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
      </label>
      {busy > 0 && <p role="status" className="text-sm">Uploading {busy} photo(s). Wait before saving.</p>}
      {/* blocks the Save button until uploads finish */}
      {busy > 0 && <input required value="" onChange={() => {}} className="sr-only" aria-label="Photos are still uploading" />}
      {added.length > 0 && (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {added.map((p) => (
            <li key={p.id} className="glass p-1 text-center">
              <img src={p.url} alt="" className="aspect-square w-full object-contain" />
              <button type="button" className="p-1 text-xs text-racing" onClick={() => remove(p.id)}>Remove</button>
            </li>
          ))}
        </ul>
      )}
    </fieldset>
  );
}
