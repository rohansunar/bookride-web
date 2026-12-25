/** Journey-time caveat shown above the ride list. */
export default function RideDisclaimer() {
  return (
    <div
      role="note"
      className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-[12px] leading-[17px] text-amber-900"
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        width="18"
        height="18"
        className="mt-px shrink-0 text-amber-700"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v4M12 16h.01" />
      </svg>
      <p>
        Journey times shown are estimates. They do not include traffic, delays or landslide
        disruptions, so please allow at least{" "}
        <strong className="font-semibold">2 hours of buffer time</strong> when planning your
        journey.
      </p>
    </div>
  );
}
