const PATHS = {
  home: <path d="M3 11 12 4l9 7M5 10v10h5v-6h4v6h5V10" />,
  vehicle: (
    <path d="M5 17V7a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v10H5ZM5 11h14M8 17v3M16 17v3M8.5 14h.01M15.5 14h.01" />
  ),
  bookings: <path d="M7 4h10v17l-2.5-1.5L12 21l-2.5-1.5L7 21V4ZM10 9h4M10 13h4" />,
  profile: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM5 21a7 7 0 0 1 14 0" />,
  rupee: <path d="M7 5h10M7 9.5h10M7 5h3a4.5 4.5 0 0 1 0 9H7l8 6" />,
  route: (
    <path d="M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 17h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6" />
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  edit: <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4ZM13.5 6.5l4 4" />,
  delete: (
    <path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
  ),
  upgrade: <path d="M12 20V5M6 11l6-6 6 6" />,
  card: (
    <path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7ZM3 10h18M7 15h3" />
  ),
  lock: <path d="M6 11h12v9H6v-9ZM9 11V8a3 3 0 0 1 6 0v3" />,
  check: <path d="m5 12 5 5 9-10" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  star: <path d="m12 4 2.4 5 5.6.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.6-.8L12 4Z" />,
  logout: <path d="M10 5H5v14h5M14 8l4 4-4 4M18 12H9" />,
};

export type IconName = keyof typeof PATHS;

/** Decorative line icon; the surrounding control carries the accessible name. */
export default function Icon({
  name,
  className = "size-4",
}: {
  name: IconName;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`shrink-0 fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round] ${className}`}
    >
      {PATHS[name]}
    </svg>
  );
}
