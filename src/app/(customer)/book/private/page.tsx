import { Suspense } from "react";
import PrivateComingSoon from "@/src/features/booking/components/PrivateComingSoon";

export const metadata = {
  title: "Private Cab | WAYO Intercity",
};

export default function PrivateCabPage() {
  return (
    <Suspense>
      <PrivateComingSoon />
    </Suspense>
  );
}
