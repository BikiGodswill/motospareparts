export default function EmptyState({ title, children }) {
  return <div className="glass p-10 text-center"><p className="font-display text-xl uppercase">{title}</p><div className="mt-3 text-white/60">{children}</div></div>;
}
