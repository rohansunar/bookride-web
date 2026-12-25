"use client";

import { useId, useState } from "react";
import { MAX_LOCATION_LENGTH, locationSuggestions } from "../validation";
import type { Location } from "@/src/features/locations/api";
import { ERROR_TEXT, FIELD_LABEL } from "./search-field-styles";

export default function LocationField({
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

  const suggestions = locationSuggestions(locations, value, exclude);
  const showEmpty = open && value.trim() !== "" && suggestions.length === 0;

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
          aria-activedescendant={activeIndex >= 0 ? `${listId}-opt-${activeIndex}` : undefined}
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
