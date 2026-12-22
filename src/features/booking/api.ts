import { apiRequest, parseResponse } from "@/src/lib/api/client";
import { ENDPOINTS } from "@/src/lib/api/endpoints";
import {
  bookingSummaryResponseSchema,
  createBookingResponseSchema,
  paymentResponseSchema,
  upiPaymentResponseSchema,
  seatLayoutResponseSchema,
  type CreateBookingRequest,
  type SeatLayoutParams,
} from "./schema";

// Writes get longer than reads: giving up early can leave a booking behind.
const WRITE_TIMEOUT_MS = 20_000;

export async function getVehicleSeats(params: SeatLayoutParams, signal?: AbortSignal) {
  const data = await apiRequest(ENDPOINTS.getVehicleSeats, { query: { ...params }, signal });
  return parseResponse(seatLayoutResponseSchema, data).vehicle;
}

/**
 * Review of a seat selection with server-computed fares. Takes the same body
 * as createBooking but holds nothing.
 */
export async function getBookingSummary(body: CreateBookingRequest, signal?: AbortSignal) {
  const data = await apiRequest(ENDPOINTS.bookingSummary, { method: "POST", body, signal });
  return parseResponse(bookingSummaryResponseSchema, data).summary;
}

/** Holds the seats for ten minutes while the customer pays. */
export async function createBooking(body: CreateBookingRequest) {
  const data = await apiRequest(ENDPOINTS.createBooking, {
    method: "POST",
    body,
    timeoutMs: WRITE_TIMEOUT_MS,
  });
  return parseResponse(createBookingResponseSchema, data);
}

export async function submitBookingPayment(body: {
  booking_id: string;
  upi_transaction_id: string;
}) {
  const data = await apiRequest(ENDPOINTS.submitBookingPayment, {
    method: "POST",
    body,
    timeoutMs: WRITE_TIMEOUT_MS,
  });
  return parseResponse(paymentResponseSchema, data);
}

/** UPI amount, payee and QR code for a held booking. Fails once the hold has expired. */
export async function getBookingPayment(bookingId: string, signal?: AbortSignal) {
  const data = await apiRequest(ENDPOINTS.bookingPayment, {
    query: { booking_id: bookingId },
    signal,
  });
  return parseResponse(upiPaymentResponseSchema, data);
}
