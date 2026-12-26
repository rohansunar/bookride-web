import { notFound } from "next/navigation";
import PrivateComingSoon from "@/src/features/booking/components/PrivateComingSoon";
import { PRIVATE_CAB_ENABLED } from "@/src/config/features";

export const metadata = {
  title: "Private Cab | WAYO Intercity",
};

export default function PrivateCabPage() {
  if (!PRIVATE_CAB_ENABLED) notFound();
  return <PrivateComingSoon />;
}
