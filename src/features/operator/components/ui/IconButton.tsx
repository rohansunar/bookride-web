import type { ReactNode } from "react";
import Icon from "@/src/features/operator/components/ui/Icon";

const TONES = {
  neutral: "border-line text-ink hover:bg-surface",
  danger: "border-red-200 text-red-700 hover:bg-red-50",
};

type Props = {
  icon: "edit" | "delete";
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
      className={`grid size-9 shrink-0 place-items-center rounded-lg border hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-50 ${TONES[icon === "delete" ? "danger" : "neutral"]}`}
    >
      <Icon name={icon} />
    </button>
  );
}
