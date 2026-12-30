"use client";

export default function AdminError({ error, reset }) {
  return (
    <div role="alert" className="glass p-8">
      <h1 className="text-2xl font-bold">This page could not load</h1>
      <p className="mt-2 text-sm text-white/60">{error.digest ? `Reference: ${error.digest}` : "Check your connection and try again."}</p>
      <button className="btn btn-red mt-4" onClick={reset}>Retry</button>
    </div>
  );
}
