import { Suspense } from "react";
import SeatSelection from "@/src/features/booking/components/SeatSelection";

export const metadata = {
  title: "Select Seat | WAYO Intercity",
};

export default function SeatPage() {
  return (
    <Suspense>
      <SeatSelection />
    </Suspense>
  );
}
