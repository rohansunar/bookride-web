"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import NoticeState from "@/src/components/ui/NoticeState";
import { saveBooking, bookingsStore, type SavedBooking } from "@/src/features/bookings/store";
import { formatInr, formatTravelDate, formatTripTime } from "@/src/lib/utils/format";
import { submitBookingPayment } from "../api";
import { draftStore } from "../draft-store";
import { upiTransactionIdSchema, type BookingDraft } from "../schema";

type HeldDraft = BookingDraft & { booking: NonNullable<BookingDraft["booking"]> };

const TITLE = "text-[18px] font-semibold leading-6 text-ink";
const SECTION = "text-[16px] font-semibold leading-[22px] text-ink";
const BODY = "text-[14px] font-normal leading-5 text-ink";
const SMALL = "text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-muted";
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

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-[19px] shadow-card">
      {children}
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
        status: result.booking_status,
        paymentStatus: result.payment_status,
      }),
    onError: (error) => {
      // An expired hold can only be booked afresh.
      if (/expired/i.test(error.message)) draftStore.set({ ...draft, booking: null });
    },
  });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = upiTransactionIdSchema.safeParse(transactionId);
    setInputError(parsed.success ? "" : parsed.error.issues[0].message);
    if (parsed.success) payment.mutate(parsed.data);
  };
  const error = inputError || payment.error?.message;

  return (
    <Shell subtitle="Shared Cab • Payment pending">
      <Card>
        <p className="text-[20px] font-bold leading-[26px] tracking-[-0.1px] text-brand">
          {formatInr(draft.booking.totalAmount)} total payable
        </p>
        <p className={BODY}>
          Pay the operator, {draft.trip.operatorName}, by UPI, then enter the
          transaction ID below. Your seats are held for 10 minutes.
        </p>
      </Card>
      <form
        method="post"
        noValidate
        onSubmit={submit}
        className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-[19px] shadow-card"
      >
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

function Confirmed({ booking }: { booking: SavedBooking }) {
  const { trip } = booking;
  return (
    <Shell subtitle="Shared Cab • Booking confirmed">
      <Card>
        <span className="w-fit rounded-full bg-amber-100 px-3 py-1 text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-amber-700">
          Payment awaiting operator verification
        </span>
        <p className="text-[20px] font-bold leading-[26px] tracking-[-0.1px] text-brand">
          {formatInr(booking.totalAmount)} submitted
        </p>
        <p className={SMALL}>Booking reference</p>
        <p className="break-all text-[14px] font-semibold text-ink">{booking.id}</p>
      </Card>
      <Card>
        <h2 className={SECTION}>
          {trip.from} → {trip.to}
        </h2>
        <p className={SMALL}>
          {formatTravelDate(trip.travelDate)} • {formatTripTime(trip.departsAt)}–
          {formatTripTime(trip.arrivesAt)}
        </p>
        <p className={BODY}>Seats {booking.seatCodes.join(", ")}</p>
        <p className={BODY}>
          {trip.vehicleName} • {trip.plateNo} • {trip.operatorName}
        </p>
        <p className={BODY}>Pickup: {booking.pickup}</p>
        <p className={BODY}>Drop-off: {booking.dropoff}</p>
      </Card>
      <Link href={`/bookings/track?${new URLSearchParams({ booking: booking.id })}`} className={PRIMARY}>
        Open Boarding Pass
      </Link>
      <Link
        href="/bookings"
        className="flex min-h-[52px] w-full items-center justify-center rounded-3xl bg-field px-5 py-3.5 text-[14px] font-semibold leading-5 tracking-[0.1px] text-ink"
      >
        View My Bookings
      </Link>
    </Shell>
  );
}
