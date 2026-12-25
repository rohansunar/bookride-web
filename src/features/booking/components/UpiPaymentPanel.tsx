"use client";

import { useState } from "react";
import Image from "next/image";
import type { UpiPayment } from "../schema";
import { formatInr } from "@/src/lib/utils/format";
import { useSecondsLeft } from "../useHoldCountdown";
import { upiAppLinks, type UpiAppId } from "../upi-apps";
import PaymentHoldProgress from "./PaymentHoldProgress";

const CARD = "flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-card";
const SECTION = "text-[16px] font-semibold leading-[22px] text-ink";
const SMALL = "text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-muted";

// Brand logos from public/images. Each is drawn at a fixed height inside a white tile.
export const APP_LOGO: Record<UpiAppId, { src: string; width: number; height: number }> = {
  gpay: { src: "/images/gpay.svg", width: 58, height: 40 },
  phonepe: { src: "/images/phonepe-icon.svg", width: 512, height: 512 },
  paytm: { src: "/images/paytm-icon.svg", width: 123, height: 39 },
  bhim: { src: "/images/bhim-upi-icon.svg", width: 123, height: 60 },
};

/** QR code and UPI app shortcuts for a held booking. Everything comes from the backend. */
export default function UpiPaymentPanel({
  payment,
  seatCount,
  operatorName,
}: {
  payment: UpiPayment;
  seatCount: number;
  operatorName: string;
}) {
  const secondsLeft = useSecondsLeft(payment.expires_at);
  const [copied, setCopied] = useState(false);
  const expired = secondsLeft === 0;
  const qrSrc = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(payment.qr_svg)}`;

  const copyUpiId = async () => {
    try {
      await navigator.clipboard.writeText(payment.upi_id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access can be refused; the UPI ID is still shown on screen.
    }
  };

  return (
    <section className={CARD} aria-labelledby="scan-and-pay">
      <div className="flex items-center gap-2">
        <span
          aria-hidden
          className="grid size-6 shrink-0 place-items-center rounded-full bg-brand text-[12px] font-bold text-white"
        >
          1
        </span>
        <h2 id="scan-and-pay" className={SECTION}>
          Scan &amp; pay
        </h2>
      </div>

      <PaymentHoldProgress expiresAt={payment.expires_at} holdMinutes={payment.hold_minutes} />

      <div className="mx-auto rounded-2xl border border-line bg-white p-2">
        <Image
          src={qrSrc}
          alt={`UPI QR code to pay ${payment.amount} rupees to ${payment.payee_name}`}
          width={176}
          height={176}
          unoptimized
          className={expired ? "opacity-40" : undefined}
        />
      </div>

      <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3 py-2">
        <div className="min-w-0">
          <p className={SMALL}>Total payable</p>
          <p className="truncate text-[11px] leading-4 text-muted">
            {seatCount} {seatCount === 1 ? "seat" : "seats"} • Paid to {operatorName}
          </p>
        </div>
        <p className="shrink-0 text-[22px] font-bold leading-7 tracking-[-0.2px] text-brand">
          {formatInr(Number(payment.amount))}
        </p>
      </div>

      <div className="flex flex-col items-center gap-1 text-center">
        <p className="text-[14px] font-semibold text-ink">{payment.payee_name}</p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <p className="break-all text-[12px] text-muted">{payment.upi_id}</p>
          <button
            type="button"
            onClick={copyUpiId}
            className="rounded-full bg-field px-3 py-1 text-[11px] font-semibold text-brand transition-colors hover:bg-line"
          >
            {copied ? "Copied" : "Copy UPI ID"}
          </button>
        </div>
      </div>

      <div className="border-t border-line/70" />

      <div className="flex flex-col gap-2">
        <p className={SMALL}>Pay with a UPI app</p>
        <nav aria-label="Pay with a UPI app" className="grid grid-cols-4 gap-2">
          {upiAppLinks(payment.upi_uri).map((app) => (
            <a
              key={app.id}
              href={app.href}
              className="flex flex-col items-center gap-1 rounded-xl px-1 py-1.5 transition-colors hover:bg-field focus-visible:outline-2 focus-visible:outline-brand"
            >
              <span className="flex h-8 items-center justify-center rounded-lg bg-white px-2 shadow-card ring-1 ring-line">
                <Image
                  src={APP_LOGO[app.id].src}
                  alt=""
                  width={APP_LOGO[app.id].width}
                  height={APP_LOGO[app.id].height}
                  unoptimized
                  className="h-5 w-auto"
                />
              </span>
              <span className="text-center text-[12px] font-medium leading-4 text-ink">
                {app.label}
              </span>
            </a>
          ))}
        </nav>
        <p className="text-center text-[11px] leading-4 text-muted">
          On your phone, tap an app to open it with the amount filled in. On a computer, scan the QR
          code instead.
        </p>
      </div>
    </section>
  );
}
