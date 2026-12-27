import { listUsers } from "@/actions/admin";
import { UsersManager } from "@/components/admin/users-manager";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const users = await listUsers("");
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-heading text-xl font-bold">Users</h1>
        <p className="text-sm text-muted-foreground">Tap a user for full personal data, relationship counts, balance control, bans and roles.</p>
      </div>
      <UsersManager initial={users} />
    </div>
  );
}
