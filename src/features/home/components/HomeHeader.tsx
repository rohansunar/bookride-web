import Image from "next/image";
import Link from "next/link";

export default function HomeHeader() {
  return (
    <header className="flex items-center justify-between px-4 pt-6 pb-4">
      <div className="flex items-center gap-3">
        <div className="relative size-11 rounded-full border border-line shadow-[0_0_0_2px_white,0_1px_2px_rgb(0_0_0/0.05)]">
          <Image
            src="/images/avatar.jpg"
            alt="Profile photo"
            fill
            sizes="44px"
            className="rounded-full object-cover"
          />
        </div>
        <div className="flex flex-col">
          <p className="text-[11px] font-semibold uppercase leading-[14px] tracking-[1.1px] text-brand">
            WAYO INTERCITY
          </p>
          <h1 className="text-[20px] font-bold leading-[26px] tracking-[-0.5px] text-ink">
            Where to next?
          </h1>
        </div>
      </div>
      <Link
        href="/bookings"
        aria-label="My Bookings"
        className="grid size-10 place-items-center rounded-full border border-line/80 bg-white p-px shadow-chip"
      >
        <Image
          src="/icons/bookings.svg"
          alt=""
          width={20}
          height={20}
        />
      </Link>
    </header>
  );
}
