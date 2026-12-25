"use client";

import { useRef, type MouseEvent } from "react";
import { CANCELLATION_POLICY } from "@/src/config/cancellation-policy";

/** Opens the cancellation policy in a native dialog (focus trap, Escape to close). */
export default function CancellationPolicyDialog({ vehicleLabel }: { vehicleLabel: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const close = () => dialogRef.current?.close();

  // A click on the backdrop lands on the dialog element itself, outside its panel.
  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) close();
  };

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="rounded-md text-left text-[12px] font-semibold text-brand underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
      >
        Cancellation policy
      </button>

      <dialog
        ref={dialogRef}
        onClick={handleBackdropClick}
        aria-labelledby="cancellation-policy-title"
        className="m-0 mt-auto w-full max-w-md rounded-t-3xl bg-white p-0 text-ink shadow-card backdrop:bg-slate-900/40 sm:m-auto sm:rounded-3xl"
      >
        <div className="flex flex-col gap-4 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 id="cancellation-policy-title" className="text-[18px] font-bold leading-6">
                {CANCELLATION_POLICY?.title ?? "Cancellation policy"}
              </h2>
              <p className="mt-0.5 truncate text-[12px] leading-[17px] text-muted">
                {vehicleLabel}
              </p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close cancellation policy"
              className="grid size-9 shrink-0 place-items-center rounded-full bg-field text-ink hover:bg-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            >
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          {CANCELLATION_POLICY ? (
            <ul className="flex flex-col gap-3">
              {CANCELLATION_POLICY.points.map((point) => (
                <li key={point} className="flex gap-3 text-[14px] leading-5 text-muted">
                  <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[14px] leading-5 text-muted">
              Cancellation details for this ride are not available yet.
            </p>
          )}

          <button
            type="button"
            onClick={close}
            className="flex min-h-12 w-full items-center justify-center rounded-3xl bg-brand px-5 text-[14px] font-semibold text-white shadow-cta hover:bg-brand-dark"
          >
            Got it
          </button>
        </div>
      </dialog>
    </>
  );
}
