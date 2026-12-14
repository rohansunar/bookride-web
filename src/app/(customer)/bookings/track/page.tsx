import { Suspense } from "react";
import TrackRide from "@/src/features/bookings/components/TrackRide";

export const metadata = {
  title: "Track Ride | WAYO Intercity",
};

export default function TrackRidePage() {
  return (
    <Suspense>
      <TrackRide />
    </Suspense>
  );
}
