import Link from "next/link";

// Shared centered notice used for missing/invalid-context and
// informational empty states across the booking flow. Keeps wording,
// spacing and link styling consistent.
export default function NoticeState({
  message,
  actionHref,
  actionLabel,
}: {
  message: string;
  actionHref: string;
  actionLabel: string;
}) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-surface px-4 text-center">
      <p className="text-[14px] font-medium leading-5 text-muted">{message}</p>
      <Link
        href={actionHref}
        className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-[14px] font-semibold text-white shadow-cta transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
      >
        {actionLabel}
      </Link>
    </div>
  );
}
