"use client";

import { useState } from "react";
import Image from "next/image";
import RouteSearchCard from "./RouteSearchCard";
import SearchResults from "@/src/features/booking/components/SearchResults";
import { useStoredSearch } from "@/src/features/booking/search-store";
import type { SearchRoutesRequest } from "@/src/lib/api/types";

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

function SearchSummary({
  request: { from, to },
  onEdit,
}: {
  request: SearchRoutesRequest;
  onEdit: () => void;
}) {
  return (
    <section className="flex items-center justify-between gap-3 rounded-2xl border border-line/80 bg-white px-4 py-3 shadow-card">
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.4px] text-muted">
          Route
        </p>
        <p className="truncate text-[14px] font-semibold leading-5 text-ink">
          {from} <span aria-hidden="true">→</span> {to}
        </p>
      </div>
      <button
        type="button"
        onClick={onEdit}
        className="shrink-0 rounded-full border border-line px-4 py-2 text-[12px] font-semibold text-brand"
      >
        Edit
      </button>
    </section>
  );
}

export default function HomeSearchSection() {
  const [mode, setMode] = useState<BookingMode>("shared");
  const [editing, setEditing] = useState(false);
  const search = useStoredSearch();

  // The stored search is only readable on the client.
  if (search === undefined) return null;
  const results = editing ? null : search;

  return (
    <div className="flex flex-col gap-6 px-4">
      {!results && <div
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
      </div>}

      {results ? (
        <>
          <SearchSummary request={results} onEdit={() => setEditing(true)} />
          <SearchResults request={results} onEdit={() => setEditing(true)} />
        </>
      ) : (
        <RouteSearchCard
          key={mode}
          mode={mode}
          initial={search}
          onSearchResults={() => setEditing(false)}
        />
      )}
    </div>
  );
}
