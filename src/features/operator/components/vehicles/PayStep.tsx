"use client";

import Spinner from "@/src/features/operator/components/ui/Spinner";
import Image from "next/image";
import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { subscriptionsApi } from "@/src/features/operator/api";
import {
  fetchSubscriptionPayment,
  operatorQueryKeys,
  useOperatorMutation,
} from "@/src/features/operator/queries";
import type { OperatorSubscription } from "@/src/features/operator/types";
import ErrorCard from "@/src/features/operator/components/ui/ErrorCard";
import { upiTransactionIdSchema } from "@/src/features/booking/schema";
import { upiAppLinks } from "@/src/features/booking/upi-apps";
import { APP_LOGO } from "@/src/features/booking/components/UpiPaymentPanel";
import { formatInr } from "@/src/lib/utils/format";

export default function PayStep({
  subscription,
  onSubmitted,
  onChangePlan,
}: {
  subscription: OperatorSubscription;
  onSubmitted: (subscription: OperatorSubscription) => void;
  onChangePlan: () => void;
}) {
  const payment = useQuery({
    queryKey: operatorQueryKeys.subscriptionPayment(subscription.id),
    queryFn: ({ signal }) => fetchSubscriptionPayment(subscription.id, signal),
    retry: false,
    staleTime: Infinity,
  });
  const [utr, setUtr] = useState("");
  const [inputError, setInputError] = useState("");
  const [copied, setCopied] = useState(false);
  const submit = useOperatorMutation((token, reference: string) =>
    subscriptionsApi.submitPayment(token, subscription.id, reference),
  );

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = upiTransactionIdSchema.safeParse(utr);
    setInputError(parsed.success ? "" : parsed.error.issues[0].message);
    if (parsed.success)
      submit.mutate(parsed.data, { onSuccess: (result) => onSubmitted(result.subscription) });
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access can be refused; the UPI ID is still on screen.
    }
  };

  const error = inputError || submit.error?.message;
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="flex flex-col gap-3 rounded-xl border border-line p-4">
        <h3 className="font-semibold text-ink">1. Scan &amp; pay</h3>
        {payment.isPending && (
          <div className="mx-auto size-44 animate-pulse rounded-2xl bg-field" />
        )}
        {payment.error && <ErrorCard message={payment.error.message} />}
        {payment.data && (
          <>
            <div className="mx-auto rounded-2xl border border-line bg-white p-2">
              <Image
                src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(payment.data.qr_svg)}`}
                alt={`UPI QR code to pay ${payment.data.amount} rupees to ${payment.data.payee_name}`}
                width={176}
                height={176}
                unoptimized
              />
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3 py-2">
              <p className="min-w-0 truncate text-xs text-muted">
                {payment.data.plan_name} · {payment.data.plate_no}
              </p>
              <p className="shrink-0 text-xl font-bold text-brand">
                {formatInr(Number(payment.data.amount))}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 text-center">
              <p className="break-all text-xs text-muted">
                {payment.data.payee_name} · {payment.data.upi_id}
              </p>
              <button
                type="button"
                onClick={() => payment.data && copy(payment.data.upi_id)}
                className="rounded-full bg-field px-3 py-1 text-[11px] font-semibold text-brand hover:bg-line"
              >
                {copied ? "Copied" : "Copy UPI ID"}
              </button>
            </div>
            <nav aria-label="Pay with a UPI app" className="grid grid-cols-4 gap-2">
              {upiAppLinks(payment.data.upi_uri).map((app) => (
                <a
                  key={app.id}
                  href={app.href}
                  className="flex flex-col items-center gap-1 rounded-xl px-1 py-1.5 hover:bg-field"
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
                  <span className="text-center text-[11px] font-medium text-ink">{app.label}</span>
                </a>
              ))}
            </nav>
            <p className="text-center text-[11px] leading-4 text-muted">
              On your phone, tap an app to open it with the amount filled in. On a computer, scan
              the QR code.
            </p>
          </>
        )}
      </div>

      <form
        onSubmit={send}
        noValidate
        className="flex flex-col gap-2.5 rounded-xl border-2 border-brand/40 p-4"
      >
        <h3 className="font-semibold text-ink">2. Submit payment details</h3>
        <p className="rounded-xl bg-brand-soft/60 px-3 py-2.5 text-xs leading-[17px] text-brand-dark">
          Paid in your UPI app? Copy the <strong>UPI transaction ID / UTR</strong> from the payment
          details and enter it below. We will confirm your subscription once we verify it.
        </p>
        <label
          htmlFor="subscription-utr"
          className="text-[11px] font-semibold uppercase tracking-wide text-muted"
        >
          UPI transaction ID / UTR
        </label>
        <input
          id="subscription-utr"
          value={utr}
          onChange={(event) => setUtr(event.target.value)}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="Paste the UPI transaction ID / UTR here"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "subscription-utr-error" : undefined}
          className="min-h-12 rounded-2xl border-2 border-brand/50 bg-brand-soft/40 px-4 text-sm font-semibold text-ink outline-none placeholder:font-normal placeholder:text-muted/70 focus-visible:border-brand focus-visible:bg-white"
        />
        {error && (
          <p id="subscription-utr-error" role="alert" className="text-xs font-medium text-red-600">
            {error}
          </p>
        )}
        <button
          disabled={submit.isPending || !payment.data}
          className="inline-flex items-center justify-center gap-2 min-h-12 rounded-2xl bg-brand px-5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {submit.isPending && <Spinner />}
          {submit.isPending ? "Submitting details…" : "Submit payment details"}
        </button>
        <button
          type="button"
          onClick={onChangePlan}
          className="text-xs font-semibold text-muted underline"
        >
          Choose a different plan
        </button>
      </form>
    </div>
  );
}
