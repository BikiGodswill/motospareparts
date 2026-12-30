"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { FaSearch, FaTimes } from "react-icons/fa";
import Modal from "../Modal";
import SearchResult from "./SearchResult";

const KEY = "recent-searches";
const readRecent = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };

export default function SearchOverlay({ onClose }) {
  const router = useRouter();
  const [term, setTerm] = useState("");
  const [q, setQ] = useState("");
  const [recent, setRecent] = useState([]);
  useEffect(() => setRecent(readRecent()), []);
  useEffect(() => { const t = setTimeout(() => setQ(term.trim()), 250); return () => clearTimeout(t); }, [term]);

  const { data, isFetching, isError, refetch } = useQuery({
    queryKey: ["search", q],
    queryFn: async ({ signal }) => { const r = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal }); if (!r.ok) throw new Error(); return r.json(); },
    staleTime: 30000,
  });

  function remember() {
    if (!term.trim()) return;
    try { localStorage.setItem(KEY, JSON.stringify([term.trim(), ...readRecent().filter((r) => r !== term.trim())].slice(0, 5))); } catch {}
  }
  const select = () => { remember(); onClose(); };
  const submit = (e) => { e.preventDefault(); select(); router.push(`/search?q=${encodeURIComponent(term.trim())}`); };
  const list = data?.results.length ? data.results : data?.suggested || [];

  return (
    <Modal label="Search products" onClose={onClose} panel="wrap !max-w-2xl py-6">
      <form onSubmit={submit} role="search" className="flex gap-2">
        <input autoFocus value={term} onChange={(e) => setTerm(e.target.value)} className="input" aria-label="Search" placeholder="Name, SKU, part number, brand, model..." />
        <button className="btn btn-red" aria-label="Search"><FaSearch /></button>
        <button type="button" className="btn btn-dark" aria-label="Close search" onClick={onClose}><FaTimes /></button>
      </form>
      {!term && recent.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {recent.map((r) => <button key={r} className="glass px-3 py-1 text-sm" onClick={() => setTerm(r)}>{r}</button>)}
        </div>
      )}
      <div className="mt-5" aria-live="polite">
        {isError ? <p>Search failed. <button className="text-racing underline" onClick={() => refetch()}>Retry</button></p>
          : isFetching && !data ? <div className="skeleton h-16" />
          : <>
              {!data?.results.length && <p className="label">{q ? `No matches for "${q}". You might like:` : "Suggestions"}</p>}
              <ul className="space-y-2">{list.map((item) => <SearchResult key={item.id} item={item} onSelect={select} />)}</ul>
            </>}
      </div>
    </Modal>
  );
}
