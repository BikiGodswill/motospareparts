import { notFound } from "next/navigation";
import ActionForm from "@/components/admin/ActionForm";
import ActionButton from "@/components/admin/ActionButton";
import FieldInput from "@/components/admin/FieldInput";
import { saveResource, deleteResource } from "@/app/admin/actions/content";
import { requireRole } from "@/lib/auth";
import { RESOURCES } from "@/lib/admin/resources";

export default async function ResourceEdit({ params }) {
  const { resource: key, id } = await params;
  const config = Object.hasOwn(RESOURCES, key) ? RESOURCES[key] : null;
  if (!config) notFound();
  const { db } = await requireRole();
  const isNew = id === "new";
  const row = isNew ? {} : (await db.from(config.table).select("*").eq("id", id).maybeSingle()).data;
  if (!row) notFound();
  const options = {};
  for (const f of config.fields.filter((f) => f.from)) options[f.name] = ((await db.from(f.from).select("id,name").order("name")).data || []).map((r) => [r.id, r.name]);
  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="title">{isNew ? "New" : "Edit"}: {config.title}</h1>
      <ActionForm action={saveResource.bind(null, key, isNew ? null : id)}>
        {config.fields.map((f) => <FieldInput key={f.name} field={f} value={row[f.name]} options={options[f.name]} />)}
      </ActionForm>
      {!isNew && <ActionButton confirm="Delete this item?" action={deleteResource.bind(null, key, id)}>Delete</ActionButton>}
    </div>
  );
}
