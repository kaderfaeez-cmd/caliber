import { describe, it, expect, beforeEach } from "vitest";
import { rateLimit, _resetRateLimit, clientKey } from "../ratelimit";

beforeEach(() => _resetRateLimit());

describe("rateLimit", () => {
  it("allows up to the limit within a window", () => {
    const t = 1000;
    expect(rateLimit("ip", 3, 60_000, t).allowed).toBe(true);
    expect(rateLimit("ip", 3, 60_000, t).allowed).toBe(true);
    const third = rateLimit("ip", 3, 60_000, t);
    expect(third.allowed).toBe(true);
    expect(third.remaining).toBe(0);
  });

  it("blocks once the limit is exceeded", () => {
    rateLimit("ip", 1, 60_000, 1000);
    expect(rateLimit("ip", 1, 60_000, 1000).allowed).toBe(false);
  });

  it("resets after the window elapses", () => {
    rateLimit("ip", 1, 60_000, 1000);
    expect(rateLimit("ip", 1, 60_000, 1000).allowed).toBe(false);
    expect(rateLimit("ip", 1, 60_000, 62_000).allowed).toBe(true);
  });

  it("tracks keys independently", () => {
    rateLimit("a", 1, 60_000, 1000);
    expect(rateLimit("b", 1, 60_000, 1000).allowed).toBe(true);
  });
});

describe("clientKey", () => {
  it("uses the first x-forwarded-for entry", () => {
    const h = new Headers({ "x-forwarded-for": "1.2.3.4, 5.6.7.8" });
    expect(clientKey(h)).toBe("1.2.3.4");
  });

  it("falls back to anonymous when absent", () => {
    expect(clientKey(new Headers())).toBe("anonymous");
  });
});
