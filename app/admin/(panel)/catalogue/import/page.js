import Link from "next/link";
import ImportWizard from "@/components/admin/ImportWizard";
import { requireRole } from "@/lib/auth";

export default async function CatalogueImport() {
  await requireRole();
  return (
    <div className="max-w-3xl">
      <h1 className="title mb-2">Catalogue import</h1>
      <p className="mb-6 text-sm text-white/60">
        Import only data you are allowed to reuse, such as a supplier&apos;s feed or your own lists. Imported parts are saved as
        unpublished, catalogue-only drafts in the <Link href="/admin/catalogue" className="text-racing">Catalogue</Link>.
      </p>
      <ImportWizard />
    </div>
  );
}
