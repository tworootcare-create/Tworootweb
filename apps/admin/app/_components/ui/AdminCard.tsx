export function AdminCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-[20px] border border-brand-beige bg-brand-white p-5 ${className}`}
    >
      {children}
    </div>
  );
}
