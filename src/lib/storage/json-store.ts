"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { z } from "zod";

/**
 * A schema-validated value in Web Storage with a React hook. An in-memory copy
 * keeps the app working when storage is blocked.
 */
export function createJsonStore<T>(
  key: string,
  schema: z.ZodType<T>,
  area: "session" | "local" = "session"
) {
  const listeners = new Set<() => void>();
  let memory: string | null = null;
  const storage = () => (area === "local" ? localStorage : sessionStorage);

  const readRaw = () => {
    try {
      return storage().getItem(key) ?? memory;
    } catch {
      return memory;
    }
  };

  const parse = (raw: string | null): T | null => {
    if (!raw) return null;
    try {
      const parsed = schema.safeParse(JSON.parse(raw));
      return parsed.success ? parsed.data : null;
    } catch {
      return null;
    }
  };

  const write = (raw: string | null) => {
    memory = raw;
    try {
      if (raw === null) storage().removeItem(key);
      else storage().setItem(key, raw);
    } catch {
      // Storage unavailable — the in-memory copy still works for this visit.
    }
    listeners.forEach((listener) => listener());
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  return {
    get: () => parse(readRaw()),
    set: (value: T) => write(JSON.stringify(value)),
    clear: () => write(null),
    /** `undefined` until hydrated, `null` when nothing valid is stored. */
    useValue(): T | null | undefined {
      const raw = useSyncExternalStore(subscribe, readRaw, () => undefined);
      return useMemo(() => (raw === undefined ? undefined : parse(raw)), [raw]);
    },
  };
}
