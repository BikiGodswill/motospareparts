"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { uploadImage } from "@/lib/admin/upload";

export default function ImageField({ name, label, value }) {
  const [url, setUrl] = useState(value || "");
  const [progress, setProgress] = useState(null);
  async function pick(file) {
    if (!file) return;
    try { setUrl((await uploadImage(file, { folder: "content", name: label, onProgress: setProgress })).url); }
    catch (error) { toast.error(error.message); }
    finally { setProgress(null); }
  }
  return (
    <fieldset>
      <legend className="label">{label}</legend>
      <input type="hidden" name={name} value={url} />
      {url && <img src={url} alt="" className="mb-2 h-24 object-contain" />}
      <input type="file" accept="image/*" aria-label={`Upload ${label}`} onChange={(e) => pick(e.target.files[0])} className="text-sm" />
      {progress !== null && <progress value={progress} max="100" />}
      {url && <button type="button" className="ml-2 text-sm text-racing" onClick={() => setUrl("")}>Remove</button>}
    </fieldset>
  );
}
