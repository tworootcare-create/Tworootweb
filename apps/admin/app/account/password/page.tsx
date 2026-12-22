import { MIN_STAFF_PASSWORD } from "@palmpocket/core";
import { requirePageSession } from "../../_lib/requirePageSession";
import { AdminCard, PageHeader } from "../../_components/ui";
import { ChangePasswordForm } from "./_form";

export default async function ChangePasswordPage() {
  await requirePageSession();
  return (
    <main className="flex flex-col gap-6">
      <PageHeader
        title="Change your password"
        description="Pick a new password for signing in to the admin. Only you will know it: we keep a scrambled copy that can’t be read back."
      />
      <AdminCard className="max-w-lg">
        <ChangePasswordForm minLength={MIN_STAFF_PASSWORD} />
      </AdminCard>
    </main>
  );
}
