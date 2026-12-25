// @vitest-environment node
import type { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { resolveVisitorIp } from "./resolve-visitor-ip";

const request = (headers: Record<string, string>) => ({ headers: new Headers(headers) }) as unknown as NextRequest;

afterEach(() => vi.unstubAllEnvs());

describe("resolveVisitorIp", () => {
  it("uses the visitor's address when nutrition-client vouches for it", () => {
    vi.stubEnv("REVALIDATE_SECRET", "shared");
    const headers = { "x-visitor-ip": "203.0.113.7", "x-proxy-secret": "shared", "x-forwarded-for": "198.51.100.1" };
    expect(resolveVisitorIp(request(headers))).toBe("203.0.113.7");
  });

  it("ignores an unvouched address, so a script cannot choose its own bucket", () => {
    vi.stubEnv("REVALIDATE_SECRET", "shared");
    const headers = { "x-visitor-ip": "203.0.113.7", "x-proxy-secret": "wrong!", "x-forwarded-for": "198.51.100.1" };
    expect(resolveVisitorIp(request(headers))).toBe("198.51.100.1");
  });

  it("behaves as before when no secret is configured", () => {
    vi.stubEnv("REVALIDATE_SECRET", "");
    expect(resolveVisitorIp(request({ "x-visitor-ip": "203.0.113.7", "x-proxy-secret": "" }))).toBe("unknown");
  });
});
