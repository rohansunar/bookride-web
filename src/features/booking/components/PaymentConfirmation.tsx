"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "@tanstack/react-query";
import NoticeState from "@/src/components/ui/NoticeState";
import { saveBooking, bookingsStore, type SavedBooking } from "@/src/features/bookings/store";
import { formatInr, formatTravelDate, formatTripTime } from "@/src/lib/utils/format";
import { submitBookingPayment } from "../api";
import { draftStore } from "../draft-store";
import { bookingPaymentQuery } from "../queries";
import { upiTransactionIdSchema, type BookingDraft } from "../schema";
import UpiPaymentPanel from "./UpiPaymentPanel";

type HeldDraft = BookingDraft & { booking: NonNullable<BookingDraft["booking"]> };

const TITLE = "text-[18px] font-semibold leading-6 text-ink";
const SECTION = "text-[16px] font-semibold leading-[22px] text-ink";
const CARD = "flex flex-col gap-4 rounded-2xl border border-line bg-white p-[19px] shadow-card";
const SMALL = "text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-muted";
const MUTED = "text-[12px] font-normal leading-[17px] text-muted";
const PRIMARY =
  "flex min-h-[52px] w-full items-center justify-center rounded-3xl bg-brand px-5 py-3.5 text-[14px] font-semibold leading-5 tracking-[0.1px] text-white disabled:cursor-wait disabled:opacity-60";

export default function PaymentConfirmation() {
  const draft = draftStore.useValue();
  const saved = bookingsStore.useValue();

  if (draft === undefined || saved === undefined) return null;
  if (!draft) {
    return (
      <NoticeState
        message="There is no booking to pay for. Please start from seat selection."
        actionHref="/"
        actionLabel="Back to Home"
      />
    );
  }
  if (!draft.booking) {
    return (
      <NoticeState
        message="Your seats are not held right now. Review your trip to hold them again."
        actionHref="/book/summary"
        actionLabel="Back to summary"
      />
    );
  }

  const paid = saved?.find((item) => item.id === draft.booking?.id);
  return paid ? (
    <Confirmed booking={paid} />
  ) : (
    <PaymentForm draft={{ ...draft, booking: draft.booking }} />
  );
}

function Shell({ subtitle, children }: { subtitle: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <header className="border-b border-line/60 bg-white px-4 pb-3 pt-3.5">
        <div className="mx-auto flex w-full max-w-[448px] flex-col">
          <h1 className={TITLE}>Booking Confirmation</h1>
          <p className="mt-0.5 text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-brand">
            {subtitle}
          </p>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-[448px] flex-1 flex-col gap-4 px-4 pb-6 pt-4">
        {children}
      </main>
    </div>
  );
}

function PaymentForm({ draft }: { draft: HeldDraft }) {
  const [transactionId, setTransactionId] = useState("");
  const [inputError, setInputError] = useState("");
  const payment = useMutation({
    mutationFn: (upiTransactionId: string) =>
      submitBookingPayment({
        booking_id: draft.booking.id,
        upi_transaction_id: upiTransactionId,
      }),
    onSuccess: (result) =>
      saveBooking({
        id: draft.booking.id,
        trip: draft.trip,
        seatCodes: draft.seats.map((seat) => seat.code),
        totalAmount: draft.booking.totalAmount,
        pickup: draft.pickupPoint.name,
        dropoff: draft.dropoffPoint.name,
        reference: result.booking_number ?? undefined,
        status: result.booking_status,
        paymentStatus: result.payment_status,
      }),
    onError: (error) => {
      // An expired hold can only be booked afresh.
      if (/expired/i.test(error.message)) draftStore.set({ ...draft, booking: null });
    },
  });

  const upi = useQuery(bookingPaymentQuery(draft.booking.id));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = upiTransactionIdSchema.safeParse(transactionId);
    setInputError(parsed.success ? "" : parsed.error.issues[0].message);
    if (parsed.success) payment.mutate(parsed.data);
  };
  const error = inputError || payment.error?.message;

  return (
    <Shell subtitle="Shared Cab • Payment pending">
      <section className="flex flex-col gap-1 rounded-2xl bg-brand px-5 py-4 text-white shadow-cta">
        <p className="text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-white/80">
          Total payable
        </p>
        <p className="text-[28px] font-bold leading-9 tracking-[-0.2px]">
          {formatInr(draft.booking.totalAmount)}
        </p>
        <p className="text-[13px] leading-5 text-white/85">
          {draft.seats.length} {draft.seats.length === 1 ? "seat" : "seats"} • Paid to{" "}
          {draft.trip.operatorName}
        </p>
      </section>

      {upi.isPending && (
        <div aria-busy="true" aria-label="Preparing payment" className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-[19px] shadow-card animate-pulse">
          <div className="mx-auto size-52 rounded-2xl bg-field" />
          <div className="h-4 w-40 self-center rounded-md bg-field" />
        </div>
      )}

      {upi.isError && (
        <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-[19px] text-center shadow-card">
          <p role="alert" className="text-[14px] font-medium leading-5 text-red-600">
            {upi.error.message}
          </p>
          <Link href="/" className="text-[13px] font-semibold text-brand">
            Start a new booking
          </Link>
        </div>
      )}

      {upi.data && <UpiPaymentPanel payment={upi.data} />}

      <form
        method="post"
        noValidate
        onSubmit={submit}
        className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-[19px] shadow-card"
      >
        <div className="flex flex-col gap-1">
          <h2 className={SECTION}>Confirm your payment</h2>
          <p className={MUTED}>
            After paying in your UPI app, enter the transaction ID shown in the app&apos;s payment
            details.
          </p>
        </div>
        <label htmlFor="upi-transaction-id" className={SMALL}>
          UPI transaction ID
        </label>
        <input
          id="upi-transaction-id"
          value={transactionId}
          onChange={(event) => setTransactionId(event.target.value)}
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          className="min-h-12 rounded-3xl border border-line/80 bg-field/70 px-4 text-[14px] text-ink outline-none focus-visible:outline-2 focus-visible:outline-brand"
        />
        {error && (
          <p role="alert" className="text-[12px] font-medium leading-[17px] text-red-600">
            {error}
          </p>
        )}
        <button type="submit" disabled={payment.isPending} className={PRIMARY}>
          {payment.isPending ? "Submitting…" : "Submit payment"}
        </button>
      </form>
    </Shell>
  );
}

