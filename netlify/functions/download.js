// Paid PDF downloads. The thank-you page passes ClickBank's thank-you parameters through to here.
//   GET ?p=<slug>&cbreceipt=..&time=..&item=..&cbpop=..          -> {files:[{kind,title,pages}]} this buyer may download
//   GET ?p=<slug>&f=main|upsell&cbreceipt=..&time=..&item=..&cbpop=..  -> the PDF itself
// The front PDF needs a valid cbpop for the product's front item. The upsell PDF also needs the upsell sale
// recorded by clickbank-ins.js. Refunds and chargebacks recorded there remove access.
// Paid PDFs are blocked as static files on Netlify (_redirects, written by scripts/build.py), so this is the only way in.
import { readFile } from "node:fs/promises";
import catalog from "../lib/catalog.js";
import { entitlements, orders } from "../lib/clickbank.js";

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

async function pdfBytes(slug, file) {
  try {
    return await readFile(new URL(`../../products/${slug}/${file}`, import.meta.url));
  } catch {
    return readFile(`${process.cwd()}/products/${slug}/${file}`);
  }
}

export default async (req) => {
  if (req.method !== "GET") return json({ error: "method_not_allowed" }, 405);
  const secret = process.env.CLICKBANK_SECRET_KEY;
  if (!secret) return json({ error: "not_configured" }, 503);
  const q = new URL(req.url).searchParams;
  const product = Object.hasOwn(catalog.products, q.get("p") || "") ? catalog.products[q.get("p")] : null;
  if (!product) return json({ error: "unknown_product" }, 404);
  const sale = { cbreceipt: q.get("cbreceipt") || "", time: q.get("time") || "", item: q.get("item") || "", cbpop: q.get("cbpop") || "" };
  const allowed = await entitlements(orders(), secret, product, sale);
  if (!allowed.length) return json({ error: "not_verified" }, 403);

  const want = q.get("f");
  if (!want) return json({ files: allowed.map((kind) => ({ kind, title: product.pdfs[kind].title, pages: product.pdfs[kind].pages })) });
  if (!allowed.includes(want)) return json({ error: "not_purchased" }, 403);
  const pdf = product.pdfs[want];
  let bytes;
  try {
    bytes = await pdfBytes(product.slug, pdf.file);
  } catch {
    console.error("download: missing file", product.slug, pdf.file);
    return json({ error: "file_missing" }, 500);
  }
  return new Response(bytes, {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="${pdf.file}"`,
      "cache-control": "private, no-store",
    },
  });
};
