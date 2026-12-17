import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Signed timestamp handed to the contact form when it loads. On submit we
 * check the signature and how long the visitor spent on the form, which
 * stops bots that post instantly (or post without loading the page at all).
 */
let fallbackSecret: string | undefined;

function secret() {
  if (process.env.FORM_SECRET) return process.env.FORM_SECRET;
  if (!fallbackSecret) {
    fallbackSecret = randomBytes(32).toString("hex");
    if (process.env.NODE_ENV === "production") {
      console.warn("[contact] FORM_SECRET is not set; using a temporary secret. Set it in your environment.");
    }
  }
  return fallbackSecret;
}

const sign = (value: string) => createHmac("sha256", secret()).update(value).digest("base64url");

export function issueFormToken() {
  const ts = Date.now().toString(36);
  return `${ts}.${sign(ts)}`;
}

export type TokenCheck = { ok: true; elapsedMs: number } | { ok: false; reason: "missing" | "invalid" };

export function verifyFormToken(token: unknown): TokenCheck {
  if (typeof token !== "string" || !token.includes(".")) return { ok: false, reason: "missing" };
  const [ts, sig] = token.split(".");
  const expected = Buffer.from(sign(ts));
  const given = Buffer.from(sig ?? "");
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
    return { ok: false, reason: "invalid" };
  }
  const issued = parseInt(ts, 36);
  if (!Number.isFinite(issued)) return { ok: false, reason: "invalid" };
  return { ok: true, elapsedMs: Date.now() - issued };
}
