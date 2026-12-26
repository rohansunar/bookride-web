import Icon from "@/src/features/operator/components/ui/Icon";
import Link from "next/link";
import type { OperatorProfileWithEmail } from "@/src/features/operator/queries";
import {
  formatFieldList,
  getMissingProfileFields,
  OPERATOR_STATUS_META,
} from "@/src/features/operator/profile";
import OperatorStatusBadge from "@/src/features/operator/components/ui/OperatorStatusBadge";

export default function DashboardAccountCard({
  profile,
  profileError,
}: {
  profile: OperatorProfileWithEmail | null;
  profileError: string | null;
}) {
  if (!profile) {
    return (
      <section
        aria-label="Account status"
        className="mb-4 rounded-2xl border border-line bg-white p-4 shadow-route sm:mb-5 sm:p-5"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase leading-4 tracking-[0.4px] text-muted">
              Account status
            </p>
            <p className="mt-1 text-sm leading-5 text-muted">
              {profileError ?? "Account status is currently unavailable."}
            </p>
          </div>
          <Link
            href="/operator/profile"
            className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl border border-line px-3.5 py-2 text-sm font-semibold text-brand hover:bg-field focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          >
            Open profile
          </Link>
        </div>
      </section>
    );
  }

  const missingFields = getMissingProfileFields(profile);
  const statusMeta = OPERATOR_STATUS_META[profile.status];
  const displayName = profile.display_name?.trim();

  return (
    <section
      aria-label="Account status"
      className="mb-4 rounded-2xl border border-line bg-white p-4 shadow-route sm:mb-5 sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand"
          >
            <Icon name="profile" className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase leading-4 tracking-[0.4px] text-muted">
              Account status
            </p>
            <p className="truncate text-sm font-bold text-ink">
              {displayName || "Operator profile"}
            </p>
            <p className="truncate text-xs text-muted">{profile.email ?? "Email unavailable"}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          <OperatorStatusBadge status={profile.status} />
          <Link
            href="/operator/profile"
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-line px-3.5 py-2 text-sm font-semibold text-brand hover:bg-field focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          >
            View profile
          </Link>
        </div>
      </div>
      <p className="mt-2 text-xs leading-5 text-muted">{statusMeta.description}</p>

      {missingFields.length > 0 && (
        <div className="mt-3 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-red-900 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-semibold">Complete your operator profile</p>
            <p className="mt-0.5 text-xs leading-5">
              Add your {formatFieldList(missingFields)} so customers can find your vehicles and book
              trips with you.
            </p>
          </div>
          <Link
            href="/operator/profile"
            className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
          >
            Add profile details
          </Link>
        </div>
      )}
    </section>
  );
}
