"use client";

import { useState } from "react";
import { unsubscribeErrorFor } from "../../../lib/messages/unsubscribe";

/** Confirms an unsubscribe from an email link. */
export function UnsubscribeButton({
  token,
  endpoint,
  doneMessage,
}: {
  token: string;
  endpoint: string;
  doneMessage: string;
}) {
  const [state, setState] = useState<"idle" | "working" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  async function unsubscribe() {
    setState("working");
    setError(null);
    try {
      const response = await fetch(
        `${endpoint}?t=${encodeURIComponent(token)}`,
        { method: "POST" },
      );
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        reason?: string;
      };
      if (data.ok) {
        setState("done");
        return;
      }
      setError(unsubscribeErrorFor(data.reason));
    } catch {
      setError(unsubscribeErrorFor("NETWORK"));
    }
    setState("idle");
  }

  if (state === "done") {
    return (
      <p
        role="status"
        className="text-[length:max(0.9375rem,13px)] leading-[1.5]"
      >
        {doneMessage}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={unsubscribe}
        disabled={state === "working"}
        className="flex h-12 w-full items-center justify-center rounded-[31.25rem] bg-brand-blue px-6 text-[length:max(0.875rem,12px)] uppercase tracking-[0.06em] text-brand-beige disabled:opacity-60 desk:w-fit"
      >
        {state === "working" ? "One moment..." : "Unsubscribe"}
      </button>
      {error ? (
        <p
          role="alert"
          className="text-[length:max(0.8125rem,11px)] text-[#b91c1c]"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
