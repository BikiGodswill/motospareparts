import ActionForm from "@/components/admin/ActionForm";
import ActionButton from "@/components/admin/ActionButton";
import { inviteUser, removeUser } from "@/app/admin/actions/users";
import { requireRole } from "@/lib/auth";

export default async function Users() {
  const { db, user } = await requireRole(["super_admin"]);
  const { data, error } = await db.from("admin_users").select("user_id,role,profiles(email)").order("created_at");
  if (error) throw error;
  return (
    <div className="max-w-xl space-y-5">
      <h1 className="title">Users</h1>
      <ul className="divide-y divide-white/10">
        {data.map((u) => (
          <li key={u.user_id} className="flex items-center justify-between gap-2 py-3"><span>{u.profiles?.email} <span className="text-white/50">{u.role.replace("_", " ")}</span></span>
            {u.user_id !== user.id && <ActionButton confirm="Remove this person's access?" action={removeUser.bind(null, u.user_id)}>Remove</ActionButton>}</li>
        ))}
      </ul>
      <ActionForm action={inviteUser} submit="Invite or update role">
        <label className="block"><span className="label">Email</span><input name="email" type="email" required className="input" /></label>
        <label className="block"><span className="label">Role</span><select name="role" className="input"><option value="editor">Editor</option><option value="admin">Admin</option><option value="super_admin">Super Admin</option></select></label>
      </ActionForm>
    </div>
  );
}
