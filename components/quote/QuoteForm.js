"use client";
import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { FaCheckCircle } from "react-icons/fa";
import Field from "./Field";
import { quoteSchema, fieldErrors } from "@/lib/validation";

export default function QuoteForm({ product }) {
  const key = useRef(null);
  const sending = useRef(false);
  const [state, setState] = useState({ status: "idle", errors: {} });

  async function submit(event) {
    event.preventDefault();
    if (sending.current) return;
    key.current ||= crypto.randomUUID(); // same key on retry, so a retry cannot duplicate
    const data = { ...Object.fromEntries(new FormData(event.currentTarget)), productId: product?.id ?? null, idempotencyKey: key.current };
    const parsed = quoteSchema.safeParse(data);
    if (!parsed.success) return setState({ status: "idle", errors: fieldErrors(parsed.error) });
    sending.current = true;
    setState({ status: "sending", errors: {} });
    try {
      const res = await fetch("/api/quotes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const body = await res.json();
      if (!res.ok) throw Object.assign(new Error(body.error), { errors: body.errors });
      setState({ status: "done", errors: {} });
      toast.success("Quote request sent");
    } catch (error) {
      setState({ status: "error", errors: error.errors || {}, message: error.message || "Network error. Please try again." });
    } finally {
      sending.current = false;
    }
  }

  if (state.status === "done") return (
    <div role="status" className="py-8 text-center">
      <FaCheckCircle className="mx-auto mb-3 text-5xl text-racing" aria-hidden />
      <h3 className="text-2xl font-bold">Quote Request Sent</h3>
      <p className="mt-2 text-white/70">Thank you. Our team will contact you shortly.</p>
    </div>
  );

  const { errors } = state;
  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      <Field label="Full name" name="name" autoComplete="name" error={errors.name} />
      <Field label="Email address" name="email" type="email" autoComplete="email" error={errors.email} />
      <Field label="WhatsApp number" name="phone" type="tel" autoComplete="tel" placeholder="Include country code, e.g. +1" error={errors.phone} />
      <Field label="Message" name="message" as="textarea" rows={4} error={errors.message}
        defaultValue={product ? `I'm interested in ${product.name}. Please provide more information and availability.` : ""} />
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />
      {state.status === "error" && <p role="alert" className="border border-racing/50 bg-oxblood/30 p-3 text-sm">{state.message}</p>}
      <button className="btn btn-red w-full" disabled={state.status === "sending"}>
        {state.status === "sending" ? "Sending Request..." : "Send Quote Request"}
      </button>
    </form>
  );
}
