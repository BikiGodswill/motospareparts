"use client";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { importBatch, copySourceImage } from "@/app/admin/actions/catalogue";
import { FIELDS, suggestMapping } from "@/lib/catalogue/fields";
import { parseFile } from "@/lib/catalogue/parse";
import { PublicDataProvider } from "@/lib/catalogue/providers";
import { mapRow, checkRows, batches } from "@/lib/catalogue/rows";

const blank = { name: "", url: "", license: "", fitment: false, images: false, confirmed: false };

export default function ImportWizard() {
  const [source, setSource] = useState(blank);
  const [records, setRecords] = useState([]);
  const [mapping, setMapping] = useState({});
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState("");
  const [done, setDone] = useState(null);
  const columns = [...new Set(records.slice(0, 50).flatMap(Object.keys))];
  const set = (key) => (e) => { setSource((s) => ({ ...s, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value })); setPreview(null); };

  async function choose(file) {
    if (!file) return;
    setPreview(null); setDone(null); setRecords([]);
    try {
      const list = await new PublicDataProvider(file, parseFile).records();
      if (!list.length) throw new Error("No rows found in this file");
      if (list.length > 20000) throw new Error("At most 20,000 rows per file");
      setRecords(list);
      setMapping(suggestMapping([...new Set(list.slice(0, 50).flatMap(Object.keys))]));
    } catch (error) {
      toast.error(error.message);
    }
  }
  const sourceData = () => ({ provider: "file", name: source.name.trim(), url: source.url.trim(), license: source.license.trim(), image_reuse: source.images });

  // sends the rows that pass the checks; dry run writes nothing
  async function send(items, dry) {
    const results = [];
    let at = 0;
    for (const batch of batches(items.map((i) => i.row))) {
      setBusy(`${dry ? "Checking" : "Importing"} ${at + 1}-${at + batch.length} of ${items.length}`);
      const response = await importBatch(batch, sourceData(), dry);
      if (!response.ok) throw new Error(response.message);
      for (const r of response.results) results.push({ ...r, item: items[at + r.row - 1] });
      at += batch.length;
    }
    return results;
  }

  async function runPreview() {
    if (!source.name.trim() || !source.license.trim()) return toast.error("Enter the source name and your permission to use it");
    if (!source.confirmed) return toast.error("Confirm that you are allowed to use this data");
    setDone(null);
    try {
      const checked = checkRows(records.map((r) => mapRow(r, mapping, { trustFitment: source.fitment })));
      const good = checked.filter((c) => !c.errors.length && !c.duplicate);
      const results = good.length ? await send(good, true) : [];
      const bad = checked.filter((c) => c.errors.length).map((c) => ({ status: "error", name: c.row.name, message: c.errors.join(", ") }));
      const repeated = checked.filter((c) => c.duplicate).map((c) => ({ status: "duplicate", name: c.row.name }));
      setPreview({ ready: results.filter((r) => r.status === "new"), skipped: [...bad, ...results.filter((r) => r.status === "error")], duplicates: [...repeated, ...results.filter((r) => r.status === "duplicate")] });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy("");
    }
  }

  async function runImport() {
    let added = [], images = 0, failed = [];
    try {
      added = (await send(preview.ready.map((r) => r.item), false)).filter((r) => r.status === "new");
      if (source.images) {
        const withImage = added.filter((r) => r.item.row.image_url);
        for (const [i, r] of withImage.entries()) {
          setBusy(`Copying image ${i + 1} of ${withImage.length}`);
          const { row } = r.item;
          const result = await copySourceImage(r.id, row.image_url, [row.brand || row.manufacturer, row.name, row.part_number].filter(Boolean).join(" "));
          if (result.ok) images++;
          else failed.push(`${row.name}: ${result.message}`);
        }
      }
      setDone({ added: added.length, images, failed });
      setPreview(null);
    } catch (error) {
      toast.error(`${error.message}. Batches already imported are kept; running the file again skips them.`);
    } finally {
      setBusy("");
    }
  }

  const sample = (title, list, render) => list.length > 0 && (
    <details className="glass p-3" open={title !== "Duplicates"}>
      <summary className="cursor-pointer font-semibold">{title}: {list.length}</summary>
      <ul className="mt-2 space-y-1 text-sm text-white/70">{list.slice(0, 25).map((r, i) => <li key={i}>{render(r)}</li>)}</ul>
      {list.length > 25 && <p className="mt-1 text-xs text-white/45">Showing the first 25.</p>}
    </details>
  );

  return (
    <div className="space-y-6">
      <fieldset className="space-y-3">
        <legend className="title !text-2xl">1. Where the data comes from</legend>
        <label className="block"><span className="label">Source name (e.g. the supplier)</span><input className="input" value={source.name} onChange={set("name")} maxLength={120} /></label>
        <label className="block"><span className="label">Source web address (optional)</span><input className="input" type="url" value={source.url} onChange={set("url")} /></label>
        <label className="block"><span className="label">Your permission or licence (e.g. written permission, date)</span><input className="input" value={source.license} onChange={set("license")} maxLength={300} /></label>
        <label className="flex gap-2 text-sm"><input type="checkbox" checked={source.confirmed} onChange={set("confirmed")} /> I confirm we are allowed to use this data on our website.</label>
        <label className="flex gap-2 text-sm"><input type="checkbox" checked={source.fitment} onChange={set("fitment")} /> I trust this source&apos;s vehicle compatibility. If unticked, compatibility is not imported.</label>
        <label className="flex gap-2 text-sm"><input type="checkbox" checked={source.images} onChange={set("images")} /> This source permits us to copy and publish its images.</label>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="title !text-2xl">2. Choose a file</legend>
        <input type="file" accept=".csv,.tsv,.txt,.json,.xml,.xlsx" className="input" onChange={(e) => choose(e.target.files[0])} />
        {records.length > 0 && <p className="text-sm text-white/60">{records.length} rows found.</p>}
      </fieldset>

      {records.length > 0 && (
        <fieldset className="space-y-2">
          <legend className="title !text-2xl">3. Match the columns</legend>
          {FIELDS.map((f) => (
            <label key={f.key} className="grid items-center gap-1 sm:grid-cols-2">
              <span className="text-sm">{f.label}{f.required ? " *" : ""}</span>
              <select className="input" value={mapping[f.key] || ""} onChange={(e) => { setMapping((m) => ({ ...m, [f.key]: e.target.value })); setPreview(null); }}>
                <option value="">Do not import</option>
                {columns.map((c) => <option key={c} value={c}>{c} {records[0][c] ? `(e.g. ${records[0][c].slice(0, 30)})` : ""}</option>)}
              </select>
            </label>
          ))}
          <button type="button" className="btn btn-dark" disabled={Boolean(busy)} onClick={runPreview}>Preview import</button>
        </fieldset>
      )}

      {busy && <p role="status" className="text-sm">{busy}. Keep this page open.</p>}

      {preview && (
        <section className="space-y-3">
          <h2 className="title !text-2xl">4. Preview</h2>
          {sample("New products", preview.ready, ({ item }) => <>{item.row.name} <span className="text-white/45">{[item.row.brand || item.row.manufacturer, item.row.part_number, item.row.category, item.row.compat.length ? `${item.row.compat.length} vehicle(s)` : ""].filter(Boolean).join(" · ")}{item.warnings.length ? ` (${item.warnings.join("; ")})` : ""}</span></>)}
          {sample("Cannot import", preview.skipped, (r) => `${r.name || "(no name)"}: ${r.message}`)}
          {sample("Duplicates", preview.duplicates, (r) => r.name)}
          <button type="button" className="btn btn-red" disabled={Boolean(busy) || !preview.ready.length} onClick={runImport}>Import {preview.ready.length} product(s)</button>
        </section>
      )}

      {done && (
        <section role="status" className="glass space-y-2 p-4">
          <p>Imported {done.added} product(s) as drafts{done.images ? `, with ${done.images} image(s)` : ""}.</p>
          {done.failed.map((f) => <p key={f} className="text-sm text-racing">{f}</p>)}
          <Link href="/admin/catalogue?status=draft" className="btn btn-red">Review and publish</Link>
        </section>
      )}
    </div>
  );
}
