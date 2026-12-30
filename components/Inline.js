import { parseInline } from "@/lib/markdown";
import { safeUrl } from "@/lib/utils";

export default function Inline({ text }) {
  return parseInline(text).map((t, i) => {
    if (t.bold) return <strong key={i} className="text-white">{t.bold}</strong>;
    if (t.href) return safeUrl(t.href) ? <a key={i} href={t.href} rel="noopener noreferrer">{t.label}</a> : t.label;
    return t.text;
  });
}
