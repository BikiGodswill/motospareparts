"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { FaWhatsapp, FaFacebookMessenger, FaArrowUp, FaTag } from "react-icons/fa";
import QuoteButton from "../quote/QuoteButton";

export default function FloatingActions({ whatsapp, messenger }) {
  const [top, setTop] = useState(false);
  const pathname = usePathname();
  // these pages already have their own quote form or button
  const hideQuote = pathname === "/contact" || /^\/products\/[^/]+$/.test(pathname);
  useEffect(() => {
    const onScroll = () => setTop(window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const round = "glass grid h-12 w-12 place-items-center rounded-full bg-black/70 text-xl shadow-glow hover:text-racing";
  return (
    <div className="fixed bottom-4 right-4 z-30 flex flex-col gap-2">
      {top && <button className={round} aria-label="Back to top" onClick={() => window.scrollTo({ top: 0 })}><FaArrowUp /></button>}
      {whatsapp && <a className={round} href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"><FaWhatsapp /></a>}
      {messenger && <a className={round} href={messenger} target="_blank" rel="noopener noreferrer" aria-label="Chat on Messenger"><FaFacebookMessenger /></a>}
      {!hideQuote && <QuoteButton className={round} label={<><FaTag aria-hidden /><span className="sr-only">Get Quote</span></>} />}
    </div>
  );
}
