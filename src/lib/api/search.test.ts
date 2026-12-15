import { beforeEach, describe, expect, it, vi } from "vitest";

// Live mode must be stubbed BEFORE the module under test is imported —
// config.ts reads NEXT_PUBLIC_* at module load time.
vi.stubEnv("NEXT_PUBLIC_WAYO_API_MODE", "live");
vi.stubEnv("NEXT_PUBLIC_WAYO_API_BASE_URL", "https://api.test/functions/v1");

const { searchAvailableRoutes, SearchApiError, isTimeoutError } =
  await import("./search");

const REQUEST = {
  from: "Darjeeling",
  to: "Siliguri",
  travelDate: "2026-12-20",
  minSeats: 2,
};

const VALID_ROUTE = {
  trip_id: "t1",
  operator_id: "o1",
  operator_name: "Op",
  vehicle_id: "v1",
  vehicle_name: "Van",
  plate_no: "WB-01",
  trip_origin: "Darjeeling",
  trip_destination: "Siliguri",
  trip_departs_at: "2026-12-20T01:00:00Z",
  trip_arrives_at: "2026-12-20T05:00:00Z",
  from_stop_order: 1,
  to_stop_order: 4,
  travel_date: "2026-12-20",
  travel_time_minutes: 240,
  available_seat_count: 4,
};

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

describe("searchAvailableRoutes (live mode)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("posts the contract payload and returns validated routes", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(jsonResponse({ routes: [VALID_ROUTE] }));

    const res = await searchAvailableRoutes(REQUEST);

    expect(res.routes).toHaveLength(1);
    expect(res.routes[0].trip_id).toBe("t1");
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.test/functions/v1/search-available-routes");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body as string)).toEqual(REQUEST);
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it("returns an empty routes array without error", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse({ routes: [] }));
    await expect(searchAvailableRoutes(REQUEST)).resolves.toEqual({ routes: [] });
  });

  it("throws SearchApiError on non-2xx without leaking server details", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse({ error: "db exploded: relation trips missing" }, 500)
    );
    const err = await searchAvailableRoutes(REQUEST).catch((e) => e);
    expect(err).toBeInstanceOf(SearchApiError);
    expect(err.status).toBe(500);
    expect(err.message).not.toContain("relation");
  });

  it("throws on malformed JSON", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("<html>bad gateway</html>", { status: 200 })
    );
    await expect(searchAvailableRoutes(REQUEST)).rejects.toBeInstanceOf(
      SearchApiError
    );
  });

  it("throws on unexpected response structure", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse({ routes: "not-an-array" })
    );
    await expect(searchAvailableRoutes(REQUEST)).rejects.toBeInstanceOf(
      SearchApiError
    );
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse({ routes: [{ trip_id: 123 }] })
    );
    await expect(searchAvailableRoutes(REQUEST)).rejects.toBeInstanceOf(
      SearchApiError
    );
  });

  it("maps network failure to a generic error", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("fetch failed"));
    const err = await searchAvailableRoutes(REQUEST).catch((e) => e);
    expect(err).toBeInstanceOf(SearchApiError);
    expect(err.message).toMatch(/network/i);
  });

  it("maps abort timeouts to a timeout error", async () => {
    const timeoutErr = new Error("The operation timed out");
    timeoutErr.name = "TimeoutError";
    expect(isTimeoutError(timeoutErr)).toBe(true);
    vi.spyOn(globalThis, "fetch").mockRejectedValue(timeoutErr);
    const err = await searchAvailableRoutes(REQUEST).catch((e) => e);
    expect(err.message).toMatch(/timed out/i);
  });
});
