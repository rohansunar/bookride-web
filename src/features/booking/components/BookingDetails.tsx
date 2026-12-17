"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import BottomNav from "@/src/components/layout/BottomNav";
import NoticeState from "@/src/components/ui/NoticeState";
import { draftStore } from "../draft-store";
import { customerSchema, type BookingDraft, type Customer } from "../schema";

const FIELD_LABEL =
  "text-[11px] font-semibold uppercase leading-[14px] tracking-[0.55px] text-muted";
const INPUT_BOX =
  "min-h-12 rounded-3xl border border-line/80 bg-field/70 pl-11 pr-4 py-3";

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
  const { name, phone, email } = values;
  const setter = (key: keyof Fields) => (value: string) =>
    setValues((current) => ({ ...current, [key]: value }));
  const setName = setter("name");
  const setPhone = setter("phone");
  const setEmail = setter("email");

  const handleSubmit = () => {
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

  const fields: {
    key: "name" | "phone" | "email";
    label: string;
    placeholder: string;
    icon: string;
    value: string;
    set: (v: string) => void;
    inputMode: "text" | "tel" | "email";
    autoComplete: string;
  }[] = [
    {
      key: "name",
      label: "User Name",
      placeholder: "Enter your full name",
      icon: "/icons/details-user.svg",
      value: name,
      set: setName,
      inputMode: "text",
      autoComplete: "name",
    },
    {
      key: "phone",
      label: "Phone Number",
      placeholder: "e.g. +91 98450 12345",
      icon: "/icons/details-phone.svg",
      value: phone,
      set: setPhone,
      inputMode: "tel",
      autoComplete: "tel",
    },
    {
      key: "email",
      label: "Email ID",
      placeholder: "e.g. name@example.com",
      icon: "/icons/details-email.svg",
      value: email,
      set: setEmail,
      inputMode: "email",
      autoComplete: "email",
    },
  ];

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <div className="mx-auto flex w-full max-w-[448px] flex-1 flex-col pb-24">
        <header className="px-4 pb-4 pt-6">
          <h1 className="text-[24px] font-bold leading-[30px] tracking-[-0.6px] text-ink">
            Add your details
          </h1>
        </header>

        <main className="flex flex-1 flex-col gap-4 px-4">
          <div className="flex flex-col gap-4 rounded-2xl border border-line/80 bg-white p-[21px] shadow-card">
            {fields.map((f) => (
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
                    value={f.value}
                    onChange={(e) => f.set(e.target.value)}
                    placeholder={f.placeholder}
                    className={`${INPUT_BOX} w-full bg-transparent text-[14px] font-normal leading-normal text-ink outline-none placeholder:text-muted`}
                  />
                  <Image
                    src={f.icon}
                    alt=""
                    width={20}
                    height={20}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2"
                  />
                </div>
                {errors[f.key] && (
                  <p className="text-[12px] font-medium leading-[17px] text-red-600">
                    {errors[f.key]}
                  </p>
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={handleSubmit}
              className="mt-2 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-3xl bg-brand px-6 py-4 text-[14px] font-semibold leading-5 tracking-[0.1px] text-white shadow-cta"
            >
              Continue to Booking
              <Image src="/icons/details-arrow.svg" alt="" width={20} height={20} />
            </button>
          </div>

          <p className="text-center text-[11px] font-normal leading-[14px] text-muted">
            Your details are sent to the operator when you confirm the booking.
          </p>
        </main>
      </div>

      <BottomNav />
    </div>
  );
}
