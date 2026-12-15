import { beforeEach, describe, expect, it, vi } from "vitest";

// Live mode must be stubbed BEFORE the module under test is imported —
// config.ts reads NEXT_PUBLIC_* at module load time.
vi.stubEnv("NEXT_PUBLIC_WAYO_API_MODE", "live");
vi.stubEnv("NEXT_PUBLIC_WAYO_API_BASE_URL", "https://api.test/functions/v1");

const { getVehicleSeats } = await import("./seats");
const { SearchApiError } = await import("./search");

const PARAMS = {
  vehicle_id: "v1",
  trip_id: "t1",
  from_stop_order: 1,
  to_stop_order: 4,
  travel_date: "2026-12-20",
};

const VALID_SEAT = { seat_code: "1A", booked: false, total_price: 450 };

const VALID_VEHICLE = {
  trip_id: "t1",
  vehicle_id: "v1",
  plate_no: "WB-01",
  seat_count: 2,
  seat_rows: [["1A", "1B"]],
  from_stop_order: 1,
  to_stop_order: 4,
  seats: [VALID_SEAT],
};

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

describe("getVehicleSeats (live mode)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("sends all five contract params and returns validated data", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(jsonResponse({ vehicle: VALID_VEHICLE }));

    const res = await getVehicleSeats(PARAMS);

    expect(res.seats[0].seat_code).toBe("1A");
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(
      "https://api.test/functions/v1/get-vehicle-seats?vehicle_id=v1&trip_id=t1&from_stop_order=1&to_stop_order=4&travel_date=2026-12-20"
    );
    expect(init.method).toBe("GET");
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it("forwards caller cancellation via AbortSignal", async () => {
    const controller = new AbortController();
    controller.abort();
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(new DOMException("Aborted", "AbortError"));

    await expect(
      getVehicleSeats(PARAMS, controller.signal)
    ).rejects.toMatchObject({ name: "AbortError" });
    expect(fetchMock).toHaveBeenCalled();
  });

  it("throws SearchApiError on non-2xx (e.g. the live 500)", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse({ error: "Unable to retrieve vehicle seat layout." }, 500)
    );
    const err = await getVehicleSeats(PARAMS).catch((e) => e);
    expect(err).toBeInstanceOf(SearchApiError);
    expect(err.status).toBe(500);
    expect(err.message).not.toContain("seat layout");
  });

  it("throws on malformed JSON", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("not json", { status: 200 })
    );
    await expect(getVehicleSeats(PARAMS)).rejects.toBeInstanceOf(SearchApiError);
  });

  it("throws when the vehicle wrapper is missing", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse({}));
    await expect(getVehicleSeats(PARAMS)).rejects.toBeInstanceOf(SearchApiError);
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse({ vehicle: null })
    );
    await expect(getVehicleSeats(PARAMS)).rejects.toBeInstanceOf(SearchApiError);
  });

  it("rejects non-finite or non-positive seat prices", async () => {
    for (const total_price of [Number.NaN, -50, 0, Number.POSITIVE_INFINITY]) {
      vi.spyOn(globalThis, "fetch").mockResolvedValue(
        jsonResponse({
          vehicle: {
            ...VALID_VEHICLE,
            seats: [{ ...VALID_SEAT, total_price }],
          },
        })
      );
      await expect(getVehicleSeats(PARAMS)).rejects.toBeInstanceOf(
        SearchApiError
      );
      vi.restoreAllMocks();
    }
  });

  it("rejects seats with missing or wrong-typed fields", async () => {
    const badSeats = [
      { seat_code: "", booked: false, total_price: 100 },
      { seat_code: "1A", booked: "yes", total_price: 100 },
      { seat_code: "1A", booked: false },
      "not-an-object",
    ];
    for (const seat of badSeats) {
      vi.spyOn(globalThis, "fetch").mockResolvedValue(
        jsonResponse({
          vehicle: { ...VALID_VEHICLE, seats: [seat] },
        })
      );
      await expect(getVehicleSeats(PARAMS)).rejects.toBeInstanceOf(
        SearchApiError
      );
      vi.restoreAllMocks();
    }
  });

  it("accepts an empty seats array (handled by the UI)", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse({ vehicle: { ...VALID_VEHICLE, seats: [] } })
    );
    const res = await getVehicleSeats(PARAMS);
    expect(res.seats).toEqual([]);
  });

  it("rejects malformed seat_rows", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse({
        vehicle: { ...VALID_VEHICLE, seat_rows: ["1A", "1B"] },
      })
    );
    await expect(getVehicleSeats(PARAMS)).rejects.toBeInstanceOf(SearchApiError);
  });
});
