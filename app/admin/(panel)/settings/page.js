import ActionForm from "@/components/admin/ActionForm";
import FieldInput from "@/components/admin/FieldInput";
import { saveSettings } from "@/app/admin/actions/content";
import { requireRole, MANAGERS } from "@/lib/auth";

const f = (name, label, type, rows) => ({ name, label, type, rows });
const GROUPS = [
  ["Business", [f("business_name", "Business name"), f("category_label", "Category"), f("email", "Email", "email"), f("location", "Location"), f("markets", "Markets"), f("currency", "Currency code"), f("whatsapp", "WhatsApp number (with country code)"), f("business_hours", "Business hours", "textarea")]],
  ["Links", [f("messenger_url", "Messenger link", "url"), f("facebook_url", "Facebook", "url"), f("instagram_url", "Instagram", "url"), f("youtube_url", "YouTube", "url")]],
  ["Branding", [f("logo_url", "Logo", "image"), f("favicon_url", "Favicon (square PNG or WebP)", "image"), f("hero_image_url", "Homepage hero photo", "image")]],
  ["Search engines", [f("seo_title", "Default SEO title"), f("seo_description", "Default meta description", "textarea")]],
  ["Quote email", [f("quote_recipient", "Send quote notifications to", "email"), f("sender_name", "Sender name"), f("sender_email", "Verified sender address", "email"), f("response_notice", "Response time notice (optional)", "textarea")]],
  ["Page text", [f("about_body", "About", "textarea", 8), f("faq_body", "FAQ", "textarea", 8), f("privacy_body", "Privacy policy", "textarea", 8), f("terms_body", "Terms", "textarea", 8)]],
];

export default async function Settings() {
  const { db } = await requireRole(MANAGERS);
  const [a, b] = await Promise.all([db.from("site_settings").select("*").single(), db.from("private_settings").select("*").single()]);
  if (a.error || b.error) throw a.error || b.error;
  const values = { ...a.data, ...b.data };
  return (
    <div className="max-w-2xl">
      <h1 className="title mb-4">Settings</h1>
      <ActionForm action={saveSettings}>
        {GROUPS.map(([title, fields]) => (
          <fieldset key={title} className="glass space-y-3 p-4"><legend className="font-display text-xl uppercase">{title}</legend>
            {fields.map((field) => <FieldInput key={field.name} field={field} value={values[field.name]} />)}
          </fieldset>
        ))}
      </ActionForm>
    </div>
  );
}
