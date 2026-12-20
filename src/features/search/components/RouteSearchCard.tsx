"use client";

import { useId, useMemo, useState, useTransition } from "react";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ALL_TOUCHED,
  EMPTY_TOUCHED,
  MAX_LOCATION_LENGTH,
  isKnownLocation,
  travelDateError,
  validateSearchForm,
  type SearchFormTouched,
} from "../validation";
import { routeSearchQuery } from "../queries";
import { MAX_PASSENGERS, buildSearchRequest, type SearchRequest } from "../schema";
import { searchStore } from "../store";
import { todayLocal } from "@/src/lib/utils/date";
import { locationsQuery } from "@/src/features/locations/queries";
import type { Location } from "@/src/features/locations/api";

const FIELD_LABEL =
  "text-[11px] font-semibold uppercase leading-[14px] tracking-[0.55px] text-muted";
const INPUT_BOX =
  "min-h-12 rounded-3xl border border-line/80 bg-field/70 px-4 py-3.5";
const ERROR_TEXT = "text-[12px] font-medium leading-[17px] text-red-600";

function LocationField({
  label,
  value,
  selected,
  error,
  onChange,
  onSelect,
  onBlurField,
  exclude,
  dot,
  locations,
}: {
  label: string;
  value: string;
  selected: boolean;
  error?: string;
  onChange: (value: string) => void;
  onSelect: (name: string) => void;
  onBlurField: () => void;
  exclude: string;
  dot: React.ReactNode;
  locations: Location[];
}) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputId = `${listId}-input`;
  const errorId = `${listId}-error`;

  const query = value.trim().toLowerCase();
  const excludeName = exclude.trim().toLowerCase();
  const suggestions = locations
    .map((loc) => loc.name)
    .filter(
      (name) => name.toLowerCase() !== excludeName && (query === "" || name.toLowerCase().includes(query))
    );
  const showEmpty = open && query !== "" && suggestions.length === 0;

  const select = (name: string) => {
    onSelect(name);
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
          id={inputId}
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
            onBlurField();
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
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          autoComplete="off"
          className="w-full bg-transparent text-[14px] font-semibold leading-5 text-ink outline-none placeholder:font-medium placeholder:text-muted/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        />
        {value !== "" && !selected && !error && (
          <p className="mt-0.5 text-[11px] font-medium leading-[14px] text-amber-600">
            Select a suggestion to confirm this location.
          </p>
        )}
        {error && (
          <p id={errorId} className={`mt-0.5 ${ERROR_TEXT}`}>
            {error}
          </p>
        )}
        {open && suggestions.length > 0 && (
          <ul
            id={listId}
            role="listbox"
            aria-label={`${label} suggestions`}
            className="absolute left-0 right-0 top-full z-20 mt-1 max-h-48 overflow-auto rounded-2xl border border-line bg-white py-1 shadow-card"
          >
            {suggestions.map((name, i) => (
              <li
                key={name}
                id={`${listId}-opt-${i}`}
                role="option"
                aria-selected={i === activeIndex}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActiveIndex(i)}
                onClick={() => select(name)}
                className={`cursor-pointer px-4 py-2.5 text-[14px] font-medium leading-5 text-ink ${
                  i === activeIndex ? "bg-field" : "hover:bg-field"
                }`}
              >
                {name}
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

export default function RouteSearchCard({
  mode,
  initial,
  onSearchResults,
}: {
  mode: "shared" | "private";
  /** Previous search, used to prefill the form. */
  initial: SearchRequest | null;
  onSearchResults: () => void;
}) {
  const locationsResult = useQuery(locationsQuery());
  const locations = useMemo(() => locationsResult.data ?? [], [locationsResult.data]);
  const router = useRouter();
  const queryClient = useQueryClient();

  const [from, setFrom] = useState(initial?.from ?? "");
  const [to, setTo] = useState(initial?.to ?? "");
  // A location counts as chosen ONLY when picked from the suggestion list
  // (or restored from a previous search). Any manual edit clears the flag
  // until another suggestion is selected.
  const [fromSelected, setFromSelected] = useState(() =>
    isKnownLocation(initial?.from ?? "", locations)
  );
  const [toSelected, setToSelected] = useState(() =>
    isKnownLocation(initial?.to ?? "", locations)
  );
  const [seats, setSeats] = useState(initial?.minSeats ?? 1);
  const [travelDate, setTravelDate] = useState(
    () => initial?.travelDate ?? todayLocal()
  );
  // A restored date may have passed since the search was made.
  const [touched, setTouched] = useState<SearchFormTouched>(() => ({
    ...EMPTY_TOUCHED,
    travelDate: Boolean(initial && travelDateError(initial.travelDate)),
  }));
  const [submitted, setSubmitted] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  // isPending is tied to the router.push transition lifecycle: it resets
  // when navigation commits AND when this page's state is restored by
  // back/forward navigation — unlike a manual flag that stays stuck true.
  const [isPending, startTransition] = useTransition();

  const isShared = mode === "shared";

  const values = useMemo(
    () => ({ from, to, fromSelected, toSelected, travelDate, seats }),
    [from, to, fromSelected, toSelected, travelDate, seats]
  );
  const errors = useMemo(() => validateSearchForm(values, locations), [values, locations]);

  // Hybrid display rule: an error is visible only after its field was
  // touched (change/blur) or the form was submitted. Never on first load.
  const visible = (field: keyof SearchFormTouched) =>
    (touched[field] || submitted ? errors[field] : undefined) ?? undefined;

  const touch = (field: keyof SearchFormTouched) =>
    setTouched((t) => ({ ...t, [field]: true }));

  const handleSearch = async () => {
    if (isPending || isSearching) return;

    if (isShared) {
      // Submit is authoritative: mark everything touched and revalidate
      // the complete form immediately before building the URL.
      setTouched(ALL_TOUCHED);
      setSubmitted(true);
      const finalErrors = validateSearchForm(values);
      if (Object.keys(finalErrors).length > 0) return;

      const request = buildSearchRequest({
        from,
        to,
        travelDate,
        minSeats: seats,
      });
      if (!request) return;

      setSearchError("");
      setIsSearching(true);
      try {
        // POSTs the search; the results view reads the same cache entry.
        await queryClient.fetchQuery({
          ...routeSearchQuery(request),
          staleTime: 0,
          retry: false,
        });
      } catch (error) {
        setSearchError(
          error instanceof Error
            ? error.message
            : "We couldn't search rides right now. Please try again."
        );
        setIsSearching(false);
        return;
      }
      setIsSearching(false);
      searchStore.set(request);
      onSearchResults();
      return;
    }

    // Private Cab is Coming Soon — navigate to its preview page only;
    // there is no private search flow to submit to.
    startTransition(() => {
      router.push("/book/private");
    });
  };

  const fromError = visible("from");
  const toError = visible("to");
  const dateError = visible("travelDate");
  const seatsError = visible("passengers");

  return (
    <form
      method="post"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void handleSearch();
      }}
      className="flex flex-col gap-4 rounded-2xl border border-line/80 bg-white p-[21px] shadow-card"
    >
      <div className="relative rounded-3xl border border-line/80 bg-field/70">
        <LocationField
          label="From"
          value={from}
          selected={fromSelected}
          error={fromError}
          onChange={(v) => {
            setFrom(v);
            setFromSelected(false);
            // Typing alone does not mark the field touched — the blur
            // handler does, so errors don't flash on the first keystroke.
            // Once touched (blur/select/submit), errors update live here.
          }}
          onSelect={(name) => {
            setFrom(name);
            setFromSelected(true);
            touch("from");
          }}
          onBlurField={() => touch("from")}
          exclude={to}
          dot={
            <span className="size-2.5 shrink-0 rounded-full bg-brand shadow-[0_0_0_4px_rgb(11_123_113/0.15)]" />
          }
          locations={locations}
        />
        <LocationField
          label="To"
          value={to}
          selected={toSelected}
          error={toError}
          onChange={(v) => {
            setTo(v);
            setToSelected(false);
          }}
          onSelect={(name) => {
            setTo(name);
            setToSelected(true);
            touch("to");
          }}
          onBlurField={() => touch("to")}
          exclude={from}
          dot={
            <span className="size-2.5 shrink-0 rounded-[6px] bg-accent shadow-[0_0_0_4px_rgb(245_158_11/0.15)]" />
          }
          locations={locations}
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
            touch("from");
            touch("to");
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
                touch("travelDate");
              }}
              aria-label="Travel date"
              aria-invalid={dateError ? true : undefined}
              aria-describedby={dateError ? "travel-date-error" : undefined}
              className="w-full bg-transparent text-[14px] font-medium leading-5 text-ink outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            />
          </div>
          {dateError && (
            <p id="travel-date-error" className={`mt-1 ${ERROR_TEXT}`}>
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
                aria-describedby={seatsError ? "passengers-error" : undefined}
                disabled={seats <= 1}
                onClick={() => {
                  setSeats((s) => Math.max(1, s - 1));
                  touch("passengers");
                }}
                className="grid size-8 place-items-center rounded-2xl border border-line bg-white text-[16px] font-bold leading-6 text-ink disabled:cursor-not-allowed disabled:opacity-40"
              >
                -
              </button>
              <span
                className="text-[16px] font-semibold leading-[22px] text-ink"
                aria-live="polite"
              >
                {`${seats} ${seats === 1 ? "Seat" : "Seats"}`}
              </span>
              <button
                type="button"
                aria-label="Increase passengers"
                aria-describedby={seatsError ? "passengers-error" : undefined}
                disabled={seats >= MAX_PASSENGERS}
                onClick={() => {
                  setSeats((s) => Math.min(MAX_PASSENGERS, s + 1));
                  touch("passengers");
                }}
                className="grid size-8 place-items-center rounded-2xl border border-line bg-white text-[16px] font-bold leading-6 text-ink disabled:cursor-not-allowed disabled:opacity-40"
              >
                +
              </button>
            </div>
            {seatsError ? (
              <p id="passengers-error" className={`mt-1 ${ERROR_TEXT}`}>
                {seatsError}
              </p>
            ) : (
              <p className="mt-1 text-[11px] font-normal leading-[14px] text-muted">
                Up to {MAX_PASSENGERS} passengers (temporary limit).
              </p>
            )}
          </div>
        )}
      </div>

      {!isShared && (
        <p className="text-[12px] font-normal leading-[17px] text-muted">
          Private Cab booking is coming soon — this opens a preview page. No
          private search is available yet.
        </p>
      )}
      {searchError && (
        <p role="alert" className={ERROR_TEXT}>
          {searchError}
        </p>
      )}
      <button
        type="submit"
        disabled={isPending || isSearching}
        className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-3xl bg-brand px-5 py-4 text-[14px] font-semibold leading-5 tracking-[0.1px] text-white shadow-cta disabled:cursor-not-allowed disabled:opacity-60"
      >
        <svg
          aria-hidden
          className="size-[15px] shrink-0"
          viewBox="0 0 15 15"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M13.8333 15L8.58333 9.75C8.16667 10.0833 7.6875 10.3472 7.14583 10.5417C6.60417 10.7361 6.02778 10.8333 5.41667 10.8333C3.90278 10.8333 2.62153 10.309 1.57292 9.26042C0.524305 8.21181 0 6.93056 0 5.41667C0 3.90278 0.524305 2.62153 1.57292 1.57292C2.62153 0.524305 3.90278 0 5.41667 0C6.93056 0 8.21181 0.524305 9.26042 1.57292C10.309 2.62153 10.8333 3.90278 10.8333 5.41667C10.8333 6.02778 10.7361 6.60417 10.5417 7.14583C10.3472 7.6875 10.0833 8.16667 9.75 8.58333L15 13.8333L13.8333 15V15M5.41667 9.16667C6.45833 9.16667 7.34375 8.80208 8.07292 8.07292C8.80208 7.34375 9.16667 6.45833 9.16667 5.41667C9.16667 4.375 8.80208 3.48958 8.07292 2.76042C7.34375 2.03125 6.45833 1.66667 5.41667 1.66667C4.375 1.66667 3.48958 2.03125 2.76042 2.76042C2.03125 3.48958 1.66667 4.375 1.66667 5.41667C1.66667 6.45833 2.03125 7.34375 2.76042 8.07292C3.48958 8.80208 4.375 9.16667 5.41667 9.16667V9.16667" fill="currentColor" />
        </svg>
        {isShared
          ? isSearching
            ? "Searching…"
            : "Search"
          : "Private Cab — Coming Soon"}
      </button>
    </form>
  );
}
