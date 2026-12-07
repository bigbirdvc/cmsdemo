// POST {product, segment, subject, body} -> sends now as a broadcast to that segment's tag in Kit (ConvertKit).
// DEMO until env KIT_API_SECRET + tag ids are set; the CMS then shows real send results.
export default async (req) => {
  const { product, segment, subject, body } = await req.json();
  if (!process.env.KIT_API_SECRET) return new Response(JSON.stringify({ demo: true }), { status: 503 });
  const tag = process.env[`KIT_TAG_${product.toUpperCase().replace(/-/g, "_")}_${segment.toUpperCase()}`];
  const r = await fetch("https://api.convertkit.com/v3/broadcasts", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ api_secret: process.env.KIT_API_SECRET, subject, content: body.replace(/\n/g, "<br>"), public: false, send_at: new Date().toISOString(), subscriber_filter: [{ all: [{ type: "tag", ids: [tag] }] }] }),
  });
  return new Response(await r.text(), { status: r.status });
};
