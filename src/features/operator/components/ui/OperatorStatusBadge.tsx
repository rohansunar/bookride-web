import { OPERATOR_STATUS_META } from "../../profile";
import type { OperatorStatus } from "../../types";

export default function OperatorStatusBadge({ status }: { status: OperatorStatus }) {
  const meta = OPERATOR_STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}
