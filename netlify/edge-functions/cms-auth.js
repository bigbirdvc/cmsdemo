// Password for the CMS dashboard (the site root, index.html). Sales pages, legal pages and gift PDFs stay public.
// Netlify env: CMS_PASSWORD (16+ characters, use a password manager), optional CMS_USER (default "admin").
// Fails closed: without a password set, the dashboard is locked for everyone.
// The browser keeps the login for the whole site, so the CMS's calls to send-email / draft-email carry it too.
const enc = new TextEncoder();
async function same(a, b) {
  const [x, y] = await Promise.all([crypto.subtle.digest("SHA-256", enc.encode(a)), crypto.subtle.digest("SHA-256", enc.encode(b))]);
  const u = new Uint8Array(x), v = new Uint8Array(y);
  let diff = 0;
  for (let i = 0; i < u.length; i++) diff |= u[i] ^ v[i];
  return diff === 0;
}
function decodeBasic(header) {
  if (!header.startsWith("Basic ")) return "";
  try {
    return new TextDecoder().decode(Uint8Array.from(atob(header.slice(6)), (c) => c.charCodeAt(0)));
  } catch {
    return "";
  }
}

export default async (request) => {
  const pass = Netlify.env.get("CMS_PASSWORD") || "";
  const user = Netlify.env.get("CMS_USER") || "admin";
  const noStore = { "cache-control": "no-store", "content-type": "text/plain; charset=utf-8" };
  if (pass.length < 16) {
    return new Response("CMS locked: set CMS_PASSWORD (16+ characters) in Netlify > Site configuration > Environment variables.", { status: 503, headers: noStore });
  }
  const given = decodeBasic(request.headers.get("authorization") || "");
  if (given && (await same(given, `${user}:${pass}`))) return; // logged in: serve the page
  return new Response("Login required", { status: 401, headers: { ...noStore, "www-authenticate": 'Basic realm="Salespage CMS", charset="UTF-8"' } });
};

export const config = { path: ["/", "/index.html"] };
