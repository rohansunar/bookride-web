"use client";

import Spinner from "@/src/features/operator/components/ui/Spinner";
import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { profileApi } from "@/src/features/operator/api";
import {
  fetchOperatorProfile,
  operatorQueryKeys,
  useOperatorMutation,
} from "@/src/features/operator/queries";
import type { OperatorProfileInput } from "@/src/features/operator/types";
import {
  formatFieldList,
  getMissingProfileFields,
  OPERATOR_STATUS_META,
  UPI_ID_PATTERN,
} from "@/src/features/operator/profile";
import ErrorCard from "@/src/features/operator/components/ui/ErrorCard";
import OperatorStatusBadge from "@/src/features/operator/components/ui/OperatorStatusBadge";
import PageHeader from "@/src/features/operator/components/ui/PageHeader";
import RetryButton from "@/src/features/operator/components/ui/RetryButton";

const INPUT =
  "min-h-12 w-full rounded-xl border border-line bg-white px-3.5 text-sm text-ink outline-none placeholder:text-muted/60 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/20 aria-[invalid=true]:border-red-600";
const LABEL = "text-[11px] font-semibold uppercase leading-[14px] tracking-[0.55px] text-muted";

type FormValues = {
  display_name: string;
  phone: string;
  upi_id: string;
};

type FieldErrors = Partial<Record<keyof FormValues, string>>;

function validateProfile(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};
  const name = values.display_name.trim();
  const phone = values.phone.trim();
  const upiId = values.upi_id.trim();

  if (!name) errors.display_name = "Enter your full name.";
  else if (name.length > 120) errors.display_name = "Name must be 120 characters or fewer.";

  const phoneDigits = phone.replace(/\D/g, "");
  if (!phone) errors.phone = "Enter your phone number.";
  else if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    errors.phone = "Enter a valid phone number.";
  } else if (phone.length > 32) {
    errors.phone = "Phone number must be 32 characters or fewer.";
  }

  if (!upiId) errors.upi_id = "Enter your UPI ID.";
  else if (upiId.length > 100) errors.upi_id = "UPI ID must be 100 characters or fewer.";
  else if (!UPI_ID_PATTERN.test(upiId)) {
    errors.upi_id = "Enter a valid UPI ID (for example name@bank).";
  }

  return errors;
}

export default function ProfileView() {
  const profileQuery = useQuery({
    queryKey: operatorQueryKeys.profile,
    queryFn: ({ signal }) => fetchOperatorProfile(signal),
  });

  return (
    <main className="mx-auto max-w-3xl px-4 pb-8 pt-5 sm:px-7 sm:py-9">
      <PageHeader
        eyebrow="Account"
        title="Operator profile"
        description="Keep your contact and payment details up to date."
      />

      {profileQuery.isPending && <ProfileSkeleton />}

      {profileQuery.isError && (
        <>
          <ErrorCard message={profileQuery.error.message} />
          <RetryButton onClick={() => void profileQuery.refetch()} />
        </>
      )}

      {profileQuery.isSuccess && (
        <ProfileForm key={profileQuery.data.id} profile={profileQuery.data} />
      )}
    </main>
  );
}

function ProfileSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading profile" className="flex flex-col gap-4">
      <div className="animate-pulse rounded-2xl border border-line bg-white p-5">
        <div className="h-5 w-40 rounded bg-field" />
        <div className="mt-3 h-4 w-64 rounded bg-field" />
      </div>
      <div className="animate-pulse rounded-2xl border border-line bg-white p-5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="mb-4">
            <div className="mb-2 h-3 w-24 rounded bg-field" />
            <div className="h-12 rounded-xl bg-field" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ProfileForm({ profile }: { profile: Awaited<ReturnType<typeof fetchOperatorProfile>> }) {
  const [values, setValues] = useState<FormValues>({
    display_name: profile.display_name ?? "",
    phone: profile.phone ?? "",
    upi_id: profile.upi_id ?? "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [success, setSuccess] = useState(false);
  const updateProfile = useOperatorMutation<OperatorProfileInput>(profileApi.update);
  const missingFields = getMissingProfileFields(profile);
  const statusMeta = OPERATOR_STATUS_META[profile.status];

  const setValue = (key: keyof FormValues, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setSuccess(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateProfile(values);
    setErrors(nextErrors);
    setSuccess(false);
    if (Object.keys(nextErrors).length > 0) return;
    updateProfile.mutate(
      {
        display_name: values.display_name.trim(),
        phone: values.phone.trim(),
        upi_id: values.upi_id.trim(),
      },
      { onSuccess: () => setSuccess(true) },
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <section className="rounded-2xl border border-line bg-white p-4 shadow-route sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className={LABEL}>Account status</p>
            <p className="mt-1.5 text-sm leading-5 text-muted">{statusMeta.description}</p>
          </div>
          <OperatorStatusBadge status={profile.status} />
        </div>
        {missingFields.length > 0 && (
          <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-900">
            Complete your {formatFieldList(missingFields)} to finish setting up your operator
            profile.
          </p>
        )}
      </section>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 shadow-route sm:p-5"
      >
        {success && (
          <p
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm font-medium text-emerald-800"
          >
            Profile updated successfully.
          </p>
        )}
        {updateProfile.error && <ErrorCard message={updateProfile.error.message} />}

        <ProfileField
          id="profile-email"
          label="Email"
          hint="Email comes from your Google sign-in account and cannot be changed here."
        >
          <input
            id="profile-email"
            type="email"
            value={profile.email ?? ""}
            placeholder="Email unavailable"
            readOnly
            aria-describedby="profile-email-hint"
            className={`${INPUT} cursor-not-allowed bg-field text-muted`}
          />
        </ProfileField>

        <ProfileField id="profile-name" label="Name" required error={errors.display_name}>
          <input
            id="profile-name"
            type="text"
            value={values.display_name}
            onChange={(event) => setValue("display_name", event.target.value)}
            autoComplete="name"
            maxLength={120}
            aria-invalid={Boolean(errors.display_name)}
            aria-describedby={errors.display_name ? "profile-name-error" : undefined}
            className={INPUT}
          />
        </ProfileField>

        <ProfileField id="profile-phone" label="Phone" required error={errors.phone}>
          <input
            id="profile-phone"
            type="tel"
            inputMode="tel"
            value={values.phone}
            onChange={(event) => setValue("phone", event.target.value)}
            autoComplete="tel"
            maxLength={32}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "profile-phone-error" : undefined}
            className={INPUT}
          />
        </ProfileField>

        <ProfileField
          id="profile-upi"
          label="UPI ID"
          required
          hint="Customers pay this UPI ID. Use the UPI ID linked to your payment app."
          error={errors.upi_id}
        >
          <input
            id="profile-upi"
            type="text"
            value={values.upi_id}
            onChange={(event) => setValue("upi_id", event.target.value)}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={100}
            placeholder="e.g. name@bank"
            aria-invalid={Boolean(errors.upi_id)}
            aria-describedby={
              errors.upi_id ? "profile-upi-error profile-upi-hint" : "profile-upi-hint"
            }
            className={INPUT}
          />
        </ProfileField>

        <button
          type="submit"
          disabled={updateProfile.isPending}
          className="gap-2 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white shadow-cta transition-colors hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-wait disabled:opacity-60 sm:w-auto"
        >
          {updateProfile.isPending && <Spinner />}
          {updateProfile.isPending ? "Saving…" : "Save changes"}
        </button>
      </form>
    </div>
  );
}

function ProfileField({
  id,
  label,
  hint,
  error,
  required = false,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={LABEL}>
        {label} {required && <span className="text-red-600">*</span>}
      </label>
      {children}
      {hint && (
        <p id={hintId} className="text-xs leading-4 text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-[12px] font-medium leading-[17px] text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}
