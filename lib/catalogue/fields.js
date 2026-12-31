// Website fields a source column can be mapped to. "aliases" drive the suggested mapping.
export const FIELDS = [
  { key: "name", label: "Product name", required: true, aliases: ["productname", "sourcename", "title", "name"] },
  { key: "category", label: "Category", required: true, aliases: ["category", "productcategory"] },
  { key: "subcategory", label: "Subcategory", aliases: ["subcategory", "subcat"] },
  { key: "brand", label: "Brand", aliases: ["brand", "brandname"] },
  { key: "manufacturer", label: "Manufacturer", aliases: ["manufacturer", "mfr", "maker"] },
  { key: "part_number", label: "Part number", aliases: ["partnumber", "partno", "mpn", "sku"] },
  { key: "oem_number", label: "OEM / OE number", aliases: ["oemnumber", "oem", "oenumber", "oe"] },
  { key: "description", label: "Description", aliases: ["description", "desc", "longdescription"] },
  { key: "specs", label: "Specifications (Label: Value; ...)", aliases: ["specifications", "specs", "attributes"] },
  { key: "compatibility", label: "Compatibility (Make|Model|From|To; ...)", aliases: ["compatibility", "fitment"] },
  { key: "make", label: "Motorcycle make", aliases: ["motorcyclemake", "make", "vehiclemake"] },
  { key: "model", label: "Motorcycle model", aliases: ["motorcyclemodel", "model", "vehiclemodel"] },
  { key: "year", label: "Model year or range", aliases: ["modelyear", "year", "years"] },
  { key: "product_type", label: "Product type", aliases: ["producttype", "type"] },
  { key: "condition", label: "Condition", aliases: ["condition"] },
  { key: "price", label: "Price (only if it is your selling price)", aliases: [] }, // never guessed
  { key: "currency", label: "Currency code", aliases: ["currency"] },
  { key: "tags", label: "Tags", aliases: ["tags", "keywords"] },
  { key: "image_url", label: "Image address", aliases: ["imageurl", "image", "imagelink", "productimage"] },
  { key: "seo_title", label: "SEO title", aliases: ["seotitle"] },
  { key: "seo_description", label: "SEO description", aliases: ["seodescription", "metadescription"] },
  { key: "source_url", label: "Source page address", aliases: ["sourceurl", "producturl", "url", "link"] },
  { key: "source_id", label: "Source identifier", aliases: ["sourceid", "id", "externalid"] },
];

const tidy = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");

export function suggestMapping(columns) {
  const mapping = {};
  const used = new Set();
  for (const field of FIELDS) {
    for (const alias of field.aliases) {
      const column = columns.find((c) => !used.has(c) && tidy(c) === alias);
      if (!column) continue;
      mapping[field.key] = column;
      used.add(column);
      break;
    }
  }
  return mapping;
}
