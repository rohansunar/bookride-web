import { apiRequest, parseResponse } from "@/src/lib/api/client";
import {
  createBookingResponseSchema,
  paymentResponseSchema,
  seatLayoutResponseSchema,
  type CreateBookingRequest,
  type SeatLayoutParams,
} from "./schema";

// Writes get longer than reads: giving up early can leave a booking behind.
const WRITE_TIMEOUT_MS = 20_000;

export async function getVehicleSeats(params: SeatLayoutParams, signal?: AbortSignal) {
  const data = await apiRequest("get-vehicle-seats", { query: { ...params }, signal });
  return parseResponse(seatLayoutResponseSchema, data).vehicle;
}

/** Holds the seats for ten minutes while the customer pays. */
export async function createBooking(body: CreateBookingRequest) {
  const data = await apiRequest("create-booking", {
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
  const data = await apiRequest("submit-booking-payment", {
    method: "POST",
    body,
    timeoutMs: WRITE_TIMEOUT_MS,
  });
  return parseResponse(paymentResponseSchema, data);
}
