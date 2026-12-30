"use client";
import { useTransition } from "react";
import toast from "react-hot-toast";

export default function ActionButton({ action, children, confirm, className = "btn btn-dark" }) {
  const [pending, start] = useTransition();
  const click = () => {
    if (confirm && !window.confirm(confirm)) return;
    start(async () => {
      const result = await action();
      if (result) (result.ok ? toast.success : toast.error)(result.message);
    });
  };
  return <button type="button" className={className} disabled={pending} onClick={click}>{children}</button>;
}
