import Link from "next/link";

const QUICK_LINKS = [
  {
    href: "/operator/bookings",
    title: "Booking list",
    description: "Review customer bookings and confirm or reject submitted payments.",
    icon: "▦",
  },
  {
    href: "/operator/vehicles",
    title: "Vehicles",
    description: "Add vehicles, update registration details, or remove a vehicle.",
    icon: "▣",
  },
  {
    href: "/operator/trips",
    title: "Trips, stops & fares",
    description: "Set trip schedules, ordered stops, and seat-by-seat fares.",
    icon: "⇄",
  },
] as const;

export default function DashboardQuickLinks() {
  return (
    <section
      aria-label="Quick links"
      className="mt-4 grid gap-3 sm:mt-5 sm:gap-4 md:grid-cols-3"
    >
      {QUICK_LINKS.map((link) => (
        <QuickLink key={link.href} {...link} />
      ))}
    </section>
  );
}

function QuickLink({
  href,
  title,
  description,
  icon,
}: (typeof QUICK_LINKS)[number]) {
  return (
    <Link
      href={href}
      className="group flex items-start gap-3 rounded-2xl border border-line bg-white p-4 shadow-route transition hover:-translate-y-0.5 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 sm:block sm:p-5"
    >
      <span
        aria-hidden="true"
        className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-lg text-brand"
      >
        {icon}
      </span>
      <span className="min-w-0 sm:block">
        <span className="block font-bold leading-5 text-ink group-hover:text-brand">
          {title} <span aria-hidden="true">→</span>
        </span>
        <span className="mt-1 block text-sm leading-5 text-muted">
          {description}
        </span>
      </span>
    </Link>
  );
}
