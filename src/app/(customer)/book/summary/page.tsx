import { Suspense } from "react";
import BookingSummary from "@/src/features/booking/components/BookingSummary";

export const metadata = {
  title: "Trip Summary & Pay | WAYO Intercity",
};

export default function SummaryPage() {
  return (
    <Suspense>
      <BookingSummary />
    </Suspense>
  );
}
