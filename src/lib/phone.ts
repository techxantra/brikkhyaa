/**
 * Phone-number scrambling. The server turns the number into an unreadable
 * token; the browser decodes it only when the visitor clicks "Show number".
 * The plain number never appears in the HTML, so bots scraping pages for
 * phone numbers find nothing usable.
 */

export type ScrambledPhone = { k: string; p: string; w: string };

function xor(input: string, key: string) {
  let out = "";
  for (let i = 0; i < input.length; i++) {
    out += String.fromCharCode(input.charCodeAt(i) ^ key.charCodeAt(i % key.length));
  }
  return out;
}

const toBase64 = (s: string) =>
  typeof btoa === "function" ? btoa(s) : Buffer.from(s, "binary").toString("base64");
const fromBase64 = (s: string) =>
  typeof atob === "function" ? atob(s) : Buffer.from(s, "base64").toString("binary");

/** Server side: scramble the display number and the WhatsApp digits. */
export function scramblePhone(display: string, whatsappDigits: string): ScrambledPhone {
  const k = Math.random().toString(36).slice(2, 10);
  const enc = (v: string) => toBase64(xor(v.split("").reverse().join(""), k));
  return { k, p: enc(display), w: enc(whatsappDigits) };
}

/** Browser side: decode after the visitor asks to see the number. */
export function unscramble(value: string, key: string) {
  return xor(fromBase64(value), key).split("").reverse().join("");
}
