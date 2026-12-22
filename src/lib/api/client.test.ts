import { afterEach, describe, expect, it, vi } from "vitest";

vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://api.test/functions/v1");
vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "public-key");

const { apiRequest, ApiError } = await import("./client");

const thing = { baseUrl: "https://api.test/functions/v1", path: "thing" };
const x = { ...thing, path: "x" };

const respond = (body: unknown, status = 200) =>
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(typeof body === "string" ? body : JSON.stringify(body), { status })
  );

afterEach(() => vi.restoreAllMocks());

describe("apiRequest", () => {
  it("targets Edge Functions and sends JSON without credentials", async () => {
    const fetchMock = respond({ ok: true });
    await apiRequest(thing, { method: "POST", body: { a: 1 } });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.test/functions/v1/thing");
    expect(init.headers).toEqual({ "Content-Type": "application/json", apikey: "public-key" });
    expect(init.body).toBe('{"a":1}');
  });

  it("adds the token, the key and the query string", async () => {
    const fetchMock = respond([]);
    await apiRequest(thing, { token: "t", query: { vehicle_id: "v 1" } });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.test/functions/v1/thing?vehicle_id=v+1");
    expect(init.headers).toEqual({ Authorization: "Bearer t", apikey: "public-key" });
  });

  it("surfaces client error messages but never server ones", async () => {
    respond({ error: "Seat already booked" }, 409);
    await expect(apiRequest(x)).rejects.toMatchObject({
      message: "Seat already booked",
      status: 409,
    });
    respond({ error: "relation trips missing" }, 500);
    const error = await apiRequest(x).catch((e: unknown) => e as Error);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as Error).message).not.toContain("relation");
  });

  it("normalizes malformed, network and timeout failures", async () => {
    respond("<html>");
    await expect(apiRequest(x)).rejects.toThrow(/unexpected response/i);
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("fetch failed"));
    await expect(apiRequest(x)).rejects.toThrow(/network/i);
    const timeout = Object.assign(new Error(), { name: "TimeoutError" });
    vi.spyOn(globalThis, "fetch").mockRejectedValue(timeout);
    await expect(apiRequest(x)).rejects.toThrow(/timed out/i);
  });
});
