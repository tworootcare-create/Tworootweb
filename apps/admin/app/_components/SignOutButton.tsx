"use client";

import { useRouter } from "next/navigation";

export function SignOutButton() {
  const router = useRouter();

  async function handleSignOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      className="shrink-0 rounded-lg border border-brand-beige/40 px-2.5 py-1 text-xs uppercase tracking-wide text-brand-beige hover:bg-brand-green hover:text-brand-blue"
    >
      Sign out
    </button>
  );
}
