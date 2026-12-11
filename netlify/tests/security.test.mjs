// Tests for the launch security fixes (2026-12-11). Run from the repo root: npm install && npm test
import test from "node:test";
import assert from "node:assert/strict";
import { createHash, createCipheriv, randomBytes } from "node:crypto";

const R = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const memStore = () => { const m = new Map(); return { m, get: async (k) => m.get(k) ?? null, set: async (k, v) => void m.set(k, structuredClone(v)) }; };
globalThis.__ORDERS_STORE__ = memStore();
globalThis.Netlify = { env: { get: (k) => process.env[k] } };

const catalog = (await import(`${R}/lib/catalog.js`)).default;
const cb = await import(`${R}/lib/clickbank.js`);
const download = (await import(`${R}/functions/download.js`)).default;
const ins = (await import(`${R}/functions/clickbank-ins.js`)).default;
const send = (await import(`${R}/functions/send-email.js`)).default;
const draft = (await import(`${R}/functions/draft-email.js`)).default;
const track = (await import(`${R}/functions/track.js`)).default;
const edge = (await import(`${R}/edge-functions/cms-auth.js`)).default;

const SECRET = "MYSECRETKEY12345";
const SLUG = "manifestation-mindset";
catalog.vendor = "danvendor";
catalog.products[SLUG].clickbank = { front: "dawn", upsell: "dawnwb" };
const pop = (r, t, i, s = SECRET) => createHash("sha256").update(`${s}|${r}|${t}|${i}`).digest("hex").slice(0, 8).toUpperCase();
const encIns = (obj, { zeroPad = false } = {}) => {
  const key = Buffer.from(createHash("sha1").update(SECRET).digest("hex").slice(0, 32), "utf8"), iv = randomBytes(16);
  let plain = Buffer.from(JSON.stringify(obj));
  const c = createCipheriv("aes-256-cbc", key, iv);
  if (zeroPad) { c.setAutoPadding(false); plain = Buffer.concat([plain, Buffer.alloc((16 - (plain.length % 16)) % 16)]); }
  return JSON.stringify({ notification: Buffer.concat([c.update(plain), c.final()]).toString("base64"), iv: iv.toString("base64") });
};
const basic = (u, p) => "Basic " + Buffer.from(`${u}:${p}`).toString("base64");
const dl = (q) => download(new Request("https://x.test/.netlify/functions/download?" + new URLSearchParams(q)));
const sale = (r, i = "dawn", t = "1765400000") => ({ p: SLUG, cbreceipt: r, time: t, item: i, cbpop: pop(r, t, i) });

test("cbpop: matches ClickBank's formula and rejects tampering", () => {
  const s = { cbreceipt: "ABC123", time: "1765400000", item: "dawn" };
  assert.ok(cb.cbpopValid(SECRET, { ...s, cbpop: pop("ABC123", "1765400000", "dawn") }));
  assert.ok(cb.cbpopValid(SECRET, { ...s, cbpop: pop("ABC123", "1765400000", "dawn").toLowerCase() }));
  assert.ok(!cb.cbpopValid(SECRET, { ...s, item: "dawnwb", cbpop: pop("ABC123", "1765400000", "dawn") }));
  assert.ok(!cb.cbpopValid(SECRET, { ...s, cbpop: "DEADBEEF" }));
  assert.ok(!cb.cbpopValid(SECRET, { ...s, cbpop: "" }));
  assert.ok(!cb.cbpopValid("", { ...s, cbpop: pop("ABC123", "1765400000", "dawn", "") }));
});

test("INS decrypt: PKCS#7 and zero padding", () => {
  const n = { transactionType: "SALE", receipt: "R1", vendor: "danvendor", lineItems: [{ itemNo: "dawn" }] };
  assert.deepEqual(cb.decryptIns(SECRET, JSON.parse(encIns(n))), n);
  assert.deepEqual(cb.decryptIns(SECRET, JSON.parse(encIns(n, { zeroPad: true }))), n);
  assert.throws(() => cb.decryptIns("WRONGKEY", JSON.parse(encIns(n))));
});

test("download: no secret key set = closed", async () => {
  delete process.env.CLICKBANK_SECRET_KEY;
  assert.equal((await dl(sale("R0"))).status, 503);
});

