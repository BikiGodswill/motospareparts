import Link from "next/link";
import { notFound } from "next/navigation";
import BulkUploader from "@/components/admin/BulkUploader";
import { requireRole } from "@/lib/auth";
import { RESOURCES } from "@/lib/admin/resources";

export default async function ResourceList({ params }) {
  const { resource: key } = await params;
  const config = Object.hasOwn(RESOURCES, key) ? RESOURCES[key] : null;
  if (!config) notFound();
  const { db } = await requireRole();
  const { data, error } = await db
    .from(config.table)
    .select("*")
    .order(config.order)
    .limit(500);
  if (error) throw error;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="title">{config.title}</h1>
        <Link href={`/admin/${key}/new`} className="btn btn-red">
          New
        </Link>
      </div>
      {config.bulk && <BulkUploader target="gallery" />}
      {!data.length && <p className="text-white/50">Nothing here yet.</p>}
      <ul className="divide-y divide-white/10">
        {data.map((row) => (
          <li key={row.id}>
            <Link
              href={`/admin/${key}/${row.id}`}
              className="flex items-center gap-3 py-3 hover:text-racing"
            >
              {config.image && (
                <img
                  src={row[config.image]}
                  alt=""
                  loading="lazy"
                  className="h-14 w-14 object-contain"
                />
              )}
              {row[config.label] || "Untitled"}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
