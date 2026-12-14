"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { LOCATION_OPTIONS, LOCATIONS, type LocationOption } from "../mock-data";
import { MAX_PASSENGERS } from "@/src/features/booking/search-request";
import { addDaysLocal, isRealCalendarDate, todayLocal } from "@/src/lib/utils/date";

const FIELD_LABEL =
  "text-[11px] font-semibold uppercase leading-[14px] tracking-[0.55px] text-muted";
const INPUT_BOX =
  "min-h-12 rounded-3xl border border-line/80 bg-field/70 px-4 py-3.5";
const MAX_LOCATION_LENGTH = 80;
// Configurable advance-booking horizon (days) — pending backend rules.
const MAX_ADVANCE_DAYS = Number(
  process.env.NEXT_PUBLIC_WAYO_MAX_ADVANCE_BOOKING_DAYS ?? "365"
);

const isKnownLocation = (value: string) => LOCATIONS.includes(value.trim());

// Returns an error message, or "" when the date is acceptable.
function travelDateError(value: string): string {
  if (!value) return "Please select a travel date.";
  if (!isRealCalendarDate(value))
    return "Please enter a valid calendar date (YYYY-MM-DD).";
  const today = todayLocal();
  if (value < today) return "Travel date cannot be in the past.";
  if (value > addDaysLocal(today, MAX_ADVANCE_DAYS))
    return `Travel date must be within the next ${MAX_ADVANCE_DAYS} days.`;
  return "";
}

function LocationField({
  label,
  value,
  selected,
  onChange,
  onSelect,
  exclude,
  dot,
}: {
  label: string;
  value: string;
  selected: boolean;
  onChange: (value: string) => void;
  onSelect: (option: LocationOption) => void;
  exclude: string;
  dot: React.ReactNode;
}) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const query = value.trim().toLowerCase();
  const suggestions = LOCATION_OPTIONS.filter(
    (loc) =>
      loc.name !== exclude.trim() &&
      (query === "" || loc.name.toLowerCase().includes(query))
  );
  const showEmpty = open && query !== "" && suggestions.length === 0;

  const select = (loc: LocationOption) => {
    onSelect(loc);
    setOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (!open || suggestions.length === 0) {
      if (e.key === "ArrowDown") setOpen(true);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === "Enter") {
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        e.preventDefault();
        select(suggestions[activeIndex]);
      }
    }
  };

  return (
    <div className="flex items-center gap-3 px-3.5 pb-3 pt-[13px]">
      {dot}
      <div className="relative min-w-0 flex-1">
        <p className={FIELD_LABEL}>{label}</p>
        <input
          type="text"
          value={value}
          maxLength={MAX_LOCATION_LENGTH}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            setOpen(false);
            setActiveIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Location"
          aria-label={label}
          role="combobox"
          aria-expanded={open && suggestions.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            activeIndex >= 0 ? `${listId}-opt-${activeIndex}` : undefined
          }
          autoComplete="off"
          className="w-full bg-transparent text-[14px] font-semibold leading-5 text-ink outline-none placeholder:font-medium placeholder:text-muted/60"
        />
        {value !== "" && !selected && (
          <p className="mt-0.5 text-[11px] font-medium leading-[14px] text-amber-600">
            Select a suggestion to confirm this location.
          </p>
        )}
        {open && suggestions.length > 0 && (
          <ul
            id={listId}
            role="listbox"
            aria-label={`${label} suggestions`}
            className="absolute left-0 right-0 top-full z-20 mt-1 max-h-48 overflow-auto rounded-2xl border border-line bg-white py-1 shadow-card"
          >
            {suggestions.map((loc, i) => (
              <li
                key={loc.id}
                id={`${listId}-opt-${i}`}
                role="option"
                aria-selected={i === activeIndex}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActiveIndex(i)}
                onClick={() => select(loc)}
                className={`cursor-pointer px-4 py-2.5 text-[14px] font-medium leading-5 text-ink ${
                  i === activeIndex ? "bg-field" : "hover:bg-field"
                }`}
              >
                {loc.name}
              </li>
            ))}
          </ul>
        )}
        {showEmpty && (
          <p
            role="status"
            className="absolute left-0 right-0 top-full z-20 mt-1 rounded-2xl border border-line bg-white px-4 py-2.5 text-[12px] font-medium leading-[17px] text-muted shadow-card"
          >
            No matching locations. Try a different search term.
          </p>
        )}
      </div>
    </div>
  );
}

