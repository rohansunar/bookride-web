import { Suspense } from "react";
import SeatSelection from "@/src/features/booking/components/SeatSelection";
import ApiModeBadge from "@/src/components/shared/ApiModeBadge";

export const metadata = {
  title: "Seat Selection (Preview) | WAYO Intercity",
};

export default function SeatPage() {
  return (
    <>
      <Suspense>
        <SeatSelection />
      </Suspense>
      <ApiModeBadge />
    </>
  );
}
