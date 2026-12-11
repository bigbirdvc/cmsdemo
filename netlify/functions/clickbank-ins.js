// ClickBank Instant Notification (INS) endpoint. Set it in ClickBank > Settings > My Site > Advanced Tools:
//   https://<your-site>/.netlify/functions/clickbank-ins   (version 6.0 or later, same Secret Key as CLICKBANK_SECRET_KEY)
// Every notification is decrypted with the secret key, so a forged post can't record a sale.
// Sales (and upsells) are stored for download.js; refunds and chargebacks remove download access.
import catalog from "../lib/catalog.js";
import { decryptIns, orders, recordNotification } from "../lib/clickbank.js";

export default async (req) => {
  if (req.method !== "POST") return new Response("method not allowed", { status: 405 });
  const secret = process.env.CLICKBANK_SECRET_KEY;
  if (!secret) return new Response("not configured", { status: 503 });
  const raw = await req.text();
  if (raw.length > 100_000) return new Response("too large", { status: 413 });

  let n;
  try {
    n = decryptIns(secret, JSON.parse(raw));
  } catch {
    return new Response("bad notification", { status: 400 });
  }
  if (catalog.vendor && String(n.vendor || "").toLowerCase() !== catalog.vendor.toLowerCase()) {
    return new Response("ignored: other vendor"); // 200, so ClickBank doesn't retry
  }
  const result = await recordNotification(orders(), n);
  console.log("clickbank-ins", n.transactionType, n.receipt, result);
  return new Response("ok");
};
