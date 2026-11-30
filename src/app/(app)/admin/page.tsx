"use client";

import { PageBody, PageHeader } from "@/components/app-shell";
import { Notice } from "@/components/ui/notice";
import { AdminUsersPanel } from "@/features/admin/admin-users-panel";
import { useRequireUser } from "@/lib/auth";
import { useTitle } from "@/lib/use-title";

export default function AdminPage() {
  useTitle("Accounts");
  const { data: user } = useRequireUser();

  return (
    <PageBody>
      <PageHeader eyebrow="Admin" title="Accounts" description="Create photographer accounts. Public sign-up is closed." />
      <div className="mt-7">
        {user?.is_admin ? <AdminUsersPanel /> : <Notice tone="info">Only admins can manage accounts.</Notice>}
      </div>
    </PageBody>
  );
}
