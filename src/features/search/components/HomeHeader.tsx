import Link from "next/link";

export default function HomeHeader() {
  return (
    <header className="flex items-start justify-between gap-3 px-4 pb-4 pt-6">
      <div>
        <p className="text-[11px] font-semibold uppercase leading-[14px] tracking-[1.1px] text-brand">
          WAYO INTERCITY
        </p>
        <h1 className="text-[20px] font-bold leading-[26px] tracking-[-0.5px] text-ink">
          Where to next?
        </h1>
      </div>
      <nav aria-label="Account and booking links" className="flex shrink-0 flex-col items-end gap-2">
        <Link
          href="/find-booking"
          className="rounded-full border border-line bg-white px-3.5 py-2 text-[12px] font-semibold leading-[17px] text-brand shadow-chip"
        >
          Find booking
        </Link>
        <Link
          href="/operator/login"
          className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-2 text-[12px] font-semibold leading-[17px] text-white shadow-chip hover:bg-brand-dark"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-3.5 shrink-0 fill-none stroke-current stroke-[2] [stroke-linecap:round] [stroke-linejoin:round]"
          >
            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3" />
          </svg>
          Operator login
        </Link>
      </nav>
    </header>
  );
}
