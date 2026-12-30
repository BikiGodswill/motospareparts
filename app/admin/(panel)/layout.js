import Sidebar from "@/components/admin/Sidebar";
import { requireRole } from "@/lib/auth";

export default async function PanelLayout({ children }) {
  const { role } = await requireRole();
  return (
    <div className="lg:flex">
      <div className="lg:sticky lg:top-0 lg:self-start"><Sidebar role={role} /></div>
      <main className="min-w-0 flex-1 p-4 lg:p-8">{children}</main>
    </div>
  );
}
