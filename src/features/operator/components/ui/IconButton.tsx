import type { ReactNode } from "react";

const TONES = {
  neutral: "border-line text-ink hover:bg-surface",
  danger: "border-red-200 text-red-700 hover:bg-red-50",
};

const ICONS = {
  edit: <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4ZM13.5 6.5l4 4" />,
  delete: (
    <path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
  ),
};

type Props = {
  icon: keyof typeof ICONS;
  /** Read by screen readers and shown on hover, so say what it acts on. */
  label: string;
  onClick: () => void;
  disabled?: boolean;
};

/** Square icon-only action for list rows. Deleting is always drawn in the danger tone. */
export default function IconButton({ icon, label, onClick, disabled }: Props): ReactNode {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`grid size-9 shrink-0 place-items-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-50 ${TONES[icon === "delete" ? "danger" : "neutral"]}`}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="size-4 fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]"
      >
        {ICONS[icon]}
      </svg>
    </button>
  );
}
