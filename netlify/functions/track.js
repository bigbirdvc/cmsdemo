// Receives tracking events from design/frame.js (sendBeacon). Public by design, so it only accepts small,
// well-formed events for known products and keeps a fixed set of short fields.
// Sales numbers must come from ClickBank (INS / API), never from these browser events.
// DEMO: logs only. Later: insert into Supabase with a service key kept in Netlify env (never in frame.js),
// with row-level security on so the public key can't read the events table.
import catalog from "../lib/catalog.js";

const short = (v, n) => (typeof v === "string" ? v.slice(0, n) : typeof v === "number" ? v : null);

export default async (req) => {
  if (req.method !== "POST") return new Response("method not allowed", { status: 405 });
  const raw = await req.text();
  if (raw.length > 2000) return new Response("too large", { status: 413 });
  let e;
  try {
    e = JSON.parse(raw);
  } catch {
    return new Response("bad json", { status: 400 });
  }
  if (!e || typeof e !== "object" || !Object.hasOwn(catalog.products, e.product) || !/^[a-z_]{1,40}$/.test(String(e.event))) {
    return new Response("bad event", { status: 400 });
  }
  const clean = {
    t: Date.now(), product: e.product, event: e.event, page: short(e.page, 20), source: short(e.source, 40),
    flow: short(e.flow, 20), variant: short(e.variant, 30), kind: short(e.kind, 20), price: typeof e.price === "number" ? e.price : null,
  };
  console.log("track", JSON.stringify(clean));
  return new Response("ok");
};
