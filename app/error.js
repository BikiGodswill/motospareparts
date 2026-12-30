"use client";

export default function ErrorPage({ reset }) {
  return (
    <div role="alert" className="wrap py-32 text-center">
      <h1 className="title">Something went wrong</h1>
      <p className="mt-3 text-white/60">Please try again.</p>
      <button className="btn btn-red mt-6" onClick={reset}>
        Retry
      </button>
    </div>
  );
}
