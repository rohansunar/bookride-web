import { Suspense } from "react";
import PaymentConfirmation from "@/src/features/booking/components/PaymentConfirmation";

export const metadata = {
  title: "Payment Confirmation | WAYO Intercity",
};

export default function PaymentConfirmationPage() {
  return (
    <Suspense>
      <PaymentConfirmation />
    </Suspense>
  );
}
