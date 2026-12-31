// Turns CSV, JSON, XML and XLSX files into flat records. Runs in the browser.
export function parseCsv(text) {
  const clean = text.replace(/^\uFEFF/, "");
  const first = clean.slice(0, clean.indexOf("\n") + 1 || undefined);
  const delimiter = [",", ";", "\t"].sort((a, b) => first.split(b).length - first.split(a).length)[0];
  const rows = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < clean.length; i++) {
    const c = clean[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (clean[i + 1] === '"') { cell += '"'; i++; }
      else quoted = false;
    } else if (c === '"' && cell === "") quoted = true;
    else if (c === delimiter) { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return table(rows);
}

export function table([head = [], ...body]) {
  const columns = head.map((h, i) => String(h ?? "").trim() || `column_${i + 1}`);
  return body
    .filter((r) => r.some((v) => String(v ?? "").trim()))
    .map((r) => Object.fromEntries(columns.map((c, i) => [c, String(r[i] ?? "").trim()])));
}

const isObject = (v) => v && typeof v === "object" && !Array.isArray(v);
const pairs = (o) => Object.entries(o).map(([k, v]) => `${k}: ${v}`).join("; ");
const fitment = (o) => [o.make, o.model, o.year_from ?? o.year, o.year_to ?? o.year].map((v) => v ?? "").join("|");

function value(v) {
  if (Array.isArray(v)) return v.map((x) => (isObject(x) ? (x.make ? fitment(x) : pairs(x)) : x)).join("; ");
  if (isObject(v)) return v.make ? fitment(v) : pairs(v);
  return String(v ?? "").trim();
}

export function parseJson(text) {
  const data = JSON.parse(text.replace(/^\uFEFF/, ""));
  const list = Array.isArray(data) ? data : data?.products || data?.items || Object.values(data || {}).find(Array.isArray);
  if (!list) throw new Error("No list of products found in this JSON file");
  return list.filter(isObject).map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, value(v)])));
}

export function parseXml(text) {
  const doc = new DOMParser().parseFromString(text, "application/xml");
  if (doc.querySelector("parsererror")) throw new Error("This XML file is not well formed");
  // the records are the outermost repeated group of same-named siblings
  let best = [];
  for (const parent of [doc.documentElement, ...doc.querySelectorAll("*")]) {
    const groups = {};
    for (const child of parent.children) if (child.children.length || child.attributes.length) (groups[child.tagName] ||= []).push(child);
    const largest = Object.values(groups).sort((x, y) => y.length - x.length)[0];
    if (largest?.length > 1) { best = largest; break; }
    if (largest && !best.length) best = largest;
  }
  if (!best.length) throw new Error("No repeating records found in this XML file");
  return best.map((node) => {
    const record = {};
    for (const a of node.attributes) record[a.name] = a.value.trim();
    for (const child of node.children) {
      const inner = [...child.children];
      const v = inner.length ? inner.map((x) => (x.children.length ? [...x.children].map((y) => `${y.tagName}: ${y.textContent.trim()}`).join("; ") : `${x.tagName}: ${x.textContent.trim()}`)).join("; ") : child.textContent.trim();
      record[child.tagName] = record[child.tagName] ? `${record[child.tagName]}; ${v}` : v;
    }
    return record;
  });
}

async function unzip(buffer) {
  const view = new DataView(buffer), bytes = new Uint8Array(buffer), files = {};
  let end = buffer.byteLength - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error("This is not a valid .xlsx file");
  let at = view.getUint32(end + 16, true);
  for (let i = 0; i < view.getUint16(end + 10, true); i++) {
    const method = view.getUint16(at + 10, true), size = view.getUint32(at + 20, true), nameLength = view.getUint16(at + 28, true);
    const local = view.getUint32(at + 42, true);
    const name = new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + nameLength));
    const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
    const data = bytes.subarray(start, start + size);
    files[name] = async () => new Response(method === 0 ? data : new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
    at += 46 + nameLength + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
  }
  return files;
}

// first worksheet only
export async function parseXlsx(buffer) {
  const files = await unzip(buffer);
  const xml = async (name) => new DOMParser().parseFromString(await files[name](), "application/xml");
  const sheet = Object.keys(files).filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort((a, b) => a.length - b.length || a.localeCompare(b))[0];
  if (!sheet) throw new Error("No worksheet found in this .xlsx file");
  const text = (node) => [...node.getElementsByTagName("t")].map((t) => t.textContent).join("");
  const shared = files["xl/sharedStrings.xml"] ? [...(await xml("xl/sharedStrings.xml")).getElementsByTagName("si")].map(text) : [];
  const rows = [...(await xml(sheet)).getElementsByTagName("row")].map((row) => {
    const cells = [];
    for (const c of row.getElementsByTagName("c")) {
      const column = [...(c.getAttribute("r") || "").replace(/\d/g, "")].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
      const v = c.getElementsByTagName("v")[0]?.textContent ?? "";
      const type = c.getAttribute("t");
      cells[column < 0 ? cells.length : column] = type === "s" ? shared[Number(v)] : type === "inlineStr" ? text(c) : v;
    }
    return Array.from(cells, (x) => x ?? "");
  });
  return table(rows);
}

export async function parseFile(file) {
  if (file.size > 20 * 1024 * 1024) throw new Error("File is larger than 20 MB. Split it into smaller files.");
  const type = file.name.split(".").pop().toLowerCase();
  if (type === "xlsx") return parseXlsx(await file.arrayBuffer());
  const parse = { csv: parseCsv, tsv: parseCsv, txt: parseCsv, json: parseJson, xml: parseXml }[type];
  if (!parse) throw new Error("Use a .csv, .json, .xml or .xlsx file");
  return parse(await file.text());
}
