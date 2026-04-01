import { headers } from "next/headers";

const FALLBACK_IP = "127.0.0.1";

function sanitizeSegment(value: string) {
  return value.replace(/[^a-zA-Z0-9:_-]/g, "").slice(0, 120);
}

export async function getRequestFingerprint(extraSegments: Array<string | number | undefined> = []) {
  const headerStore = await headers();
  const forwardedFor = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = headerStore.get("x-real-ip")?.trim();
  const cfIp = headerStore.get("cf-connecting-ip")?.trim();
  const ip = forwardedFor || realIp || cfIp || FALLBACK_IP;

  return [ip, ...extraSegments]
    .filter((segment): segment is string | number => segment !== undefined && segment !== null && segment !== "")
    .map((segment) => sanitizeSegment(String(segment)))
    .join(":");
}
