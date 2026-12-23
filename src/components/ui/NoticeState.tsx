import Link from "next/link";

const ICONS = {
  seat: {
    tone: "bg-brand-soft text-brand",
    path: "M7 11V6a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v5M5 11a2 2 0 0 1 2 2v2h10v-2a2 2 0 1 1 4 0v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2ZM7 19v2M17 19v2",
  },
  success: { tone: "bg-brand-soft text-brand", path: "M5 12.5l4.5 4.5L19 7.5" },
  search: {
    tone: "bg-field text-muted",
    path: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4",
  },
  clock: {
    tone: "bg-amber-100 text-amber-700",
    path: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3 2",
  },
  alert: {
    tone: "bg-red-50 text-red-600",
    path: "M12 4 2.5 20h19L12 4ZM12 10v4M12 17h.01",
  },
};

const BUTTON =
  "flex min-h-[52px] w-full items-center justify-center rounded-3xl px-5 py-3.5 text-[14px] font-semibold leading-5 transition active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40";
const PRIMARY = `${BUTTON} bg-brand text-white shadow-cta hover:bg-brand-dark`;
const SECONDARY = `${BUTTON} border border-line bg-white text-ink hover:bg-field`;

type Action = { label: string } & ({ href: string } | { onClick: () => void });

function ActionButton({ action, className }: { action: Action; className: string }) {
  return "href" in action ? (
    <Link href={action.href} className={className}>
      {action.label}
    </Link>
  ) : (
    <button type="button" onClick={action.onClick} className={className}>
      {action.label}
    </button>
  );
}

/**
 * Card shown for empty, unavailable and error states. It fills the screen on its
 * own, or sits under a page header with `inline`.
 */
export default function NoticeState({
  icon,
  title,
  message,
  action,
  secondaryAction,
  inline = false,
}: {
  icon: keyof typeof ICONS;
  title: string;
  message: string;
  action: Action;
  secondaryAction?: Action;
  inline?: boolean;
}) {
  const { tone, path } = ICONS[icon];
  return (
    <div
      className={
        inline
          ? "flex w-full justify-center py-6"
          : "flex min-h-dvh items-center justify-center bg-surface px-4 py-8"
      }
    >
      <section className="flex w-full max-w-md flex-col items-center gap-5 rounded-3xl border border-line/80 bg-white px-5 pb-5 pt-8 text-center shadow-card motion-safe:animate-rise">
        <span
          aria-hidden
          className={`grid size-16 place-items-center rounded-full motion-safe:animate-pop ${tone}`}
        >
          <svg
            viewBox="0 0 24 24"
            width="30"
            height="30"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={path} />
          </svg>
        </span>
        <div role={icon === "alert" ? "alert" : undefined} className="flex flex-col gap-2">
          <h2 className="text-balance text-[18px] font-bold leading-6 text-ink">{title}</h2>
          <p className="text-pretty text-[14px] leading-5 text-muted">{message}</p>
        </div>
        <div className="flex w-full flex-col gap-2.5">
          <ActionButton action={action} className={PRIMARY} />
          {secondaryAction && <ActionButton action={secondaryAction} className={SECONDARY} />}
        </div>
      </section>
    </div>
  );
}
