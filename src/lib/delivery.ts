import "server-only";
import nodemailer from "nodemailer";
import { site } from "@/content/site";
import type { Enquiry } from "./enquiry";

/**
 * Sends a validated enquiry to every configured destination:
 *  - email via Gmail (GMAIL_USER + GMAIL_APP_PASSWORD)
 *  - optional CRM webhook (CRM_WEBHOOK_URL, JSON POST)
 *  - optional Slack incoming webhook (SLACK_WEBHOOK_URL)
 */

type Result = { channel: "email" | "crm" | "slack"; ok: boolean; error?: string };

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function subject(e: Enquiry) {
  return `New enquiry · ${e.typeLabel} · ${e.name}`;
}

function emailText(e: Enquiry, meta: { page?: string; submittedAt: string }) {
  const lines = e.fields.map((f) => `${f.label}:\n${f.value}\n`);
  if (e.service) lines.unshift(`Service page: ${e.service}\n`);
  return `${subject(e)}\n\n${lines.join("\n")}\n--\nSubmitted ${meta.submittedAt}${meta.page ? ` from ${meta.page}` : ""}`;
}

function emailHtml(e: Enquiry, meta: { page?: string; submittedAt: string }) {
  const rows = [
    ...(e.service ? [{ label: "Service page", value: e.service }] : []),
    ...e.fields,
  ]
    .map(
      (f) =>
        `<tr><td style="padding:10px 16px 10px 0;color:#53635b;font:13px/1.4 Arial,sans-serif;vertical-align:top;white-space:nowrap">${escapeHtml(f.label)}</td><td style="padding:10px 0;color:#0B1F17;font:15px/1.5 Arial,sans-serif;white-space:pre-wrap">${escapeHtml(f.value)}</td></tr>`,
    )
    .join("");
  return `<!doctype html><html><body style="margin:0;background:#F0F7F1;padding:32px">
<div style="max-width:640px;margin:0 auto;background:#fff;border-radius:16px;padding:32px">
<p style="margin:0 0 4px;font:12px Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#0B7A72">${escapeHtml(e.typeLabel)}</p>
<h1 style="margin:0 0 24px;font:400 28px Georgia,serif;color:#1C8442">New enquiry from ${escapeHtml(e.name)}</h1>
<table style="border-collapse:collapse;width:100%">${rows}</table>
<p style="margin:28px 0 0;font:12px Arial,sans-serif;color:#8a8984">Reply to this email to answer ${escapeHtml(e.name)} directly. Submitted ${escapeHtml(meta.submittedAt)}${meta.page ? ` · ${escapeHtml(meta.page)}` : ""}</p>
</div></body></html>`;
}

async function sendEmail(e: Enquiry, meta: { page?: string; submittedAt: string }): Promise<Result | null> {
  const user = process.env.GMAIL_USER || site.email;
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
  if (!pass) return null;

  try {
    const transport = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user, pass },
    });
    await transport.sendMail({
      from: { name: `${site.name} website`, address: user },
      to: process.env.CONTACT_TO || site.email,
      replyTo: { name: e.name, address: e.email },
      subject: subject(e),
      text: emailText(e, meta),
      html: emailHtml(e, meta),
    });
    return { channel: "email", ok: true };
  } catch (err) {
    return { channel: "email", ok: false, error: (err as Error).message };
  }
}

async function postJson(url: string, body: unknown, headers: Record<string, string> = {}) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
}

async function sendCrm(e: Enquiry, meta: { page?: string; submittedAt: string }): Promise<Result | null> {
  const url = process.env.CRM_WEBHOOK_URL;
  if (!url) return null;
  try {
    const token = process.env.CRM_WEBHOOK_TOKEN;
    await postJson(
      url,
      {
        source: site.url,
        type: e.type,
        typeLabel: e.typeLabel,
        name: e.name,
        email: e.email,
        service: e.service ?? null,
        fields: Object.fromEntries(e.fields.map((f) => [f.name, f.value])),
        submittedAt: meta.submittedAt,
        page: meta.page ?? null,
      },
      token ? { authorization: `Bearer ${token}` } : {},
    );
    return { channel: "crm", ok: true };
  } catch (err) {
    return { channel: "crm", ok: false, error: (err as Error).message };
  }
}

async function sendSlack(e: Enquiry): Promise<Result | null> {
  const url = process.env.SLACK_WEBHOOK_URL;
  if (!url) return null;
  const message = e.fields.find((f) => f.name === "message")?.value ?? "";
  const facts = e.fields.filter((f) => f.name !== "message").slice(0, 10);
  try {
    await postJson(url, {
      text: subject(e),
      blocks: [
        { type: "header", text: { type: "plain_text", text: `🌱 ${e.typeLabel} enquiry`, emoji: true } },
        {
          type: "section",
          fields: facts.map((f) => ({ type: "mrkdwn", text: `*${f.label}*\n${f.value.slice(0, 300)}` })),
        },
        ...(message ? [{ type: "section", text: { type: "mrkdwn", text: `>${message.slice(0, 2800).replace(/\n/g, "\n>")}` } }] : []),
        ...(e.service ? [{ type: "context", elements: [{ type: "mrkdwn", text: `From service page: ${e.service}` }] }] : []),
      ],
    });
    return { channel: "slack", ok: true };
  } catch (err) {
    return { channel: "slack", ok: false, error: (err as Error).message };
  }
}

export async function deliverEnquiry(e: Enquiry, page?: string) {
  const meta = {
    page,
    submittedAt: new Date().toLocaleString("en-IN", { timeZone: site.timezone, dateStyle: "medium", timeStyle: "short" }) + ` ${site.timezoneLabel}`,
  };
  const settled = await Promise.all([sendEmail(e, meta), sendCrm(e, meta), sendSlack(e)]);
  const results = settled.filter((r): r is Result => r !== null);

  for (const r of results) if (!r.ok) console.error(`[contact] ${r.channel} delivery failed: ${r.error}`);

  if (results.length === 0) {
    // Nothing configured: fine while developing, a problem in production.
    console.warn("[contact] No delivery channel configured. Enquiry:\n" + emailText(e, meta));
    return { delivered: process.env.NODE_ENV !== "production" };
  }
  return { delivered: results.some((r) => r.ok) };
}
