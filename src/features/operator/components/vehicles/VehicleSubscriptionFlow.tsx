"use client";

import { useState } from "react";
import type { OperatorSubscription, OperatorVehicle } from "@/src/features/operator/types";
import ChoosePlanStep from "@/src/features/operator/components/vehicles/ChoosePlanStep";
import PayStep from "@/src/features/operator/components/vehicles/PayStep";
import SubscriptionDoneStep from "@/src/features/operator/components/vehicles/SubscriptionDoneStep";

type Props = {
  vehicle: Pick<OperatorVehicle, "id" | "plate_no">;
  /** An unpaid subscription to resume at the payment step. */
  resume: OperatorSubscription | null;
  /** Months of the running plan when upgrading, otherwise 0. */
  currentMonths: number;
  onClose: () => void;
};

const STEPS = ["Choose plan", "Pay", "Submit details"] as const;

/**
 * Add vehicle -> choose a plan -> pay by UPI QR -> submit the UTR.
 * Which step shows is decided by the subscription's status, so a reload or a
 * return visit resumes where the operator left off.
 */
export default function VehicleSubscriptionFlow({
  vehicle,
  resume,
  currentMonths,
  onClose,
}: Props) {
  const [subscription, setSubscription] = useState<OperatorSubscription | null>(resume);
  const status = subscription?.status;
  const step = !subscription ? 0 : status === "pending_payment" ? 1 : 2;

  return (
    <section
      aria-labelledby="subscription-title"
      className="mb-6 rounded-2xl border border-line bg-white p-5 shadow-route sm:p-6"
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 id="subscription-title" className="text-lg font-bold text-ink">
            {currentMonths ? "Upgrade plan" : "Subscription"} for {vehicle.plate_no}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {currentMonths
              ? "Choose a longer plan. It starts when your current paid period ends."
              : "A subscription is needed for each vehicle. Choose how long to subscribe."}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close subscription"
          className="rounded-lg px-3 py-1 text-xl text-muted hover:bg-field"
        >
          ×
        </button>
      </div>

      <ol className="mb-5 grid grid-cols-3 gap-2 text-center text-[11px] font-semibold">
        {STEPS.map((label, index) => (
          <li
            key={label}
            aria-current={index === step ? "step" : undefined}
            className={`rounded-lg px-2 py-1.5 ${index === step ? "bg-brand text-white" : index < step ? "bg-brand-soft text-brand" : "bg-field text-muted"}`}
          >
            {index + 1}. {label}
          </li>
        ))}
      </ol>

      {!subscription && (
        <ChoosePlanStep
          vehicleId={vehicle.id}
          currentMonths={currentMonths}
          onChosen={setSubscription}
          onClose={onClose}
        />
      )}
      {subscription && status === "pending_payment" && (
        <PayStep
          subscription={subscription}
          onSubmitted={setSubscription}
          onChangePlan={() => setSubscription(null)}
        />
      )}
      {subscription && status !== "pending_payment" && (
        <SubscriptionDoneStep subscription={subscription} onClose={onClose} />
      )}
    </section>
  );
}
