import { NextResponse, type NextRequest } from "next/server";
import { spamRules } from "@/content/contact";
import { deliverEnquiry } from "@/lib/delivery";
import { validateEnquiry } from "@/lib/enquiry";
import { issueFormToken, verifyFormToken } from "@/lib/form-token";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HONEYPOT_FIELD = "website";
const MAX_BODY_BYTES = 20_000;

const noStore = { "cache-control": "no-store" };

function clientIp(req: NextRequest) {
  const fwd = req.headers.get("x-forwarded-for");
  return fwd?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

/** The form calls this on load to get its signed timing token. */
export function GET() {
  return NextResponse.json({ token: issueFormToken() }, { headers: noStore });
}

export async function POST(req: NextRequest) {
  const fail = (status: number, code: string, extra: Record<string, unknown> = {}) =>
    NextResponse.json({ ok: false, code, ...extra }, { status, headers: noStore });

  const length = Number(req.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) return fail(413, "too_large");

  let body: Record<string, unknown>;
  try {
    const text = await req.text();
    if (text.length > MAX_BODY_BYTES) return fail(413, "too_large");
    body = JSON.parse(text);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("bad body");
  } catch {
    return fail(400, "bad_request");
  }

  // 1. Honeypot: real visitors never see this field. Pretend success so bots move on.
  if (typeof body[HONEYPOT_FIELD] === "string" && body[HONEYPOT_FIELD].trim() !== "") {
    return NextResponse.json({ ok: true }, { headers: noStore });
  }

  // 2. Rate limit: N enquiries per visitor per window.
  const limit = rateLimit(
    `contact:${clientIp(req)}`,
    spamRules.rateLimitCount,
    spamRules.rateLimitWindowMinutes * 60_000,
  );
  if (!limit.ok) {
    return NextResponse.json(
      { ok: false, code: "rate_limited", retryAfter: limit.retryAfter },
      { status: 429, headers: { ...noStore, "retry-after": String(limit.retryAfter) } },
    );
  }

  // 3. Timing: forms sent too fast (or without loading the page) are rejected.
  const token = verifyFormToken(body.token);
  if (!token.ok) return fail(400, "expired");
  if (token.elapsedMs < spamRules.minFillSeconds * 1000) return fail(400, "too_fast");
  if (token.elapsedMs > spamRules.maxFormAgeHours * 3_600_000) return fail(400, "expired");

  // 4. Validate against the field list in src/content/contact.ts.
  const result = validateEnquiry(body);
  if (!result.ok) return fail(422, "invalid", { errors: result.errors });

  // 5. Deliver: email + optional CRM / Slack copies.
  const page = typeof body.page === "string" ? body.page.slice(0, 200) : undefined;
  const { delivered } = await deliverEnquiry(result.enquiry, page);
  if (!delivered) return fail(502, "delivery_failed");

  return NextResponse.json({ ok: true }, { headers: noStore });
}
