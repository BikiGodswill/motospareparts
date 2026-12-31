// Search titles and descriptions built only from what the product record holds.
const cut = (text, max) => (text.length <= max ? text : `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…`);

export function seoText(p) {
  const brand = p.brands?.name || p.manufacturer;
  const name = brand && !p.name.toLowerCase().includes(brand.toLowerCase()) ? `${brand} ${p.name}` : p.name;
  const fits = [...new Set((p.product_compatibility || []).map((v) => [v.make, v.model].filter(Boolean).join(" ")))].slice(0, 3);
  const category = p.product_categories?.[0]?.categories?.name;
  return {
    title: cut(p.part_number ? `${name} | ${p.part_number}` : name, 70),
    description: cut([
      `${name}${p.part_number ? `, part number ${p.part_number}` : ""}.`,
      fits.length ? `Listed for ${fits.join(", ")}.` : "",
      category ? `${category}.` : "",
      "Request a quote.",
    ].filter(Boolean).join(" "), 160),
  };
}
