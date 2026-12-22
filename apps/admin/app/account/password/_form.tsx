"use client";

import { useState } from "react";
import { AdminButton, AdminInput, Field, useToast } from "../../_components/ui";

export function ChangePasswordForm({ minLength }: { minLength: number }) {
  const toast = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (next.length < minLength)
      return setError(
        `Use at least ${minLength} characters for the new password.`,
      );
    if (next !== again)
      return setError("The two new passwords don’t match. Type it again.");
    setError(null);
    setSaving(true);
    try {
      const response = await fetch("/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      const data = (await response.json()) as { ok: boolean; error?: string };
      if (!data.ok) {
        setError(data.error ?? "That didn’t save. Please try again.");
        return;
      }
      setCurrent("");
      setNext("");
      setAgain("");
      toast("Password changed. Use the new one next time you sign in.");
    } catch {
      setError("That didn’t save. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={(e) => void save(e)} className="flex flex-col gap-4">
      <Field label="Current password">
        <AdminInput
          type="password"
          autoComplete="current-password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          required
        />
      </Field>
      <Field
        label="New password"
        hint={`At least ${minLength} characters. A short sentence is easy to remember and hard to guess.`}
      >
        <AdminInput
          type="password"
          autoComplete="new-password"
          minLength={minLength}
          value={next}
          onChange={(e) => setNext(e.target.value)}
          required
        />
      </Field>
      <Field label="New password again" error={error}>
        <AdminInput
          type="password"
          autoComplete="new-password"
          value={again}
          onChange={(e) => setAgain(e.target.value)}
          required
        />
      </Field>
      <AdminButton type="submit" disabled={saving} className="self-start">
        {saving ? "Saving..." : "Change password"}
      </AdminButton>
    </form>
  );
}