function Detail({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={`flex min-w-0 flex-col gap-0.5 ${wide ? "col-span-2" : ""}`}>
      <dt className={SMALL}>{label}</dt>
      <dd className="break-words text-[14px] font-semibold leading-5 text-ink">{value}</dd>
    </div>
  );
}

function Confirmed({ booking }: { booking: SavedBooking }) {
  const { trip } = booking;
  const [copied, setCopied] = useState(false);

  const copyReference = async () => {
    if (!booking.reference) return;
    try {
      await navigator.clipboard.writeText(booking.reference);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access can be refused; the reference is still shown on screen.
    }
  };

  return (
    <Shell subtitle="Shared Cab • Booking confirmed">
      <section className="flex flex-col items-center gap-3 rounded-2xl bg-brand px-5 py-6 text-center text-white shadow-cta">
        <span aria-hidden className="grid size-12 place-items-center rounded-full bg-white/20">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <div className="flex flex-col gap-1">
          <p className="text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-white/80">
            Booking reference
          </p>
          <p className="font-mono text-[26px] font-bold leading-8 tracking-[0.18em]">
            {booking.reference ?? "Not available"}
          </p>
        </div>
        {booking.reference && (
          <button
            type="button"
            onClick={copyReference}
            className="rounded-full bg-white/15 px-4 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-white/25"
          >
            {copied ? "Copied" : "Copy reference"}
          </button>
        )}
        <p className="text-[12px] leading-[17px] text-white/85">
          Keep this reference for your records.
        </p>
      </section>

      <section className={CARD}>
        <div className="flex flex-col gap-2">
          <span className="w-fit rounded-full bg-amber-100 px-3 py-1 text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-amber-700">
            Payment awaiting operator verification
          </span>
          <p className={MUTED}>
            Your payment of {formatInr(booking.totalAmount)} was submitted to the operator for
            verification.
          </p>
        </div>
      </section>

      <section className={CARD}>
        <h2 className={SECTION}>
          {trip.from} → {trip.to}
        </h2>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
          <Detail label="Travel date" value={formatTravelDate(trip.travelDate)} />
          <Detail
            label="Time"
            value={`${formatTripTime(trip.departsAt)} – ${formatTripTime(trip.arrivesAt)}`}
          />
          <Detail label="Seats" value={booking.seatCodes.join(", ")} />
          <Detail label="Amount paid" value={formatInr(booking.totalAmount)} />
          <Detail label="Pickup" value={booking.pickup} wide />
          <Detail label="Drop-off" value={booking.dropoff} wide />
          <Detail
            label="Operator & vehicle"
            value={`${trip.operatorName} • ${trip.vehicleName} • ${trip.plateNo}`}
            wide
          />
        </dl>
      </section>

      <Link href="/bookings" className={PRIMARY}>
        View My Bookings
      </Link>
      <Link
        href="/"
        className="flex min-h-[52px] w-full items-center justify-center rounded-3xl bg-field px-5 py-3.5 text-[14px] font-semibold leading-5 tracking-[0.1px] text-ink"
      >
        Back to Home
      </Link>
    </Shell>
  );
}
