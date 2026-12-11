// ClickBank purchase checks shared by the download and clickbank-ins functions.
// Netlify env: CLICKBANK_SECRET_KEY (ClickBank > Settings > My Site > Secret Key, up to 16 characters).
import { createHash, createDecipheriv, timingSafeEqual } from "node:crypto";
import { getStore } from "@netlify/blobs";

/** Thank-you page proof of purchase: cbpop = first 8 hex chars (uppercase) of SHA-256("secret|cbreceipt|time|item"). */
export function cbpopValid(secret, { cbreceipt, time, item, cbpop }) {
  if (!secret || !cbreceipt || !time || !item || !cbpop) return false;
  const expected = Buffer.from(createHash("sha256").update(`${secret}|${cbreceipt}|${time}|${item}`).digest("hex").slice(0, 8).toUpperCase());
  const given = Buffer.from(String(cbpop).toUpperCase());
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** Instant Notification (INS v6+): body {notification, iv}, both base64; AES-256-CBC with key = first 32 hex chars of SHA-1(secret). */
export function decryptIns(secret, body) {
  if (!body || typeof body.notification !== "string" || typeof body.iv !== "string") throw new Error("not an INS body");
  const key = Buffer.from(createHash("sha1").update(secret).digest("hex").slice(0, 32), "utf8");
  const decipher = createDecipheriv("aes-256-cbc", key, Buffer.from(body.iv, "base64"));
  decipher.setAutoPadding(false);
  const out = Buffer.concat([decipher.update(Buffer.from(body.notification, "base64")), decipher.final()]);
  let end = out.length;
  const pad = out[end - 1];
  if (pad > 0 && pad <= 16 && end >= pad && out.subarray(end - pad).every((b) => b === pad)) end -= pad; // PKCS#7
  while (end > 0 && out[end - 1] <= 32) end--; // ClickBank's PHP sample trims trailing null/control bytes
  return JSON.parse(out.subarray(0, end).toString("utf8"));
}

/** Orders recorded from Instant Notifications (Netlify Blobs). Tests swap in a Map-backed store. */
export function orders() {
  if (globalThis.__ORDERS_STORE__) return globalThis.__ORDERS_STORE__;
  const s = getStore({ name: "clickbank-orders", consistency: "strong" });
  return { get: (k) => s.get(k, { type: "json" }), set: (k, v) => s.setJSON(k, v) };
}

const GRANT = new Set(["SALE", "TEST_SALE", "BILL", "TEST_BILL"]);
const REVOKE = new Set(["RFND", "TEST_RFND", "CGBK", "INSF"]);

/** Saves a decrypted notification. Sales grant downloads; refunds and chargebacks take them away for good. */
export async function recordNotification(store, n) {
  const type = String(n.transactionType || "");
  const receipt = String(n.receipt || "");
  if (!receipt || !(GRANT.has(type) || REVOKE.has(type))) return "skipped";
  const items = (n.lineItems || []).map((li) => String(li.itemNo || "").toLowerCase()).filter(Boolean);
  const original = n.upsell && n.upsell.upsellOriginalReceipt ? String(n.upsell.upsellOriginalReceipt) : null;
  const prev = await store.get(`receipt/${receipt}`);
  const refunded = REVOKE.has(type) || Boolean(prev && prev.refunded); // a late retry of the sale never undoes a refund
  const at = new Date().toISOString();
  await store.set(`receipt/${receipt}`, { type, items, original, refunded, at });
  if (original && original !== receipt) {
    for (const it of items) await store.set(`upsell/${original}/${it}`, { receipt, refunded, at });
  }
  return refunded ? "revoked" : "recorded";
}

/** Which of a product's paid files this thank-you visit may download ([] when the purchase doesn't check out). */
export async function entitlements(store, secret, product, sale) {
  const cb = product.clickbank || {};
  if (!cb.front || !cbpopValid(secret, sale)) return [];
  if (String(sale.item).toLowerCase() !== String(cb.front).toLowerCase()) return [];
  const front = await store.get(`receipt/${sale.cbreceipt}`);
  const files = front && front.refunded ? [] : ["main"];
  if (cb.upsell) {
    const up = String(cb.upsell).toLowerCase();
    const viaFlow = await store.get(`upsell/${sale.cbreceipt}/${up}`);
    const sameReceipt = front && !front.refunded && front.items.includes(up);
    if ((viaFlow && !viaFlow.refunded) || sameReceipt) files.push("upsell");
  }
  return files;
}
