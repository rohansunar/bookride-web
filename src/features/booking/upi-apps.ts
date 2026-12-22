export type UpiAppId = "gpay" | "phonepe" | "paytm" | "bhim";

export type UpiAppLink = { id: UpiAppId; label: string; href: string };

/**
 * Opens the same UPI payment request in a specific app. Each app has its own
 * URL scheme; the query string (payee, amount, note) is identical for all.
 * On a computer these links do nothing, so the QR code stays the fallback.
 */
export function upiAppLinks(upiUri: string): UpiAppLink[] {
  const at = upiUri.indexOf("?");
  const query = at >= 0 ? upiUri.slice(at) : "";
  return [
    { id: "gpay", label: "Google Pay", href: `tez://upi/pay${query}` },
    { id: "phonepe", label: "PhonePe", href: `phonepe://pay${query}` },
    { id: "paytm", label: "Paytm", href: `paytmmp://pay${query}` },
    // BHIM has no app-specific scheme of its own; the standard UPI intent opens it.
    { id: "bhim", label: "BHIM", href: `upi://pay${query}` },
  ];
}
