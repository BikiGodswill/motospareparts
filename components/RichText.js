import Inline from "./Inline";
import { parseBlocks } from "@/lib/markdown";

export default function RichText({ source }) {
  return (
    <div className="prose-dark">
      {parseBlocks(source).map((b, i) => {
        if (b.type === "ul") return <ul key={i}>{b.items.map((item, j) => <li key={j}><Inline text={item} /></li>)}</ul>;
        const Tag = b.type;
        return <Tag key={i} className="whitespace-pre-line"><Inline text={b.text} /></Tag>;
      })}
    </div>
  );
}
