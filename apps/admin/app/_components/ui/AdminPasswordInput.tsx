"use client";

import { forwardRef, useState } from "react";
import type { InputHTMLAttributes } from "react";
import { AdminInput } from "./AdminInput";

/** A password box with a Show / Hide button, so people can check what they typed. */
export const AdminPasswordInput = forwardRef<
  HTMLInputElement,
  Omit<InputHTMLAttributes<HTMLInputElement>, "type">
>(function AdminPasswordInput({ className = "", ...props }, ref) {
  const [shown, setShown] = useState(false);
  return (
    <span className="relative flex">
      <AdminInput
        ref={ref}
        type={shown ? "text" : "password"}
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        className={`w-full pr-16 ${className}`}
        {...props}
      />
      <button
        type="button"
        onClick={() => setShown((s) => !s)}
        aria-pressed={shown}
        aria-label={shown ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-1 my-auto h-7 rounded-[500px] px-2.5 text-xs font-medium text-brand-blue/70 hover:text-brand-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-purple"
      >
        {shown ? "Hide" : "Show"}
      </button>
    </span>
  );
});
