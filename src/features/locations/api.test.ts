import { afterEach, describe, expect, it, vi } from "vitest";

vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://api.test");
vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "public-key");

const { fetchLocations } = await import("./api");

const respond = (body: unknown, status = 200) =>
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(JSON.stringify(body), { status })
  );

const backendPayload = {
  locations: [
    { id: "92b44a86-bba1-46a4-b4af-54e73a013ebe", name: "Darjeeling", created_at: "2026-12-17T17:04:46.244699+00:00" },
    { id: "39013591-501b-4c70-bf90-536c0a3ff666", name: "Siliguri", created_at: "2026-12-17T17:04:46.244699+00:00" },
  ],
};

afterEach(() => vi.restoreAllMocks());

describe("fetchLocations", () => {
  it("calls the get-locations Edge Function and unwraps the locations array", async () => {
    const fetchMock = respond(backendPayload);
    const locations = await fetchLocations();
    const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.test/functions/v1/get-locations");
    expect(locations).toEqual(backendPayload.locations);
  });

  it("rejects a response that is not the documented shape", async () => {
    respond([{ id: "1", name: "Darjeeling", created_at: "x" }]);
    await expect(fetchLocations()).rejects.toThrow("Unexpected response from server.");
  });
});
