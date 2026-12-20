"use client";

import { useState, type ComponentType, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import BackButton from "@/src/components/ui/BackButton";
import NoticeState from "@/src/components/ui/NoticeState";
import {
  formatInr,
  formatTravelDate,
  formatTripTime,
} from "@/src/lib/utils/format";
import { draftStore } from "../draft-store";
import { ArrowRightIcon, MailIcon, PhoneIcon, UserIcon } from "./BookingIcons";
import {
  customerSchema,
  seatTotal,
  type BookingDraft,
  type Customer,
} from "../schema";

const CARD = "rounded-2xl border border-line/80 bg-white shadow-card";

const SECTION_TITLE = "text-[15px] font-semibold leading-5 text-ink";

const FIELD_LABEL =
  "text-[11px] font-semibold uppercase leading-[14px] tracking-[0.55px] text-muted";

const INPUT =
  "h-12 w-full rounded-xl border border-line bg-white pl-11 pr-4 text-[14px] text-ink outline-none placeholder:text-muted focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/20 aria-[invalid=true]:border-red-600";

type IconComponent = ComponentType<{ className?: string }>;

type Fields = Record<keyof Customer, string>;

const EMPTY: Fields = { name: "", phone: "", email: "" };

export default function BookingDetails() {
  const draft = draftStore.useValue();
  if (draft === undefined) return null;
  if (!draft) {
    return (
      <NoticeState
        message="Please complete seat and stop selection first."
        actionHref="/"
        actionLabel="Back to Home"
      />
    );
  }
  // The backend already holds the seats under the earlier details.
  if (draft.booking) {
    return (
      <NoticeState
        message="Your seats are already held under these details."
        actionHref="/book/payment-confirmation"
        actionLabel="Continue to payment"
      />
    );
  }
  return <DetailsForm draft={draft} />;
}

function DetailsForm({ draft }: { draft: BookingDraft }) {
  const router = useRouter();
  const [values, setValues] = useState<Fields>(draft.customer ?? EMPTY);
  const [errors, setErrors] = useState<Partial<Fields>>({});
  const setter = (key: keyof Fields) => (value: string) =>
    setValues((current) => ({ ...current, [key]: value }));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = customerSchema.safeParse(values);
    if (!parsed.success) {
      const next: Partial<Fields> = {};
      for (const issue of parsed.error.issues) {
        next[issue.path[0] as keyof Fields] ??= issue.message;
      }
      setErrors(next);
      return;
    }
    draftStore.set({ ...draft, customer: parsed.data });
    router.push("/book/summary");
  };

  const seatHref = `/book/seat?${new URLSearchParams({ trip_id: draft.trip.tripId })}`;
  const seatCodes = draft.seats.map((seat) => seat.code);
  const total = seatTotal(draft);

  const fields: {
    key: keyof Fields;
    label: string;
    placeholder: string;
    Icon: IconComponent;
    inputMode: "text" | "tel" | "email";
    autoComplete: string;
  }[] = [
    {
      key: "name",
      label: "Full name",
      placeholder: "Enter your full name",
      Icon: UserIcon,
      inputMode: "text",
      autoComplete: "name",
    },
    {
      key: "phone",
      label: "Phone number",
      placeholder: "e.g. +91 98450 12345",
      Icon: PhoneIcon,
      inputMode: "tel",
      autoComplete: "tel",
    },
    {
      key: "email",
      label: "Email",
      placeholder: "e.g. name@example.com",
      Icon: MailIcon,
      inputMode: "email",
      autoComplete: "email",
    },
  ];

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <header className="sticky top-0 z-10 border-b border-line/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-md items-center gap-3 px-4 py-3.5">
          <BackButton href={seatHref} label="Back to seat selection" />
          <div className="min-w-0 flex-1">
            <h1 className="text-[17px] font-semibold leading-6 text-ink">
              Add your details
            </h1>
            <p className="truncate text-[12px] leading-[17px] text-muted">
              {draft.trip.vehicleName || draft.trip.plateNo}
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-4 pb-6 pt-4">
        <section aria-label="Trip summary" className={`${CARD} p-4`}>
          <p className={FIELD_LABEL}>Your trip</p>
          <div className="mt-2 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold leading-5 text-ink">
                {draft.trip.from} → {draft.trip.to}
              </p>
              <p className="mt-1 text-[12px] leading-[17px] text-muted">
                {formatTravelDate(draft.trip.travelDate)} •{" "}
                {formatTripTime(draft.trip.departsAt)}
              </p>
            </div>
            <span className="shrink-0 rounded-md bg-field px-2 py-1 text-[11px] font-semibold tracking-[0.3px] text-muted">
              {draft.trip.plateNo}
            </span>
          </div>

          <p className={`${FIELD_LABEL} mt-4`}>
            Selected {seatCodes.length === 1 ? "seat" : "seats"} • {seatCodes.length}
          </p>
          <ul aria-label="Booked seats" className="mt-2 flex flex-wrap gap-1.5">
            {seatCodes.map((code) => (
              <li
                key={code}
                className="rounded-lg border border-brand/30 bg-brand-soft px-2 py-1 text-[11px] font-semibold leading-3 text-ink"
              >
                {code}
              </li>
            ))}
          </ul>
        </section>

        <form
          id="details-form"
          noValidate
          onSubmit={handleSubmit}
          aria-label="Passenger details"
          className={`${CARD} flex flex-col gap-4 p-4`}
        >
          <h2 className={SECTION_TITLE}>Passenger details</h2>

          {fields.map((f) => {
            const errorId = `${f.key}-error`;
            return (
              <div key={f.key} className="flex flex-col gap-1.5">
                <label htmlFor={`field-${f.key}`} className={FIELD_LABEL}>
                  {f.label}
                </label>
                <div className="relative">
                  <input
                    id={`field-${f.key}`}
                    type="text"
                    inputMode={f.inputMode}
                    autoComplete={f.autoComplete}
                    value={values[f.key]}
                    onChange={(e) => setter(f.key)(e.target.value)}
                    placeholder={f.placeholder}
                    aria-invalid={Boolean(errors[f.key])}
                    aria-describedby={errors[f.key] ? errorId : undefined}
                    className={INPUT}
                  />
                  <span className="pointer-events-none absolute left-3.5 top-1/2 flex size-[18px] -translate-y-1/2 items-center justify-center text-brand">
                    <f.Icon className="size-[18px]" />
                  </span>
                </div>
                {errors[f.key] && (
                  <p id={errorId} className="text-[12px] font-medium leading-[17px] text-red-600">
                    {errors[f.key]}
                  </p>
                )}
              </div>
            );
          })}
        </form>

        <p className="text-center text-[12px] leading-[17px] text-muted">
          Your details are sent to the operator when you confirm the booking.
        </p>
      </main>

      <footer className="sticky bottom-0 border-t border-line/80 bg-white/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
        <div className="mx-auto flex w-full max-w-md items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className={FIELD_LABEL}>
              Total • {seatCodes.length} {seatCodes.length === 1 ? "seat" : "seats"}
            </p>
            <p className="truncate text-[18px] font-bold leading-6 text-ink">
              {formatInr(total)}
            </p>
          </div>
          <button
            type="submit"
            form="details-form"
            className="flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-brand px-6 text-[14px] font-semibold text-white shadow-cta transition-colors hover:bg-brand-dark"
          >
            Continue
            <ArrowRightIcon className="size-4 shrink-0" />
          </button>
        </div>
      </footer>
    </div>
  );
}
