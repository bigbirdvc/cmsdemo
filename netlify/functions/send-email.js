// POST {product, segment, subject, body} -> sends now as a Kit (ConvertKit) broadcast to that segment's tag.
// Admin only (CMS login). Netlify env: CMS_PASSWORD, KIT_API_SECRET, and one numeric tag id per list:
//   KIT_TAG_<SLUG>_<SEGMENT>, e.g. KIT_TAG_MANIFESTATION_MINDSET_BUYER
// Without KIT_API_SECRET it answers 503 {demo:true} and the CMS shows a demo send.
import catalog from "../lib/catalog.js";
import { requireAdmin } from "../lib/admin.js";

const SEGMENTS = ["free", "buyer"];
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export default async (req) => {
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const denied = requireAdmin(req);
  if (denied) return denied;

  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "bad_json" }, 400);
  }
  const { product, segment, subject, body } = input || {};
  if (typeof product !== "string" || !Object.hasOwn(catalog.products, product) || !SEGMENTS.includes(segment)) {
    return json({ error: "unknown_product_or_segment" }, 400);
  }
  if (typeof subject !== "string" || !subject.trim() || subject.length > 200 || typeof body !== "string" || !body.trim() || body.length > 20000) {
    return json({ error: "bad_subject_or_body" }, 400);
  }
  if (!process.env.KIT_API_SECRET) return json({ demo: true }, 503);

  const tagVar = `KIT_TAG_${product.toUpperCase().replace(/-/g, "_")}_${segment.toUpperCase()}`;
  const tag = process.env[tagVar] || "";
  if (!/^\d+$/.test(tag)) return json({ error: "missing_kit_tag", set: tagVar }, 500); // never send to an unfiltered list

  const r = await fetch("https://api.convertkit.com/v3/broadcasts", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      api_secret: process.env.KIT_API_SECRET,
      subject: subject.trim(),
      content: esc(body).replace(/\n/g, "<br>"),
      public: false,
      send_at: new Date().toISOString(),
      subscriber_filter: [{ all: [{ type: "tag", ids: [Number(tag)] }] }],
    }),
  });
  return new Response(await r.text(), { status: r.status, headers: { "content-type": "application/json" } });
};
