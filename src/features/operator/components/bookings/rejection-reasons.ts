/** Quick-pick rejection messages. The operator can still edit the text before sending. */
export const REJECTION_REASON_PRESETS = [
  {
    id: "incorrect-upi-id",
    label: "Incorrect UPI ID",
    message:
      "We could not find the payment to the UPI ID linked to this booking. Please check the payee details shown on the payment page and pay again, or contact the operator with your transaction ID.",
  },
  {
    id: "vehicle-cancelled",
    label: "Vehicle cancelled",
    message:
      "The vehicle for this booking has been cancelled and this payment cannot be accepted. Please contact the operator to arrange a refund or an alternative vehicle.",
  },
  {
    id: "route-changed",
    label: "Route changed",
    message:
      "The route or timings for this booking have changed since it was made, so this payment cannot be accepted as it stands. Please contact the operator to confirm the updated schedule and settle the booking.",
  },
  {
    id: "amount-mismatch",
    label: "Amount mismatch",
    message:
      "The amount received does not match the booking total. Please pay the full amount shown on the booking, or contact the operator if you believe this is an error.",
  },
  {
    id: "transaction-not-found",
    label: "Transaction not found",
    message:
      "We could not verify this transaction ID against our records. Please check the reference number from your payment app and submit it again, or contact the operator with a screenshot of the payment.",
  },
  {
    id: "invalid-transaction-id",
    label: "Invalid transaction ID",
    message:
      "This transaction ID could not be matched to a valid payment for this booking. Please check the number and submit it again, or contact the operator for help.",
  },
  {
    id: "other",
    label: "Other",
    message: "",
  },
] as const;
