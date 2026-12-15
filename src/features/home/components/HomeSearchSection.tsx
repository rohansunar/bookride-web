"use client";

import { Suspense, useState } from "react";
import Image from "next/image";
import RouteSearchCard from "./RouteSearchCard";
import PopularRoutes from "./PopularRoutes";

type BookingMode = "shared" | "private";

const TABS: { mode: BookingMode; label: string; icon: string; iconActive: string }[] = [
  {
    mode: "shared",
    label: "Shared Cab",
    icon: "/icons/tab-shared-inactive.svg",
    iconActive: "/icons/tab-shared.svg",
  },
  {
    mode: "private",
    label: "Private Cab",
    icon: "/icons/tab-private.svg",
    iconActive: "/icons/tab-private-active.svg",
  },
];

export default function HomeSearchSection() {
  const [mode, setMode] = useState<BookingMode>("shared");

  return (
    <div className="flex flex-col gap-6 px-4">
      <div
        role="tablist"
        aria-label="Booking mode"
        className="flex gap-1.5 rounded-3xl border border-line/70 bg-line/70 p-[7px]"
      >
        {TABS.map((tab) => {
          const selected = mode === tab.mode;
          return (
            <button
              key={tab.mode}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setMode(tab.mode)}
              className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-2xl px-3 py-[13px] ${
                selected
                  ? "bg-white shadow-chip text-brand"
                  : "text-muted"
              }`}
            >
              <Image
                src={selected ? tab.iconActive : tab.icon}
                alt=""
                width={18}
                height={18}
              />
              <span className="text-[12px] font-semibold leading-4 tracking-[0.2px]">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      <Suspense>
        {/* key remounts the form on mode switch so validation state never
            leaks between Shared and Private modes. */}
        <RouteSearchCard key={mode} mode={mode} />
      </Suspense>
      <PopularRoutes mode={mode} />
    </div>
  );
}
