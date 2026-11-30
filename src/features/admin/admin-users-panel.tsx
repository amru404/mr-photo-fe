"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/feedback";
import { Field, Input, PasswordInput } from "@/components/ui/field";
import { LoadError } from "@/components/ui/notice";
import { Skeleton } from "@/components/ui/spinner";
import { api, ApiError, type FieldErrors } from "@/lib/api";

type AdminUser = {
  id: number;
  name: string;
  email: string;
  is_admin: boolean;
  created_at: string | null;
};

type Form = { name: string; email: string; password: string; password_confirmation: string };

const EMPTY: Form = { name: "", email: "", password: "", password_confirmation: "" };

/** Lists the accounts and creates photographers, since public sign-up is closed. */
export function AdminUsersPanel() {
  const client = useQueryClient();
  const toast = useToast();
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);

  const users = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => (await api.get<{ data: AdminUser[] }>("/admin/users")).data,
  });

  function set(key: keyof Form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  async function create(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      await api.post("/admin/users", form);
      toast(`Account created for ${form.email.trim().toLowerCase()}.`);
      setForm(EMPTY);
      client.invalidateQueries({ queryKey: ["admin-users"] });
    } catch (error) {
      if (error instanceof ApiError && error.isValidation) {
        setErrors(error.errors);
      } else {
        toast(error instanceof ApiError ? error.message : "Couldn't create the account.", "error");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <section className="overflow-hidden rounded-card border border-line bg-surface">
        <div className="border-b border-rule px-5 py-4">
          <h2 className="deck-title">Accounts</h2>
        </div>

        {users.isError ? (
          <div className="p-5">
            <LoadError what="accounts" onRetry={() => users.refetch()} />
          </div>
        ) : users.isLoading ? (
          <div className="space-y-3 p-5">
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {users.data?.map((user) => (
              <li key={user.id} className="flex items-center justify-between gap-4 px-5 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {user.name}
                    {user.is_admin && <span className="ms-2 text-xs font-medium text-muted">Admin</span>}
                  </p>
                  <p className="truncate text-xs text-muted">{user.email}</p>
                </div>
                {user.created_at && (
                  <span className="shrink-0 text-xs text-muted">
                    {new Date(user.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <form onSubmit={create} noValidate className="space-y-4 self-start rounded-card border border-line bg-surface p-5">
        <h2 className="deck-title">Add an account</h2>
        <p className="text-sm text-muted">The photographer can sign in right away and gets the default project categories.</p>

        <Field label="Name" error={errors.name?.[0]}>
          {(id) => (
            <Input id={id} required value={form.name} onChange={(e) => set("name", e.target.value)} invalid={!!errors.name} />
          )}
        </Field>

        <Field label="Email" error={errors.email?.[0]}>
          {(id) => (
            <Input
              id={id}
              type="email"
              required
              autoComplete="off"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              invalid={!!errors.email}
            />
          )}
        </Field>

        <Field label="Temporary password" hint="At least 8 characters. Share it with them privately." error={errors.password?.[0]}>
          {(id) => (
            <PasswordInput
              id={id}
              required
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => set("password", e.target.value)}
              invalid={!!errors.password}
            />
          )}
        </Field>

        <Field label="Repeat password" error={errors.password_confirmation?.[0]}>
          {(id) => (
            <PasswordInput
              id={id}
              required
              autoComplete="new-password"
              value={form.password_confirmation}
              onChange={(e) => set("password_confirmation", e.target.value)}
              invalid={!!errors.password_confirmation}
            />
          )}
        </Field>

        <Button type="submit" variant="primary" loading={busy} className="w-full">
          Create account
        </Button>
      </form>
    </div>
  );
}
