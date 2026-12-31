"use client";
import { useRef, useState } from "react";
import { browserDb } from "@/lib/supabase/browser";

// adds a verified vehicle from the vehicle database as a compatibility line
export default function VehiclePicker({ target }) {
  const [list, setList] = useState([]);
  const [text, setText] = useState("");
  const timer = useRef(null);
  const line = (v) => [v.make, v.model, v.year, v.year, v.engine, v.variant].join(" | ").replace(/( \| )+$/, "");
  const label = (v) => [v.make, v.model, v.year, v.engine, v.variant].filter(Boolean).join(" ");

  function search(value) {
    setText(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const words = value.replace(/[^\p{L}\p{N} -]/gu, "").split(" ").filter(Boolean);
      if (!words.length) return setList([]);
      let query = browserDb().from("vehicles").select("*").limit(20);
      for (const w of words) query = /^(19|20)\d{2}$/.test(w) ? query.eq("year", Number(w)) : query.or(`make.ilike.%${w}%,model.ilike.%${w}%`);
      const { data } = await query.order("make").order("model").order("year");
      setList(data || []);
    }, 300);
  }
  function add(v) {
    const area = document.querySelector(`[name="${target}"]`);
    area.value = [area.value.trim(), line(v)].filter(Boolean).join("\n");
    setList([]);
    setText("");
  }
  return (
    <div>
      <label className="block"><span className="label">Add from vehicle database (make, model, year)</span><input className="input" value={text} onChange={(e) => search(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} /></label>
      {list.length > 0 && <ul className="glass max-h-48 overflow-y-auto">{list.map((v) => <li key={v.id}><button type="button" className="w-full px-3 py-2 text-left text-sm hover:bg-graphite" onClick={() => add(v)}>{label(v)}</button></li>)}</ul>}
    </div>
  );
}
