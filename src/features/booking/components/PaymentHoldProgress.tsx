"use client";

import Link from "next/link";
import { formatClock, useSecondsLeft } from "../useHoldCountdown";

export default function PaymentHoldProgress({
  expiresAt,
  holdMinutes,
}: {
  expiresAt: string;
  holdMinutes: number;
}) {
  const holdSeconds = holdMinutes * 60;
  const secondsLeft = useSecondsLeft(expiresAt);
  const expired = secondsLeft === 0;
  const boundedSeconds = Math.min(secondsLeft, holdSeconds);
  const progress = Math.max(0, Math.min(100, (boundedSeconds / holdSeconds) * 100));
  const timeLeft = formatClock(secondsLeft);
  const barColor = expired
    ? "bg-red-500"
    : secondsLeft <= 60
      ? "bg-amber-500"
      : "bg-brand";

  return (
    <div className="flex flex-col gap-2">
      <p
        className={`text-[12px] font-medium leading-[17px] ${
          expired ? "text-red-600" : "text-muted"
        }`}
      >
        {expired
          ? "Your seat hold has expired, so please start a new booking."
          : `Your seats are held for ${timeLeft} — complete payment before the hold expires.`}
      </p>
      <div
        role="progressbar"
        aria-label="Time left to pay"
        aria-valuemin={0}
        aria-valuemax={holdSeconds}
        aria-valuenow={boundedSeconds}
        aria-valuetext={expired ? "Expired" : `${timeLeft} left`}
        className="h-1.5 w-full overflow-hidden rounded-full bg-field"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${barColor}`}
          style={{ width: `${progress}%` }}
        />
      </div>
      {expired && (
        <Link
          href="/"
          className="flex min-h-11 w-full items-center justify-center rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-cta transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        >
          Start a new booking
        </Link>
      )}
    </div>
  );
}
