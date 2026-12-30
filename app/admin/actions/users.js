"use server";
import { revalidatePath } from "next/cache";
import { requireRole, STAFF } from "@/lib/auth";
import { attempt, must } from "@/lib/admin/result";
import { serviceDb } from "@/lib/supabase/service";
import { siteUrl } from "@/lib/utils";

export async function inviteUser(_previous, form) {
  await requireRole(["super_admin"]);
  return attempt(async () => {
    const email = String(form.get("email") || "").trim().toLowerCase();
    const role = form.get("role");
    if (!STAFF.includes(role)) throw new Error("Unknown role");
    const admin = serviceDb();
    let profile = must(await admin.from("profiles").select("id").eq("email", email).maybeSingle());
    if (!profile) {
      const invited = must(await admin.auth.admin.inviteUserByEmail(email, { redirectTo: siteUrl("/admin/update-password") }));
      profile = { id: invited.user.id };
    }
    must(await admin.from("admin_users").upsert({ user_id: profile.id, role }));
    revalidatePath("/admin/users");
  }, "Access granted");
}

export async function removeUser(id) {
  const { db, user } = await requireRole(["super_admin"]);
  return attempt(async () => {
    if (id === user.id) throw new Error("You cannot remove your own access");
    must(await db.from("admin_users").delete().eq("user_id", id));
    revalidatePath("/admin/users");
  }, "Access removed");
}
