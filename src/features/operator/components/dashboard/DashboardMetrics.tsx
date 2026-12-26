import Icon, { type IconName } from "@/src/features/operator/components/ui/Icon";
type MetricCardProps = {
  label: string;
  value: string;
  detail: string;
  icon: IconName;
  className?: string;
};

export function MetricCard({ label, value, detail, icon, className = "" }: MetricCardProps) {
  return (
    <div className={`rounded-2xl border border-line bg-white p-4 shadow-route sm:p-6 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold leading-4 text-muted sm:text-sm">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-ink sm:mt-3 sm:text-4xl">
            {value}
          </p>
        </div>
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-soft text-base text-brand sm:size-11 sm:text-xl"
        >
          <Icon name={icon} className="size-5" />
        </span>
      </div>
      <p className="mt-2 text-xs leading-5 text-muted sm:mt-3">{detail}</p>
    </div>
  );
}

export function MetricSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-line bg-white p-4 sm:p-6">
      <div className="h-4 w-24 rounded bg-field" />
      <div className="mt-3 h-8 w-20 rounded bg-field sm:mt-4 sm:h-10" />
      <div className="mt-3 h-3 w-full max-w-48 rounded bg-field" />
    </div>
  );
}

export default function DashboardMetrics({
  vehiclesCount,
  pendingPayments,
}: {
  vehiclesCount: number;
  pendingPayments: number | null;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4">
      <MetricCard
        label="Vehicles"
        value={vehiclesCount.toLocaleString("en-IN")}
        detail="Vehicles linked to your operator account"
        icon="vehicle"
      />
      <MetricCard
        label="Booking Payments to review"
        value={pendingPayments === null ? "—" : pendingPayments.toLocaleString("en-IN")}
        detail="Submitted booking payments waiting for confirmation"
        icon="rupee"
      />
    </div>
  );
}
