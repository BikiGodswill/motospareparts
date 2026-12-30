"use client";
import { startTransition, useActionState, useEffect } from "react";
import toast from "react-hot-toast";

export default function ActionForm({ action, children, submit = "Save", className = "space-y-4" }) {
  const [state, run, pending] = useActionState(action, null);
  useEffect(() => { if (state) (state.ok ? toast.success : toast.error)(state.message); }, [state]);
  // submitted by hand so React does not reset the fields after a failed save
  const onSubmit = (e) => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => run(data)); };
  return (
    <form onSubmit={onSubmit} className={className}>
      {children}
      {state && !state.ok && <p role="alert" className="border border-racing/50 bg-oxblood/30 p-3 text-sm">{state.message}</p>}
      <button className="btn btn-red" disabled={pending}>{pending ? "Working..." : submit}</button>
    </form>
  );
}
