import Link from "next/link";

export default function Pagination({ path, params, total, size }) {
  const pages = Math.ceil(total / size);
  const page = Math.max(1, Number(params.page) || 1);
  if (pages <= 1) return null;
  const href = (n) => `${path}?${new URLSearchParams({ ...params, page: String(n) })}`;
  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-3">
      {page > 1 && <Link className="btn btn-dark" href={href(page - 1)}>Previous</Link>}
      <span className="text-sm">Page {page} of {pages}</span>
      {page < pages && <Link className="btn btn-dark" href={href(page + 1)}>Next</Link>}
    </nav>
  );
}
