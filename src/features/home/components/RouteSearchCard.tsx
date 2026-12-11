"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { LOCATIONS, MOCK_PICKUPS } from "../mock-data";

const FIELD_LABEL =
  "text-[11px] font-semibold uppercase leading-[14px] tracking-[0.55px] text-muted";
const INPUT_BOX =
  "min-h-12 rounded-3xl border border-line/80 bg-field/70 px-4 py-3.5";
const isKnownLocation = (value: string) => LOCATIONS.includes(value.trim());

function LocationField({
  label,
  value,
  onChange,
  exclude,
  dot,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  exclude: string;
  dot: React.ReactNode;
}) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const query = value.trim().toLowerCase();
  const suggestions = LOCATIONS.filter(
    (loc) =>
      loc !== exclude.trim() &&
      (query === "" || loc.toLowerCase().includes(query))
  );

  const select = (loc: string) => {
    onChange(loc);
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
    <div className="flex items-center gap-3 border-t border-line/70 px-3.5 pb-3 pt-[13px]">
      {dot}
      <div className="relative min-w-0 flex-1">
        <p className={FIELD_LABEL}>{label}</p>
        <input
          type="text"
          value={value}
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
        {open && suggestions.length > 0 && (
          <ul
            id={listId}
            role="listbox"
            aria-label={`${label} suggestions`}
            className="absolute left-0 right-0 top-full z-20 mt-1 max-h-48 overflow-auto rounded-2xl border border-line bg-white py-1 shadow-card"
          >
            {suggestions.map((loc, i) => (
              <li
                key={loc}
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
                {loc}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function RouteSearchCard({ mode }: { mode: "shared" | "private" }) {
  const router = useRouter();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [seats, setSeats] = useState(1);
  const [pickup, setPickup] = useState("");
  const [pickupOpen, setPickupOpen] = useState(false);
  const [travelDate, setTravelDate] = useState(() =>
    new Date().toLocaleDateString("en-CA")
  );
  const [searchError, setSearchError] = useState("");

  const handleSearch = () => {
    const origin = from.trim();
    const destination = to.trim();
    if (!isKnownLocation(origin)) {
      setSearchError("Please select a From location from the suggestions.");
      return;
    }
    if (!isKnownLocation(destination)) {
      setSearchError("Please select a To location from the suggestions.");
      return;
    }
    if (origin.toLowerCase() === destination.toLowerCase()) {
      setSearchError("From and To locations must be different.");
      return;
    }
    if (!travelDate) {
      setSearchError("Please select a travel date.");
      return;
    }
    const params = new URLSearchParams({
      from: origin,
      to: destination,
      date: travelDate,
      seats: String(seats),
    });
    router.push(`${isShared ? "/book/search" : "/book/private"}?${params.toString()}`);
  };

  const isShared = mode === "shared";
  const pickupLabel = isShared
    ? "Indiranagar Metro Gate 2 (Transit Hub)"
    : "Doorstep Pickup (Included)";
  const pickupOptions = MOCK_PICKUPS[from.trim()] ?? [];

  const handleFromChange = (value: string) => {
    setFrom(value);
    setPickup("");
    setPickupOpen(false);
  };

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-line/80 bg-white p-[21px] shadow-card">
      <div className="relative rounded-3xl border border-line/80 bg-field/70">
        <LocationField
          label="From"
          value={from}
          onChange={handleFromChange}
          exclude={to}
          dot={
            <span className="size-2.5 shrink-0 rounded-full bg-brand shadow-[0_0_0_4px_rgb(11_123_113/0.15)]" />
          }
        />
        <LocationField
          label="To"
          value={to}
          onChange={setTo}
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
          }}
          className="absolute right-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-t border-l border-r border-line/70 bg-white shadow-chip"
        >
          <Image src="/icons/swap.svg" alt="" width={18} height={18} />
        </button>
      </div>

      <div>
        <p className={FIELD_LABEL}>Pickup point</p>
        {isShared ? (
          <div
            className="relative"
            onKeyDown={(e) => {
              if (e.key === "Escape") setPickupOpen(false);
            }}
          >
            <button
              type="button"
              onClick={() => setPickupOpen((o) => !o)}
              aria-expanded={pickupOpen}
              aria-haspopup="listbox"
              className={`${INPUT_BOX} flex w-full items-center justify-center pl-10 pr-8 text-left`}
            >
              <Image
                src="/icons/pin.svg"
                alt=""
                width={18}
                height={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2"
              />
              <span
                className={`text-[14px] leading-5 ${
                  pickup ? "font-medium text-ink" : "font-medium text-muted/60"
                }`}
              >
                {pickup || "Select pickup point"}
              </span>
              <Image
                src="/icons/chevron-down.svg"
                alt=""
                width={21}
                height={21}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              />
            </button>
            {pickupOpen && (
              <ul
                role="listbox"
                aria-label="Pickup point options"
                className="absolute left-0 right-0 top-full z-20 mt-1 max-h-48 overflow-auto rounded-2xl border border-line bg-white py-1 shadow-card"
              >
                {pickupOptions.length === 0 ? (
                  <li className="px-4 py-2.5 text-[14px] font-medium leading-5 text-muted">
                    Select a From location first
                  </li>
                ) : (
                  pickupOptions.map((point) => (
                    <li
                      key={point}
                      role="option"
                      aria-selected={pickup === point}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setPickup(point);
                        setPickupOpen(false);
                      }}
                      className="cursor-pointer px-4 py-2.5 text-[14px] font-medium leading-5 text-ink hover:bg-field"
                    >
                      {point}
                    </li>
                  ))
                )}
              </ul>
            )}
          </div>
        ) : (
          <div
            className={`${INPUT_BOX} relative flex items-center justify-center pl-10 pr-8`}
          >
            <Image
              src="/icons/pin.svg"
              alt=""
              width={18}
              height={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2"
            />
            <span className="text-[14px] font-medium leading-5 text-ink">
              {pickupLabel}
            </span>
            <Image
              src="/icons/chevron-down.svg"
              alt=""
              width={21}
              height={21}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            />
          </div>
        )}
      </div>

      <div className="flex gap-3">
        <div className={isShared ? "min-w-0 flex-1" : "w-full"}>
          <p className={FIELD_LABEL}>Travel date</p>
          <div className={`${INPUT_BOX} flex items-center`}>
            <input
              type="date"
              value={travelDate}
              onChange={(e) => setTravelDate(e.target.value)}
              aria-label="Travel date"
              className="w-full bg-transparent text-[14px] font-medium leading-5 text-ink outline-none"
            />
          </div>
        </div>
        {isShared && (
          <div className="min-w-0 flex-1">
            <p className={FIELD_LABEL}>Seats</p>
            <div className="flex min-h-12 items-center justify-between rounded-3xl border border-line/80 bg-field/70 px-2.5 py-2">
              <button
                type="button"
                aria-label="Decrease passengers"
                onClick={() => setSeats((s) => Math.max(1, s - 1))}
                className="grid size-8 place-items-center rounded-2xl border border-line bg-white text-[16px] font-bold leading-6 text-ink"
              >
                -
              </button>
              <span className="text-[16px] font-semibold leading-[22px] text-ink">
                {seats} {seats === 1 ? "Seat" : "Seats"}
              </span>
              <button
                type="button"
                aria-label="Increase passengers"
                onClick={() => setSeats((s) => s + 1)}
                className="grid size-8 place-items-center rounded-2xl border border-line bg-white text-[16px] font-bold leading-6 text-ink"
              >
                +
              </button>
            </div>
          </div>
        )}
      </div>

      {searchError && isShared && (
        <p className="text-[12px] font-medium leading-[17px] text-red-600">
          {searchError}
        </p>
      )}
      <button
        type="button"
        onClick={handleSearch}
        className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-3xl bg-brand px-5 py-4 text-[14px] font-semibold leading-5 tracking-[0.1px] text-white shadow-cta"
      >
        <Image src="/icons/search.svg" alt="" width={20} height={20} />
        {isShared ? "Search Shared Cabs" : "Search Private Cabs"}
      </button>
    </section>
  );
}
