"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { SearchRoutesRequest } from "@/src/lib/api/types";
import { buildSearchRequest } from "./search-request";

// The current search lives in tab-scoped sessionStorage so that it never has
// to travel in the URL. The in-memory copy covers blocked storage.
const KEY = "wayo_search";
const listeners = new Set<() => void>();
let memory: string | null = null;

function read() {
  try {
    return sessionStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function saveSearch(request: SearchRoutesRequest) {
  memory = JSON.stringify(request);
  try {
    sessionStorage.setItem(KEY, memory);
  } catch {
    // Storage unavailable — the in-memory copy still works for this visit.
  }
  listeners.forEach((listener) => listener());
}

function parse(raw: string | null) {
  if (!raw) return null;
  try {
    return buildSearchRequest(JSON.parse(raw));
  } catch {
    return null;
  }
}

/** `undefined` until hydrated, `null` when there is no valid search. */
export function useStoredSearch(): SearchRoutesRequest | null | undefined {
  const raw = useSyncExternalStore(subscribe, read, () => undefined);
  return useMemo(() => (raw === undefined ? undefined : parse(raw)), [raw]);
}
