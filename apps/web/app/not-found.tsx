import Link from "next/link";

// Deliberately minimal, matches error.tsx. Not a Figma-matched design;
// a branded 404 needs explicit design sign-off.
export default function NotFound() {
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="font-display text-[1.75rem] font-bold uppercase text-brand-blue">
        Page not found
      </p>
      <p className="max-w-md font-grotesk text-body text-brand-blue/70">
        That page does not exist or has moved.
      </p>
      <Link
        href="/"
        className="ui-btn rounded-[1.875rem] bg-brand-blue px-6 py-3 font-grotesk text-label uppercase text-brand-beige"
      >
        Go home
      </Link>
    </div>
  );
}
