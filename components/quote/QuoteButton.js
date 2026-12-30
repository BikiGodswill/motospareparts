"use client";
import { useState } from "react";
import Image from "next/image";
import { FaTimes } from "react-icons/fa";
import Modal from "../Modal";
import QuoteForm from "./QuoteForm";
import { formatPrice } from "@/lib/utils";

// product: { id, name, price, currency, image } or undefined for a general enquiry
export default function QuoteButton({ product, label = "Get Quote", className = "btn btn-red" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>{label}</button>
      {open && (
        <Modal label="Request a Quote" onClose={() => setOpen(false)} panel="gradient-border relative mx-auto my-6 w-[calc(100%-2rem)] max-w-lg p-5 sm:p-7">
          <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="absolute right-3 top-3 p-3"><FaTimes /></button>
          <h2 className="text-3xl font-bold">Request a Quote</h2>
          <p className="mb-4 mt-1 text-sm text-white/60">Tell us how we can help and our team will get back to you.</p>
          {product && (
            <div className="glass mb-4 flex items-center gap-3 p-3">
              {product.image && <Image src={product.image} alt="" width={64} height={64} className="h-16 w-16 object-contain" />}
              <div><p className="font-semibold">{product.name}</p><p className="text-racing">{formatPrice(product.price, product.currency)}</p></div>
            </div>
          )}
          <QuoteForm product={product} />
        </Modal>
      )}
    </>
  );
}
