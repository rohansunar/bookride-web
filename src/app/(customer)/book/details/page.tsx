import { Suspense } from "react";
import BookingDetails from "@/src/features/booking/components/BookingDetails";

export const metadata = {
  title: "Add Your Details | WAYO Intercity",
};

export default function DetailsPage() {
  return (
    <Suspense>
      <BookingDetails />
    </Suspense>
  );
}
