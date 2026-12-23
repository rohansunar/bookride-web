import { MailIcon, PhoneIcon } from "@/src/features/booking/components/BookingIcons";
import { SUPPORT_EMAIL, SUPPORT_PHONE } from "@/src/config/support";

const LINK =
  "flex min-h-11 items-center gap-2 rounded-full px-3 text-[13px] font-semibold text-brand transition-colors hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40";

/** Email and phone with icons. Each contact is hidden when its value is not configured. */
export default function SupportContacts({ className = "" }: { className?: string }) {
  if (!SUPPORT_EMAIL && !SUPPORT_PHONE) return null;
  return (
    <div className={`flex flex-wrap items-center justify-center gap-1 ${className}`}>
      {SUPPORT_EMAIL && (
        <a href={`mailto:${SUPPORT_EMAIL}`} className={LINK}>
          <MailIcon className="size-4 shrink-0" />
          <span className="break-all">{SUPPORT_EMAIL}</span>
        </a>
      )}
      {SUPPORT_PHONE && (
        <a href={`tel:${SUPPORT_PHONE.replace(/\s/g, "")}`} className={LINK}>
          <PhoneIcon className="size-4 shrink-0" />
          <span>{SUPPORT_PHONE}</span>
        </a>
      )}
    </div>
  );
}
