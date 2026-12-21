import type { StatusTone } from "./statusTone";

const TONE_CLASSES: Record<StatusTone, string> = {
  success: "bg-brand-green text-brand-blue",
  active: "bg-brand-purple text-brand-white",
  pending: "border border-brand-blue bg-brand-beige text-brand-blue",
  problem: "bg-brand-black text-brand-white",
};

export function AdminBadge({
  tone,
  children,
}: {
  tone: StatusTone;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-[30px] px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wide ${TONE_CLASSES[tone]}`}
    >
      {children}
    </span>
  );
}
