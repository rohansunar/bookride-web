import { Suspense } from "react";
import PickupSelection from "@/src/features/booking/components/PickupSelection";
import ApiModeBadge from "@/src/components/shared/ApiModeBadge";

export const metadata = {
  title: "Pickup Point (Preview) | WAYO Intercity",
};

export default function PickupPage() {
  return (
    <>
      <Suspense>
        <PickupSelection />
      </Suspense>
      <ApiModeBadge />
    </>
  );
}
