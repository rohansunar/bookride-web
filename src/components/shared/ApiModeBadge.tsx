"use client";

import { API_MODE } from "@/src/lib/api/config";

export default function ApiModeBadge() {
  if (process.env.NODE_ENV !== "development") return null;

  const live = API_MODE === "live";
  return (
    <div
      role="status"
      className={`fixed bottom-20 right-3 z-[60] rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest shadow-chip ${
        live ? "bg-brand text-white" : "bg-[#fef3c7] text-[#92400e]"
      }`}
    >
      {live ? "Live API" : "Fixture data"}
    </div>
  );
}
