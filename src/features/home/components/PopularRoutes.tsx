type BookingMode = "shared" | "private";

type RouteCard = {
  route: string;
  fare: string;
  duration: string;
  meta: string;
};

const ROUTES: Record<BookingMode, { caption: string; cards: RouteCard[] }> = {
  shared: {
    caption: "Fixed-point pickups",
    cards: [
      {
        route: "Bengaluru → Mysuru",
        fare: "From ₹349",
        duration: "3h 10m",
        meta: "18 shared cabs today",
      },
      {
        route: "Mumbai → Pune",
        fare: "From ₹420",
        duration: "3h 00m",
        meta: "24 shared cabs today",
      },
      {
        route: "Delhi → Jaipur",
        fare: "From ₹680",
        duration: "4h 45m",
        meta: "12 shared cabs today",
      },
    ],
  },
  private: {
    caption: "Flat charter rates",
    cards: [
      {
        route: "Bengaluru → Mysuru",
        fare: "From ₹1,899",
        duration: "3h 00m",
        meta: "Full private cab • Doorstep",
      },
      {
        route: "Mumbai → Pune",
        fare: "From ₹2,250",
        duration: "2h 50m",
        meta: "Full private cab • Doorstep",
      },
      {
        route: "Delhi → Jaipur",
        fare: "From ₹3,490",
        duration: "4h 30m",
        meta: "Full private cab • Doorstep",
      },
    ],
  },
};

export default function PopularRoutes({ mode }: { mode: BookingMode }) {
  const { caption, cards } = ROUTES[mode];

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-[16px] font-semibold leading-[22px] text-ink">
            Popular Routes
          </h2>
          {/* Illustrative demo content — not verified live fares/counts. */}
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase leading-[13px] tracking-[0.3px] text-amber-700">
            Demo
          </span>
        </div>
        <span className="text-[11px] font-semibold tracking-[0.3px] text-brand">
          {caption}
        </span>
      </div>
      <div className="flex gap-3 overflow-x-auto">
        {cards.map((card) => (
          <article
            key={card.route}
            className="flex w-[208px] shrink-0 flex-col gap-2 rounded-3xl border border-line/80 bg-white p-[17px] shadow-route"
          >
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.3px] text-brand-dark">
                {card.fare}
              </span>
              <span className="text-[11px] font-semibold tracking-[0.3px] text-muted">
                {card.duration}
              </span>
            </div>
            <p className="text-[14px] font-semibold leading-5 tracking-[0.1px] text-ink">
              {card.route}
            </p>
            <p className="text-[12px] font-normal leading-[17px] tracking-[0.1px] text-muted">
              {card.meta}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
