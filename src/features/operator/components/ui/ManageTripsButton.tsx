import Link from "next/link";
import Icon from "@/src/features/operator/components/ui/Icon";

const BASE = "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold";

/** Opens a vehicle's stops and fares, or explains why it is locked. */
export default function ManageTripsButton({
  href,
  lockReason,
}: {
  href: string;
  lockReason: string | null;
}) {
  if (lockReason)
    return (
      <span className="flex flex-col items-start gap-1 md:items-end">
        <button type="button" disabled className={`${BASE} cursor-not-allowed bg-field text-muted`}>
          <Icon name="lock" className="size-3.5" />
          Manage stops &amp; fares
        </button>
        <span className="text-[11px] text-muted">{lockReason}</span>
      </span>
    );
  return (
    <Link href={href} className={`${BASE} bg-brand text-white hover:bg-brand-dark`}>
      <Icon name="route" className="size-3.5" />
      Manage stops &amp; fares
    </Link>
  );
}
