"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "@tanstack/react-query";
import NoticeState from "@/src/components/ui/NoticeState";
import { saveBooking, bookingsStore, type SavedBooking } from "@/src/features/bookings/store";
import {
  BookingReferenceCard,
  BookingTripCard,
  paymentStatusLabel,
} from "@/src/features/bookings/components/SavedBookingDetails";
import { formatInr } from "@/src/lib/utils/format";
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
        className="flex flex-col gap-3 rounded-2xl border-2 border-brand/40 bg-white p-[19px] shadow-card ring-4 ring-brand/5"
      >
        <div className="flex items-center gap-2">
          <span
            aria-hidden
            className="grid size-6 shrink-0 place-items-center rounded-full bg-brand text-[12px] font-bold text-white"
          >
            2
          </span>
          <h2 className={SECTION}>Confirm your payment</h2>
        </div>
        <div className="flex items-start gap-2.5 rounded-xl border border-brand/30 bg-brand-soft/60 px-3 py-2.5">
          <p className="text-[12px] leading-[17px] text-brand-dark">
            Paid in your UPI app? Open the payment details there, copy the{" "}
            <strong>UPI transaction ID / UTR</strong>, and enter it below to confirm
            your booking.
          </p>
        </div>
        <label htmlFor="upi-transaction-id" className={SMALL}>
          UPI transaction ID / UTR (payment reference)
        </label>
        <input
          id="upi-transaction-id"
          value={transactionId}
          onChange={(event) => setTransactionId(event.target.value)}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="Paste the UPI transaction ID / UTR here"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "upi-reference-error" : undefined}
          className="min-h-12 rounded-2xl border-2 border-brand/50 bg-brand-soft/40 px-4 text-[14px] font-semibold text-ink outline-none placeholder:font-normal placeholder:text-muted/70 focus-visible:border-brand focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-brand/15"
        />
        <p className="text-[11px] leading-[14px] text-muted">
          Find it under the payment details or receipt in your UPI app (for example,
          Google Pay, PhonePe or Paytm).
        </p>
        {error && (
          <p
            id="upi-reference-error"
            role="alert"
            className="text-[12px] font-medium leading-[17px] text-red-600"
          >
            {error}
          </p>
        )}
        <button type="submit" disabled={payment.isPending} className={PRIMARY}>
          {payment.isPending ? "Submitting details…" : "Submit payment details"}
        </button>
      </form>
    </Shell>
  );
}

function Confirmed({ booking }: { booking: SavedBooking }) {
  return (
    <Shell subtitle="Shared Cab • Booking confirmed">
      <BookingReferenceCard reference={booking.reference} />

      <section className={CARD}>
        <div className="flex flex-col gap-2">
          <span className="w-fit rounded-full bg-amber-100 px-3 py-1 text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-amber-700">
            {paymentStatusLabel(booking.paymentStatus)}
          </span>
          <p className={MUTED}>
            Your payment of {formatInr(booking.totalAmount)} was submitted to the operator for
            verification.
          </p>
        </div>
      </section>

      <BookingTripCard booking={booking} />

      <Link
        href="/"
        className="flex min-h-[52px] w-full items-center justify-center rounded-3xl bg-brand px-5 py-3.5 text-[14px] font-semibold leading-5 tracking-[0.1px] text-white shadow-cta"
      >
        Book Another Journey
      </Link>
    </Shell>
  );
}
