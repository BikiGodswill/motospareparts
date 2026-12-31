// One config per simple content type: a single list page, form and save action serve them all.
const seo = [{ name: "seo_title", label: "SEO title" }, { name: "seo_description", label: "Meta description", type: "textarea" }];
const slug = { name: "slug", label: "URL slug (blank = from name)" };

export const RESOURCES = {
  categories: { table: "categories", title: "Categories", label: "name", order: "name", slugFrom: "name", fields: [
    { name: "name", label: "Name", required: true }, slug, { name: "description", label: "Description", type: "textarea" },
    { name: "parent_id", label: "Parent category (leave empty for a main category)", type: "select", from: "categories" },
    { name: "image_url", label: "Image", type: "image" }, { name: "sort_order", label: "Sort order", type: "number" }, ...seo] },
  brands: { table: "brands", title: "Brands", label: "name", order: "name", slugFrom: "name", fields: [
    { name: "name", label: "Name", required: true }, slug, { name: "logo_url", label: "Logo", type: "image" },
    { name: "description", label: "Description", type: "textarea" }, { name: "country", label: "Country" }, { name: "website", label: "Website", type: "url" }, ...seo] },
  gallery: { table: "gallery_images", title: "Gallery", label: "caption", order: "sort_order", image: "image_url", bulk: true, fields: [
    { name: "image_url", label: "Image", type: "image", required: true }, { name: "alt", label: "Alt text" }, { name: "caption", label: "Caption" },
    { name: "category", label: "Gallery filter" }, { name: "sort_order", label: "Sort order", type: "number" }] },
  "blog-categories": { table: "blog_categories", title: "Blog categories", label: "name", order: "name", slugFrom: "name", fields: [
    { name: "name", label: "Name", required: true }, slug] },
  blog: { table: "blog_posts", title: "Blog articles", label: "title", order: "created_at", slugFrom: "title", fields: [
    { name: "title", label: "Title", required: true }, slug, { name: "excerpt", label: "Excerpt", type: "textarea" },
    { name: "body", label: "Body (## heading, - list, **bold**, [link](url))", type: "textarea", rows: 16 },
    { name: "cover_url", label: "Cover image", type: "image" }, { name: "category_id", label: "Category", type: "select", from: "blog_categories" },
    { name: "is_published", label: "Published", type: "checkbox" }, ...seo] },
  redirects: { table: "redirects", title: "Redirects", label: "from_path", order: "from_path", fields: [
    { name: "from_path", label: "From path (starts with /)", required: true }, { name: "to_path", label: "To path (starts with /)", required: true }] },
  seo: { table: "seo_settings", title: "Page SEO", label: "path", order: "path", fields: [
    { name: "path", label: "Page path, e.g. /about", required: true }, { name: "title", label: "Title" }, { name: "description", label: "Meta description", type: "textarea" }] },
};
