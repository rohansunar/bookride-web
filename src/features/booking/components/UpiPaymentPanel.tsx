"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { UpiPayment } from "../schema";
import { upiAppLinks, type UpiAppId } from "../upi-apps";

const CARD = "flex flex-col gap-4 rounded-2xl border border-line bg-white p-[19px] shadow-card";
const SECTION = "text-[16px] font-semibold leading-[22px] text-ink";
const SMALL = "text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-muted";

const APP_TILE: Record<UpiAppId, string> = {
  gpay: "bg-white text-[#1a73e8] ring-1 ring-line",
  phonepe: "bg-[#5f259f] text-white",
  paytm: "bg-[#00b9f1] text-white",
  other: "bg-brand-soft text-brand",
};

const APP_MARK: Record<UpiAppId, string> = {
  gpay: "G",
  phonepe: "pe",
  paytm: "P",
  other: "₹",
};

function useSecondsLeft(expiresAt: string) {
  const end = new Date(expiresAt).getTime();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return Math.max(0, Math.ceil((end - now) / 1000));
}

function formatClock(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

/** QR code and UPI app shortcuts for a held booking. Everything comes from the backend. */
export default function UpiPaymentPanel({ payment }: { payment: UpiPayment }) {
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
      <div className="flex items-center justify-between gap-3">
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
        <span
          className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold leading-[14px] ${
            expired ? "bg-red-50 text-red-600" : "bg-brand-soft text-brand"
          }`}
        >
          {expired ? "Hold expired" : `Seats held ${formatClock(secondsLeft)}`}
        </span>
      </div>

      <div className="mx-auto rounded-2xl border border-line bg-white p-3">
        <Image
          src={qrSrc}
          alt={`UPI QR code to pay ${payment.amount} rupees to ${payment.payee_name}`}
          width={208}
          height={208}
          unoptimized
          className={expired ? "opacity-40" : undefined}
        />
      </div>

      <div className="flex flex-col items-center gap-1 text-center">
        <p className="text-[15px] font-semibold text-ink">{payment.payee_name}</p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <p className="break-all text-[13px] text-muted">{payment.upi_id}</p>
          <button
            type="button"
            onClick={copyUpiId}
            className="rounded-full bg-field px-3 py-1 text-[12px] font-semibold text-brand transition-colors hover:bg-line"
          >
            {copied ? "Copied" : "Copy UPI ID"}
          </button>
        </div>
      </div>

      <div className="border-t border-line/70" />

      <div className="flex flex-col gap-3">
        <p className={SMALL}>Pay with a UPI app</p>
        <nav aria-label="Pay with a UPI app" className="grid grid-cols-4 gap-2">
          {upiAppLinks(payment.upi_uri).map((app) => (
            <a
              key={app.id}
              href={app.href}
              className="flex flex-col items-center gap-1.5 rounded-2xl px-1 py-2.5 transition-colors hover:bg-field focus-visible:outline-2 focus-visible:outline-brand"
            >
              <span
                aria-hidden
                className={`grid size-12 place-items-center rounded-2xl text-[16px] font-bold shadow-card ${APP_TILE[app.id]}`}
              >
                {APP_MARK[app.id]}
              </span>
              <span className="text-center text-[12px] font-medium leading-4 text-ink">
                {app.label}
              </span>
            </a>
          ))}
        </nav>
        <p className="text-center text-[12px] leading-[17px] text-muted">
          On your phone, tap an app to open it with the amount filled in. On a computer, scan the QR
          code instead.
        </p>
      </div>
    </section>
  );
}
