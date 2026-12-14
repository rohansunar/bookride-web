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
      <Link href={actionHref} className="text-[13px] font-semibold text-brand">
        {actionLabel}
      </Link>
    </div>
  );
}
