import { timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

/**
 * The address the rate limit counts by.
 *
 * Every submission arrives through nutrition-client's proxy, so this request's
 * own `x-forwarded-for` names nutrition-client's server, not the visitor.
 * Counting by it puts all visitors in one bucket: past the fifth submission in
 * an hour, real leads were dropped while the visitor was told "success".
 *
 * nutrition-client therefore sends the visitor's address in
 * `x-visitor-ip`, vouched for by the secret the two apps already share. The
 * endpoint is public, so an unvouched value is ignored — otherwise a script
 * could pick a new address per request and never be limited.
 */
export function resolveVisitorIp(request: NextRequest): string {
  const visitorIp = request.headers.get("x-visitor-ip")?.trim();
  if (visitorIp && isFromNutritionClient(request)) return visitorIp;

  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

function isFromNutritionClient(request: NextRequest): boolean {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) return false;

  const given = Buffer.from(request.headers.get("x-proxy-secret") ?? "");
  const expected = Buffer.from(secret);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