test("download: fake or missing proof of purchase is refused", async () => {
  process.env.CLICKBANK_SECRET_KEY = SECRET;
  assert.equal((await dl({ p: SLUG, f: "main" })).status, 403);                                       // ?u=1-style guess
  assert.equal((await dl({ ...sale("R2"), cbpop: "12345678", f: "main" })).status, 403);              // forged cbpop
  assert.equal((await dl({ ...sale("R2", "otheritem"), f: "main" })).status, 403);                    // valid pop for a different item
  assert.equal((await dl({ ...sale("R2"), p: "weight-loss-mindset", f: "main" })).status, 403);       // product without item numbers
  assert.equal((await dl({ ...sale("R2"), p: "../../etc" })).status, 404);                            // unknown product
  assert.equal((await dl({ ...sale("R2"), p: "__proto__" })).status, 404);
});

test("download: real buyer gets the main PDF, not the upsell", async () => {
  const list = await (await dl(sale("R3"))).json();
  assert.deepEqual(list.files.map((f) => f.kind), ["main"]);
  const r = await dl({ ...sale("R3"), f: "main" });
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("content-type"), "application/pdf");
  assert.equal(Buffer.from(await r.arrayBuffer()).subarray(0, 5).toString(), "%PDF-");
  assert.equal((await dl({ ...sale("R3"), f: "upsell" })).status, 403);
  assert.equal((await dl({ ...sale("R3"), f: "free" })).status, 403);
});

test("INS: forged posts are rejected, other vendors ignored", async () => {
  const post = (body) => ins(new Request("https://x.test/.netlify/functions/clickbank-ins", { method: "POST", body }));
  assert.equal((await post(JSON.stringify({ transactionType: "SALE", receipt: "R4U" }))).status, 400);
  assert.equal((await post("not json")).status, 400);
  await post(encIns({ transactionType: "SALE", receipt: "X1", vendor: "someoneelse", lineItems: [{ itemNo: "dawnwb" }], upsell: { upsellOriginalReceipt: "R4" } }));
  assert.equal(globalThis.__ORDERS_STORE__.m.has("upsell/R4/dawnwb"), false);
  assert.equal((await ins(new Request("https://x.test/", { method: "GET" }))).status, 405);
});

test("INS + download: upsell unlocks after its sale notice; refunds take access away", async () => {
  const post = (n) => ins(new Request("https://x.test/.netlify/functions/clickbank-ins", { method: "POST", body: encIns(n) }));
  assert.equal((await post({ transactionType: "SALE", receipt: "R5", vendor: "DanVendor", lineItems: [{ itemNo: "DAWN" }] })).status, 200);
  assert.equal((await post({ transactionType: "SALE", receipt: "R5U", vendor: "danvendor", lineItems: [{ itemNo: "dawnwb", lineItemType: "UPSELL" }], upsell: { upsellOriginalReceipt: "R5" } })).status, 200);
  let files = (await (await dl(sale("R5"))).json()).files.map((f) => f.kind);
  assert.deepEqual(files, ["main", "upsell"]);
  assert.equal((await dl({ ...sale("R5"), f: "upsell" })).status, 200);
  await post({ transactionType: "RFND", receipt: "R5U", vendor: "danvendor", lineItems: [{ itemNo: "dawnwb" }], upsell: { upsellOriginalReceipt: "R5" } });
  files = (await (await dl(sale("R5"))).json()).files.map((f) => f.kind);
  assert.deepEqual(files, ["main"]);
  await post({ transactionType: "SALE", receipt: "R5U", vendor: "danvendor", lineItems: [{ itemNo: "dawnwb" }], upsell: { upsellOriginalReceipt: "R5" } }); // late retry
  assert.deepEqual((await (await dl(sale("R5"))).json()).files.map((f) => f.kind), ["main"]);
  await post({ transactionType: "CGBK", receipt: "R5", vendor: "danvendor", lineItems: [{ itemNo: "dawn" }] });
  assert.equal((await dl(sale("R5"))).status, 403);
});

test("CMS functions: closed without a password, 401 without login", async () => {
  const body = JSON.stringify({ product: SLUG, segment: "buyer", subject: "Hi", body: "Hello" });
  const req = (auth) => new Request("https://x.test/f", { method: "POST", body, headers: auth ? { authorization: auth } : {} });
  delete process.env.CMS_PASSWORD;
  assert.equal((await send(req())).status, 503);
  process.env.CMS_PASSWORD = "short";
  assert.equal((await send(req(basic("admin", "short")))).status, 503); // too short to be allowed
  process.env.CMS_PASSWORD = "correct-horse-battery-staple";
  for (const fn of [send, draft]) {
    assert.equal((await fn(req())).status, 401);
    assert.equal((await fn(req(basic("admin", "wrong-password-xxxxxxxx")))).status, 401);
    assert.equal((await fn(req(basic("other", "correct-horse-battery-staple")))).status, 401);
    assert.match((await fn(req())).headers.get("www-authenticate"), /Basic realm/);
  }
});

