"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import BottomNav from "@/src/components/layout/BottomNav";
import ApiModeBadge from "@/src/components/shared/ApiModeBadge";
import NoticeState from "@/src/components/shared/NoticeState";

const FIELD_LABEL =
  "text-[11px] font-semibold uppercase leading-[14px] tracking-[0.55px] text-muted";
const INPUT_BOX =
  "min-h-12 rounded-3xl border border-line/80 bg-field/70 pl-11 pr-4 py-3";

const BOOKING_KEYS = [
  "from",
  "to",
  "date",
  "seats",
  "trip_id",
  "vehicle_id",
  "from_stop_order",
  "to_stop_order",
  "seat_codes",
  "fare",
  "boarding",
  "dropoff",
  "vehicle_name",
  "operator_name",
  "plate_no",
  "departs_at",
  "arrives_at",
  "duration_min",
];

function bookingQuery(params: URLSearchParams) {
  const clean = new URLSearchParams();
  for (const key of BOOKING_KEYS) {
    const value = params.get(key);
    if (value) clean.set(key, value);
  }
  return clean.toString();
}

function isValidPhone(raw: string) {
  const digits = raw.replace(/\D/g, "");
  const national = digits.startsWith("91") && digits.length === 12
    ? digits.slice(2)
    : digits;
  return /^[6-9]\d{9}$/.test(national);
}

function isValidEmail(raw: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim());
}

export default function BookingDetails() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = bookingQuery(searchParams);
  const hasContext = BOOKING_KEYS.filter((k) => k !== "from_stop_order" && k !== "to_stop_order").every(
    (k) => searchParams.get(k)
  );

  const [name, setName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [errors, setErrors] = useState<{ name?: string; phone?: string; email?: string }>({});

  // Restore previously entered demo details when navigating back so the
  // user doesn't retype them. sessionStorage is tab-scoped demo data only.
  // Deferred a tick to avoid setState during the effect body (hydration-safe).
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = sessionStorage.getItem("wayo_booking_details");
        if (!raw) return;
        const saved = JSON.parse(raw) as Partial<
          Record<"name" | "phone" | "email", string>
        >;
        if (typeof saved.name === "string") setName(saved.name);
        if (typeof saved.phone === "string") setPhone(saved.phone);
        if (typeof saved.email === "string") setEmail(saved.email);
      } catch {
        // ignore malformed stored data
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = () => {
    const next: typeof errors = {};
    if (!name.trim()) next.name = "Please enter your full name.";
    if (!isValidPhone(phone))
      next.phone = "Enter a valid 10-digit Indian mobile number.";
    if (!isValidEmail(email)) next.email = "Enter a valid email address.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    try {
      sessionStorage.setItem(
        "wayo_booking_details",
        JSON.stringify({ name: name.trim(), phone: phone.trim(), email: email.trim() })
      );
    } catch {
      // sessionStorage unavailable — details simply won't persist
    }
    router.push(`/book/summary?${query}`);
  };

  if (!hasContext) {
    return (
      <NoticeState
        message="Please complete seat and stop selection first."
        actionHref="/home"
        actionLabel="Back to Home"
      />
    );
  }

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
      key: "name" as const,
      label: "User Name",
      placeholder: "Enter your full name",
      icon: "/icons/details-user.svg",
      value: name,
      set: setName,
      inputMode: "text" as const,
      autoComplete: "name",
    },
    {
      key: "phone" as const,
      label: "Phone Number",
      placeholder: "e.g. +91 98450 12345",
      icon: "/icons/details-phone.svg",
      value: phone,
      set: setPhone,
      inputMode: "tel" as const,
      autoComplete: "tel",
    },
    {
      key: "email" as const,
      label: "Email ID",
      placeholder: "e.g. name@example.com",
      icon: "/icons/details-email.svg",
      value: email,
      set: setEmail,
      inputMode: "email" as const,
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
            Demo form — details are not submitted anywhere. Booking and payment
            APIs are pending.
          </p>
        </main>
      </div>

      <BottomNav />
      <ApiModeBadge />
    </div>
  );
}
