"use client";
import toast from "react-hot-toast";

export default function CopyButton({ text, label }) {
  const copy = () => navigator.clipboard.writeText(text).then(() => toast.success("Copied"), () => toast.error("Could not copy"));
  return <button type="button" className="btn btn-dark" onClick={copy}>{label}</button>;
}