test("send-email: validates input, demo without Kit, never sends without a tag", async () => {
  const A = basic("admin", "correct-horse-battery-staple");
  const call = (b) => send(new Request("https://x.test/f", { method: "POST", body: JSON.stringify(b), headers: { authorization: A } }));
  const ok = { product: SLUG, segment: "buyer", subject: "Hi", body: "Hello <script>x</script>\nthere" };
  assert.equal((await call({ ...ok, product: "nope" })).status, 400);
  assert.equal((await call({ ...ok, segment: "everyone" })).status, 400);
  assert.equal((await call({ ...ok, subject: "x".repeat(201) })).status, 400);
  delete process.env.KIT_API_SECRET;
  assert.equal((await call(ok)).status, 503);
  process.env.KIT_API_SECRET = "kit";
  let sent = null; const realFetch = globalThis.fetch;
  globalThis.fetch = async (u, o) => { sent = JSON.parse(o.body); return new Response("{}", { status: 201 }); };
  try {
    delete process.env.KIT_TAG_MANIFESTATION_MINDSET_BUYER;
    const r = await call(ok);
    assert.equal(r.status, 500); assert.equal(sent, null);
    process.env.KIT_TAG_MANIFESTATION_MINDSET_BUYER = "123";
    assert.equal((await call(ok)).status, 201);
    assert.deepEqual(sent.subscriber_filter, [{ all: [{ type: "tag", ids: [123] }] }]);
    assert.equal(sent.content, "Hello &lt;script&gt;x&lt;/script&gt;<br>there");
  } finally { globalThis.fetch = realFetch; }
});

test("draft-email: product comes from the repo, inputs capped", async () => {
  const A = basic("admin", "correct-horse-battery-staple");
  const call = (b) => draft(new Request("https://x.test/f", { method: "POST", body: JSON.stringify(b), headers: { authorization: A } }));
  process.env.ANTHROPIC_API_KEY = "k";
  let prompt = ""; const realFetch = globalThis.fetch;
  globalThis.fetch = async (u, o) => { prompt = JSON.parse(o.body).messages[0].content; return new Response(JSON.stringify({ content: [{ text: 'Sure: {"subject":"S","body":"B"}' }] })); };
  try {
    assert.equal((await call({ product: SLUG, segment: "free", description: "x".repeat(2001) })).status, 400);
    assert.equal((await call({ product: { name: "EVIL", slug: "nope" }, segment: "free", description: "hi" })).status, 400);
    const r = await call({ product: { name: "EVIL NAME", slug: SLUG }, segment: "free", description: "Remind them about the free letter", context: { summary: "INJECTED" } });
    assert.deepEqual(await r.json(), { subject: "S", body: "B" });
    assert.ok(prompt.includes(catalog.products[SLUG].name) && !prompt.includes("EVIL") && !prompt.includes("INJECTED"));
  } finally { globalThis.fetch = realFetch; }
});

test("track: rejects junk and oversized events", async () => {
  const t = (b) => track(new Request("https://x.test/f", { method: "POST", body: typeof b === "string" ? b : JSON.stringify(b) }));
  assert.equal((await t({ product: SLUG, event: "view", page: "sales" })).status, 200);
  assert.equal((await t({ product: "nope", event: "view" })).status, 400);
  assert.equal((await t({ product: SLUG, event: "<script>" })).status, 400);
  assert.equal((await t("x".repeat(3000))).status, 413);
});

test("edge: CMS page needs the password; fails closed", async () => {
  const req = (auth) => new Request("https://x.test/", { headers: auth ? { authorization: auth } : {} });
  delete process.env.CMS_PASSWORD;
  assert.equal((await edge(req(basic("admin", "")))).status, 503);
  process.env.CMS_PASSWORD = "correct-horse-battery-staple";
  assert.equal((await edge(req())).status, 401);
  assert.equal((await edge(req(basic("admin", "nope")))).status, 401);
  assert.equal((await edge(req("Basic !!!notbase64")))?.status, 401);
  assert.equal(await edge(req(basic("admin", "correct-horse-battery-staple"))), undefined); // passes through to the page
  process.env.CMS_USER = "dan";
  assert.equal((await edge(req(basic("admin", "correct-horse-battery-staple")))).status, 401);
  assert.equal(await edge(req(basic("dan", "correct-horse-battery-staple"))), undefined);
  delete process.env.CMS_USER;
});
