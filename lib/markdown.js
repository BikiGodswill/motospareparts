// Tiny safe subset: ## headings, "- " lists, **bold**, [links](url), paragraphs. No raw HTML.
export function parseBlocks(source = "") {
  return String(source).replace(/\r/g, "").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean).map((block) => {
    const heading = block.match(/^(#{2,3})\s+(.*)$/);
    if (heading) return { type: heading[1].length === 2 ? "h2" : "h3", text: heading[2] };
    const lines = block.split("\n");
    if (lines.every((l) => l.startsWith("- "))) return { type: "ul", items: lines.map((l) => l.slice(2)) };
    return { type: "p", text: block };
  });
}

export function parseInline(text) {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/).filter(Boolean).map((part) => {
    if (part.startsWith("**") && part.endsWith("**")) return { bold: part.slice(2, -2) };
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    return link ? { label: link[1], href: link[2] } : { text: part };
  });
}