export default function RouteSearchCard({ mode }: { mode: "shared" | "private" }) {
  const router = useRouter();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  // A location counts as chosen ONLY when picked from the suggestion list.
  // Any manual edit clears the flag until another suggestion is selected.
  const [fromSelected, setFromSelected] = useState(false);
  const [toSelected, setToSelected] = useState(false);
  const [seats, setSeats] = useState(1);
  const [travelDate, setTravelDate] = useState(todayLocal);
  const [dateError, setDateError] = useState("");
  const [searchError, setSearchError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isShared = mode === "shared";

  const handleSearch = () => {
    if (submitting) return;

    if (isShared) {
      const origin = from.trim();
      const destination = to.trim();
      if (!fromSelected || !isKnownLocation(origin)) {
        setSearchError("Please select a From location from the suggestions.");
        return;
      }
      if (!toSelected || !isKnownLocation(destination)) {
        setSearchError("Please select a To location from the suggestions.");
        return;
      }
      if (origin.toLowerCase() === destination.toLowerCase()) {
        setSearchError("From and To locations must be different.");
        return;
      }
      const dateErr = travelDateError(travelDate);
      if (dateErr) {
        setDateError(dateErr);
        setSearchError("");
        return;
      }
      if (!Number.isInteger(seats) || seats < 1 || seats > MAX_PASSENGERS) {
        setSearchError(`Please select between 1 and ${MAX_PASSENGERS} seats.`);
        return;
      }

      setSubmitting(true);
      const params = new URLSearchParams({
        from: origin,
        to: destination,
        date: travelDate,
        seats: String(seats),
      });
      router.push(`/book/search?${params.toString()}`);
      return;
    }

    // Private Cab is Coming Soon — navigate to its preview page only;
    // there is no private search flow to submit to.
    setSubmitting(true);
    router.push("/book/private");
  };

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-line/80 bg-white p-[21px] shadow-card">
      <div className="relative rounded-3xl border border-line/80 bg-field/70">
        <LocationField
          label="From"
          value={from}
          selected={fromSelected}
          onChange={(v) => {
            setFrom(v);
            setFromSelected(false);
          }}
          onSelect={(loc) => {
            setFrom(loc.name);
            setFromSelected(true);
          }}
          exclude={to}
          dot={
            <span className="size-2.5 shrink-0 rounded-full bg-brand shadow-[0_0_0_4px_rgb(11_123_113/0.15)]" />
          }
        />
        <LocationField
          label="To"
          value={to}
          selected={toSelected}
          onChange={(v) => {
            setTo(v);
            setToSelected(false);
          }}
          onSelect={(loc) => {
            setTo(loc.name);
            setToSelected(true);
          }}
          exclude={from}
          dot={
            <span className="size-2.5 shrink-0 rounded-[6px] bg-accent shadow-[0_0_0_4px_rgb(245_158_11/0.15)]" />
          }
        />
        <span
          aria-hidden
          className="absolute bottom-8 left-5 top-8 border-l border-dashed border-ink/25"
        />
        <button
          type="button"
          aria-label="Swap from and to cities"
          onClick={() => {
            setFrom(to);
            setTo(from);
            setFromSelected(toSelected);
            setToSelected(fromSelected);
          }}
          className="absolute right-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-t border-l border-r border-line/70 bg-white shadow-chip"
        >
          <Image src="/icons/swap.svg" alt="" width={18} height={18} />
        </button>
      </div>

      <div className="flex gap-3">
        <div className={isShared ? "min-w-0 flex-1" : "w-full"}>
          <p className={`${FIELD_LABEL} mb-1.5`}>Travel date</p>
          <div className={`${INPUT_BOX} flex items-center`}>
            <input
              type="date"
              min={todayLocal()}
              value={travelDate}
              onChange={(e) => {
                setTravelDate(e.target.value);
                setDateError(travelDateError(e.target.value));
              }}
              aria-label="Travel date"
              aria-invalid={dateError !== ""}
              className="w-full bg-transparent text-[14px] font-medium leading-5 text-ink outline-none"
            />
          </div>
          {dateError && (
            <p className="mt-1 text-[12px] font-medium leading-[17px] text-red-600">
              {dateError}
            </p>
          )}
        </div>
        {isShared && (
          <div className="min-w-0 flex-1">
            <p className={`${FIELD_LABEL} mb-1.5`}>Seats</p>
            <div className="flex min-h-12 items-center justify-between rounded-3xl border border-line/80 bg-field/70 px-2.5 py-2">
              <button
                type="button"
                aria-label="Decrease passengers"
                disabled={seats <= 1}
                onClick={() => setSeats((s) => Math.max(1, s - 1))}
                className="grid size-8 place-items-center rounded-2xl border border-line bg-white text-[16px] font-bold leading-6 text-ink disabled:cursor-not-allowed disabled:opacity-40"
              >
                -
              </button>
              <span
                className="text-[16px] font-semibold leading-[22px] text-ink"
                aria-live="polite"
              >
                {seats} {seats === 1 ? "Seat" : "Seats"}
              </span>
              <button
                type="button"
                aria-label="Increase passengers"
                disabled={seats >= MAX_PASSENGERS}
                onClick={() => setSeats((s) => Math.min(MAX_PASSENGERS, s + 1))}
                className="grid size-8 place-items-center rounded-2xl border border-line bg-white text-[16px] font-bold leading-6 text-ink disabled:cursor-not-allowed disabled:opacity-40"
              >
                +
              </button>
            </div>
            <p className="mt-1 text-[11px] font-normal leading-[14px] text-muted">
              Up to {MAX_PASSENGERS} passengers (temporary limit).
            </p>
          </div>
        )}
      </div>

      {searchError && (
        <p role="alert" className="text-[12px] font-medium leading-[17px] text-red-600">
          {searchError}
        </p>
      )}
      {!isShared && (
        <p className="text-[12px] font-normal leading-[17px] text-muted">
          Private Cab booking is coming soon — this opens a preview page. No
          private search is available yet.
        </p>
      )}
      <button
        type="button"
        onClick={handleSearch}
        disabled={submitting}
        className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-3xl bg-brand px-5 py-4 text-[14px] font-semibold leading-5 tracking-[0.1px] text-white shadow-cta disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Image src="/icons/search.svg" alt="" width={20} height={20} />
        {isShared
          ? "Search Shared Cabs"
          : "Private Cab — Coming Soon"}
      </button>
    </section>
  );
}
