export default function Loading() {
  return (
    <div
      className="wrap grid gap-4 pt-28 sm:grid-cols-2 lg:grid-cols-4"
      aria-busy="true"
      aria-label="Loading"
    >
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="skeleton aspect-[3/4]" />
      ))}
    </div>
  );
}
