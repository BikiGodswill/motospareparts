import { redirect } from "next/navigation";
import { serverDb } from "./supabase/server";

export const MANAGERS = ["super_admin", "admin"];
export const STAFF = ["super_admin", "admin", "editor"];

export async function requireRole(roles = STAFF) {
  const db = await serverDb();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data } = await db.from("admin_users").select("role").eq("user_id", user.id).maybeSingle();
  if (!data) redirect("/admin/login?error=no-access");
  if (!roles.includes(data.role)) redirect("/admin?error=forbidden");
  return { db, user, role: data.role };
}
