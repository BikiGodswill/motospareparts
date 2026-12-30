"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { FaTimes } from "react-icons/fa";
import Modal from "../Modal";
import { NAV } from "./nav";

export default function MobileDrawer({ onClose }) {
  return (
    <Modal label="Menu" onClose={onClose} panel="ml-auto h-full w-72 max-w-[85%]">
      <motion.nav initial={{ x: "100%" }} animate={{ x: 0 }} transition={{ type: "tween", duration: 0.25 }} className="h-full border-l border-racing/40 bg-charcoal p-5">
        <button aria-label="Close menu" className="ml-auto block p-3" onClick={onClose}><FaTimes /></button>
        <ul>
          {[...NAV, ["Blog", "/blog"], ["FAQ", "/faq"]].map(([label, href]) => (
            <li key={href}><Link href={href} onClick={onClose} className="block border-b border-white/10 py-3 font-display text-xl uppercase hover:text-racing">{label}</Link></li>
          ))}
        </ul>
      </motion.nav>
    </Modal>
  );
}
