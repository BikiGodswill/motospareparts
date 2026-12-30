import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="wrap py-32 text-center">
      <p className="font-display text-8xl font-extrabold text-racing">404</p>
      <h1 className="title">Page not found</h1>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/" className="btn btn-dark">
          Home
        </Link>
        <Link href="/products" className="btn btn-red">
          Browse parts
        </Link>
      </div>
    </div>
  );
}
