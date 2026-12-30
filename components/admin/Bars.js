export default function Bars({ title, data }) {
  const max = Math.max(1, ...data.map(([, n]) => n));
  return (
    <section className="glass p-4">
      <h2 className="mb-3 text-xl font-bold">{title}</h2>
      <ul className="space-y-1 text-xs">
        {data.map(([label, n]) => (
          <li key={label} className="grid grid-cols-[6rem_1fr_2rem] items-center gap-2">
            <span className="text-white/60">{label}</span><span className="h-2 bg-crimson" style={{ width: `${(n / max) * 100}%` }} /><span>{n}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
