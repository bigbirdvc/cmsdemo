// POST {product, segment, title, description, context} -> {subject, body}
// Live once deployed on Netlify with env ANTHROPIC_API_KEY set. On GitHub Pages the CMS falls back to "Copy request".
export default async (req) => {
  if (!process.env.ANTHROPIC_API_KEY) return new Response(JSON.stringify({ error: "no_api_key" }), { status: 503 });
  const { product, segment, title, description, context } = await req.json();
  const prompt = `You write marketing emails for "${product.name}", a low-priced PDF guide.
Segment: ${segment === "free" ? "people who joined via a free 1-page lead magnet (not buyers yet)" : "people who bought the guide"}.
Existing emails in this sequence (subjects): ${context.subjects.join(" | ")}.
Sales copy summary: ${context.summary}
Write ONE new email. Working title: "${title || "(none)"}". What the owner wants: ${description}
Rules: plain, warm, short (90-160 words), one idea, one link at most using merge tags {{first_name}}, {{sales_link}}, {{download_link}}, {{upsell_link}}, {{front_price}}, {{upsell_price}}. Only promise what the guide contains. No guaranteed results; health topics need "not medical advice". Sign off as "The ${product.name} team".
Reply as JSON only: {"subject": "...", "body": "..."}`;
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: "claude-sonnet-5-5", max_tokens: 1200, messages: [{ role: "user", content: prompt }] }),
  });
  const data = await r.json();
  const text = data.content?.[0]?.text || "{}";
  return new Response(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1), { headers: { "content-type": "application/json" } });
};
