"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { FaSlidersH } from "react-icons/fa";
import Modal from "../Modal";
import FilterForm from "./FilterForm";

export default function MobileFilters({ options }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="lg:hidden">
      <button className="btn btn-dark w-full" onClick={() => setOpen(true)}><FaSlidersH aria-hidden /> Filters</button>
      {open && (
        <Modal label="Filters" onClose={() => setOpen(false)} panel="flex h-full items-end">
          <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} transition={{ type: "tween" }} className="max-h-[85%] w-full overflow-y-auto rounded-t-2xl border-t border-racing bg-charcoal p-5">
            <button className="mb-3 ml-auto block p-2 text-sm text-racing" onClick={() => setOpen(false)}>Close</button>
            <FilterForm options={options} onApplied={() => setOpen(false)} />
          </motion.div>
        </Modal>
      )}
    </div>
  );
}
