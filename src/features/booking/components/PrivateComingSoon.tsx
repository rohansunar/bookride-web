import Link from "next/link";

export default function PrivateComingSoon() {
  return (
    <div className="flex min-h-dvh flex-col items-center bg-surface px-4 py-10">
      <div className="flex w-full max-w-[448px] flex-1 flex-col items-center justify-center gap-6 text-center">
        <div className="grid size-20 place-items-center rounded-full bg-badge">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-9 text-brand"
            aria-hidden
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
        </div>

        <div className="flex flex-col gap-2">
          <h1 className="text-[22px] font-bold leading-[28px] tracking-[-0.3px] text-ink">
            Private Cab Booking Coming Soon
          </h1>
          <p className="text-[14px] font-normal leading-5 text-muted">
            Private Cab booking is being prepared. Check back soon — Shared Cab
            booking is available now.
          </p>
        </div>

        <div className="flex w-full flex-col gap-3">
          <Link
            href="/"
            className="flex min-h-[52px] w-full items-center justify-center rounded-3xl bg-brand px-5 py-4 text-[14px] font-semibold leading-5 tracking-[0.1px] text-white shadow-cta"
          >
            Search
          </Link>
          <Link
            href="/"
            className="flex min-h-[52px] w-full items-center justify-center rounded-3xl border border-line/80 bg-white px-5 py-4 text-[14px] font-semibold leading-5 tracking-[0.1px] text-ink"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
