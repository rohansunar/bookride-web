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
      <Link
        href="/find-booking"
        className="shrink-0 rounded-full border border-line bg-white px-3.5 py-2 text-[12px] font-semibold leading-[17px] text-brand shadow-chip"
      >
        Find booking
      </Link>
    </header>
  );
}
