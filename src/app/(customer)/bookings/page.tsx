import { Suspense } from "react";
import MyBookings from "@/src/features/bookings/components/MyBookings";

export const metadata = {
  title: "My Bookings | WAYO Intercity",
};

export default function BookingsPage() {
  return (
    <Suspense>
      <MyBookings />
    </Suspense>
  );
}
