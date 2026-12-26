"use client";

import { useSyncExternalStore } from "react";
import Icon from "@/src/features/operator/components/ui/Icon";
import { getToasts, subscribeToToasts } from "@/src/features/operator/components/ui/toast";

export default function Toaster() {
  const toasts = useSyncExternalStore(subscribeToToasts, getToasts, getToasts);
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex flex-col items-center gap-2 sm:left-auto sm:items-end"
    >
      {toasts.map((toast) => (
        <p
          key={toast.id}
          className="flex items-center gap-2 rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white shadow-card motion-safe:animate-rise"
        >
          <span className="grid size-5 place-items-center rounded-full bg-brand motion-safe:animate-pop">
            <Icon name="check" className="size-3" />
          </span>
          {toast.message}
        </p>
      ))}
    </div>
  );
}
