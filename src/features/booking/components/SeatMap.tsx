import Image from "next/image";
import type { VehicleSeat, VehicleSeatsData } from "@/src/lib/api/types";

const CAR_LAYERS: { src: string; inset: string; inner?: string }[] = [
  { src: "/images/seatmap/v00.svg", inset: "14.36% 91.07% 72.87% 4.64%" },
  { src: "/images/seatmap/v01.svg", inset: "14.36% 4.64% 72.87% 91.07%" },
  { src: "/images/seatmap/v02.svg", inset: "70.21% 91.07% 17.02% 4.64%" },
  { src: "/images/seatmap/v03.svg", inset: "70.21% 4.64% 17.02% 91.07%" },
  { src: "/images/seatmap/v04.svg", inset: "27.13% 90.71% 68.35% 1.67%" },
  { src: "/images/seatmap/v05.svg", inset: "27.13% 1.67% 68.35% 90.71%" },
  { src: "/images/seatmap/v06.svg", inset: "3.06% 8.57% 3.19% 8.57%", inner: "-0.28% -0.43%" },
  { src: "/images/seatmap/v07.svg", inset: "5.01% 72.86% 92.02% 14.29%", inner: "-15.69% -4.86%" },
  { src: "/images/seatmap/v08.svg", inset: "5.01% 14.29% 92.02% 72.86%", inner: "-15.69% -4.86%" },
  { src: "/images/seatmap/v09.svg", inset: "30.32% 84.29% 14.89% 14.29%" },
  { src: "/images/seatmap/v10.svg", inset: "30.32% 14.29% 14.89% 84.29%" },
  { src: "/images/seatmap/v11.svg", inset: "19.41% 17.86% 69.68% 17.86%" },
  { src: "/images/seatmap/v12.svg", inset: "30.85% 16.43% 13.83% 16.43%", inner: "-0.34% -0.37%" },
  { src: "/images/seatmap/v13.svg", inset: "31.38% 18.57% 65.96% 18.57%" },
  { src: "/images/seatmap/v14.svg", inset: "31.38% 31.07% 64.36% 63.21%", inner: "-6.87%" },
  { src: "/images/seatmap/v15.svg", inset: "32.98% 86.43% 17.55% 11.07%" },
  { src: "/images/seatmap/v15.svg", inset: "32.98% 11.07% 17.55% 86.43%" },
  { src: "/images/seatmap/v16.svg", inset: "87.23% 22.14% 7.51% 22.14%" },
  { src: "/images/seatmap/v17.svg", inset: "93.62% 69.29% 4.52% 15.71%", inner: "-25.01% -4.17% -25% -4.17%" },
  { src: "/images/seatmap/v18.svg", inset: "93.62% 15.71% 4.52% 69.29%", inner: "-25.01% -4.17% -25% -4.17%" },
];

function SeatButton({
  seat,
  selected,
  disabled,
  onToggle,
}: {
  seat: VehicleSeat;
  selected: boolean;
  disabled: boolean;
  onToggle: (code: string) => void;
}) {
  const unavailable = seat.booked || seat.total_price === null;
  const base =
    "flex h-12 w-full flex-col items-center justify-center gap-0.5 rounded-xl border p-1 transition-colors";
  const state = unavailable
    ? "border-line bg-[#cbd5e1]"
    : selected
      ? "border-brand bg-brand"
      : "border-brand bg-white hover:bg-badge/50";
  return (
    <button
      type="button"
      disabled={unavailable || disabled}
      aria-pressed={selected}
      aria-label={`Seat ${seat.seat_code}${seat.booked ? " (booked)" : seat.total_price === null ? " (fare unavailable)" : ""}`}
      title={
        seat.booked
          ? "Booked"
          : seat.total_price === null
            ? "Fare unavailable"
            : undefined
      }
      onClick={() => onToggle(seat.seat_code)}
      className={`${base} ${state} ${unavailable ? "cursor-not-allowed" : "cursor-pointer"}`}
    >
      <span
        className={`h-1.5 w-5 rounded-full ${
          selected ? "bg-white/80" : unavailable ? "bg-[#64748b66]" : "bg-[#cbd5e1]"
        }`}
        aria-hidden
      />
      <span
        className={`text-[11px] font-semibold leading-[11px] tracking-[0.3px] ${
          selected ? "text-white" : unavailable ? "text-muted" : "text-ink"
        }`}
      >
        {seat.seat_code}
      </span>
    </button>
  );
}

export default function SeatMap({
  data,
  selected,
  maxSeats,
  onToggle,
}: {
  data: VehicleSeatsData;
  selected: Set<string>;
  maxSeats: number;
  onToggle: (code: string) => void;
}) {
  const seatByCode = new Map(data.seats.map((s) => [s.seat_code, s]));
  const atCapacity = selected.size >= maxSeats;

  return (
    <div className="flex flex-col items-center px-10">
      <div className="relative aspect-[272/365] w-full max-w-[272px] drop-shadow-[0_10px_22px_rgb(15_23_42/0.12)]">
        {CAR_LAYERS.map((layer, i) => (
          <div
            key={i}
            className="absolute"
            style={{ inset: layer.inset }}
            aria-hidden
          >
            <Image
              src={layer.src}
              alt=""
              fill
              sizes="272px"
              className="object-fill"
              style={layer.inner ? { inset: layer.inner } : undefined}
              unoptimized
            />
          </div>
        ))}

        <div className="absolute inset-[35%_20%_14%_20%] flex flex-col justify-between">
          {data.seat_rows.map((row, rowIndex) => (
            <div key={rowIndex} className="flex w-full items-stretch gap-3">
              {row.map((code) => {
                const seat = seatByCode.get(code);
                if (!seat) {
                  return (
                    <div
                      key={code}
                      className="flex h-12 flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-field p-1"
                    >
                      <Image
                        src="/images/seatmap/v19.svg"
                        alt=""
                        width={16}
                        height={16}
                        className="opacity-70"
                        unoptimized
                      />
                      <span className="text-[10px] font-normal leading-[12.5px] text-muted">
                        {code === "D" ? "Driver" : code}
                      </span>
                    </div>
                  );
                }
                return (
                  <SeatButton
                    key={code}
                    seat={seat}
                    selected={selected.has(code)}
                    disabled={atCapacity && !selected.has(code)}
                    onToggle={onToggle}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
