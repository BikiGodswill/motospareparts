import { QUOTE_STATUS } from "@/lib/utils";

const tone = { new: "bg-racing", contacted: "bg-sky-700", in_progress: "bg-violet-700", quoted: "bg-indigo-700", completed: "bg-emerald-700", cancelled: "bg-steel" };

export default function StatusBadge({ status }) {
  return <span className={`whitespace-nowrap px-2 py-0.5 text-xs text-white ${tone[status]}`}>{QUOTE_STATUS[status]}</span>;
}
