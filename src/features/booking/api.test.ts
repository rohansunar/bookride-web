import { afterEach, describe, expect, it, vi } from "vitest";
import { createBooking, getVehicleSeats } from "./api";
import { toCreateBookingRequest, type BookingDraft } from "./schema";

const draft: BookingDraft = {
  trip: {
    tripId: "trip",
    from: "Darjeeling",
    to: "Siliguri",
    travelDate: "2026-12-20",
    departsAt: "2026-12-20T00:30:00Z",
    arrivesAt: "2026-12-20T05:00:00Z",
    durationMin: 270,
    vehicleName: "Van",
    plateNo: "WB-1",
    operatorName: "Op",
  },
  pickupStopId: "stop-1",
  dropoffStopId: "stop-4",
  pickupPoint: { id: "p1", name: "Chowk Bazaar" },
  dropoffPoint: { id: "p2", name: "NJP" },
  seats: [{ code: "2A", price: 1750 }],
  customer: { name: "Asha", phone: "9845012345", email: "a@example.com" },
  booking: null,
};

const respond = (body: unknown) =>
  vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify(body)));

afterEach(() => vi.restoreAllMocks());

describe("booking API", () => {
  it("posts the contract the create-booking function validates", async () => {
    const fetchMock = respond({
      booking_id: "b1",
      status: "pending",
      payment_status: "not_submitted",
      total_amount: 1750,
    });
    await createBooking(toCreateBookingRequest(draft, draft.customer!));
    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body as string)).toEqual({
      trip_id: "trip",
      pickup_stop_id: "stop-1",
      dropoff_stop_id: "stop-4",
      pickup_point_id: "p1",
      dropoff_point_id: "p2",
      travel_date: "2026-12-20",
      seat_codes: ["2A"],
      customer_name: "Asha",
      customer_phone: "9845012345",
      customer_email: "a@example.com",
    });
  });

  it("rejects a seat layout with missing fields", async () => {
    respond({ vehicle: { trip_id: "trip" } });
    await expect(
      getVehicleSeats({
        vehicle_id: "v",
        trip_id: "trip",
        from_stop_order: 1,
        to_stop_order: 4,
        travel_date: "2026-12-20",
      })
    ).rejects.toThrow(/unexpected response/i);
  });
});
