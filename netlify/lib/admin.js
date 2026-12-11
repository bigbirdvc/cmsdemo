// Admin check for the CMS-only functions (send-email, draft-email).
// The CMS page itself is behind the same login (netlify/edge-functions/cms-auth.js), so the browser
// already sends these credentials with every CMS request. Fails closed: no password set = locked.
// Netlify env: CMS_PASSWORD (16+ characters, use a password manager), optional CMS_USER (default "admin").
import { createHash, timingSafeEqual } from "node:crypto";

const sha = (s) => createHash("sha256").update(String(s)).digest();
const json = (obj, status, headers = {}) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json", "cache-control": "no-store", ...headers } });

/** Returns null when the request carries the admin login, otherwise the Response to send back. */
export function requireAdmin(req) {
  const pass = process.env.CMS_PASSWORD || "";
  const user = process.env.CMS_USER || "admin";
  if (pass.length < 16) return json({ error: "admin_password_not_set" }, 503);
  const header = req.headers.get("authorization") || "";
  const given = header.startsWith("Basic ") ? Buffer.from(header.slice(6), "base64").toString("utf8") : "";
  if (given && timingSafeEqual(sha(given), sha(`${user}:${pass}`))) return null;
  return json({ error: "login_required" }, 401, { "www-authenticate": 'Basic realm="Salespage CMS", charset="UTF-8"' });
}
