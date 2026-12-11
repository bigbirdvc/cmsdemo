"""Daily stats pull (runs every 24h via .github/workflows/daily-stats.yml).
DEMO MODE: generates realistic fake stats. Later, replace each fake_* function with a real API call:
  - traffic/sources  -> PostHog or Google Analytics (events sent by design/frame.js -> netlify/functions/track.js)
  - sales/upsells    -> ClickBank Analytics API / IPN records
  - email            -> Kit (ConvertKit) API
Output: data/stats.json  (30 days, per product, per copy variant, per traffic source)"""
import json, random, datetime, pathlib, hashlib
ROOT = pathlib.Path(__file__).resolve().parents[1]
SOURCES = ["facebook", "tiktok", "google", "email", "affiliate", "direct"]

def seeded(*k): return random.Random(int(hashlib.md5("|".join(map(str, k)).encode()).hexdigest()[:8], 16))

def fake_day(slug, variant, day, base, conv, i):
    r = seeded(slug, variant, day)
    rows = {}
    for s in SOURCES:
        w = {"facebook": .32, "tiktok": .22, "google": .16, "email": .1, "affiliate": .14, "direct": .06}[s]
        visits = int(base * w * (1 + i/60) * r.uniform(.7, 1.3))
        cr = conv * {"email": 1.8, "affiliate": 1.2, "google": 1.1}.get(s, 1) * r.uniform(.75, 1.25)
        sales = sum(1 for _ in range(visits) if r.random() < cr)
        ups = sum(1 for _ in range(sales) if r.random() < .27)
        popups = int(visits * .35); subs = int(popups * r.uniform(.12, .2))
        rows[s] = dict(visits=visits, sales=sales, upsells=ups, popup_views=popups, email_signups=subs)
    return rows

REAL_KEYS = ("CLICKBANK_API_KEY", "KIT_API_KEY", "KIT_API_SECRET", "POSTHOG_KEY")

def guard_public_repo():
    """Real stats (sales, revenue, list sizes) are committed to data/stats.json and index.html.
    Refuse to write them while the repo is public. The workflow sets REPO_PRIVATE from the GitHub API."""
    import os, sys
    if any(os.environ.get(k) for k in REAL_KEYS) and os.environ.get("REPO_PRIVATE") != "true":
        sys.exit("Refusing to pull real stats: the repo is public, so they would be published. Make it private first.")

def main():
    guard_public_repo()
    products = json.loads((ROOT/"data/products.json").read_text())
    cfg = json.loads((ROOT/"data/config.json").read_text())
    fp, up = cfg["flow"]["frontPrice"], cfg["flow"]["upsellPrice"]
    today = datetime.date.today()
    out = {"pulled_at": datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None).isoformat(timespec="minutes") + "Z", "mode": "demo", "prices": {"front": fp, "upsell": up}, "products": {}}
    for pi, p in enumerate(products):
        days = []
        for i in range(30):
            d = (today - datetime.timedelta(days=29 - i)).isoformat()
            entry = {"date": d, "variants": {}}
            for vi, v in enumerate(p["variants"]):
                entry["variants"][v] = fake_day(p["slug"], v, d, base=[260, 190][pi % 2], conv=[.031, .024][vi % 2] + pi * .004, i=i)
            days.append(entry)
        r = seeded(p["slug"], "email")
        email = {"list_size": r.randint(1800, 2600), "open_rate": round(r.uniform(.34, .46), 3), "click_rate": round(r.uniform(.04, .08), 3),
                 "unsub_rate": round(r.uniform(.002, .006), 4), "delivery_emails_sent": None}
        # flow comparison (demo): gift-first opts in far more people, sells a bit less per visitor up front, more later by email
        flows = {}
        for f, (optin, cr, later) in {"sales-first": (.12, .031, .006), "gift-first": (.38, .024, .014)}.items():
            rr = seeded(p["slug"], f); v = rr.randint(9000, 11000)
            s1 = int(v * cr * rr.uniform(.9, 1.1)); s2 = int(v * optin * later * 10 * rr.uniform(.9, 1.1))
            flows[f] = {"visits": v, "optins": int(v * optin * rr.uniform(.9, 1.1)), "sales_now": s1, "sales_email": s2, "upsells": int((s1 + s2) * .27)}
        pr = p.get("prices") or {}
        out["products"][p["slug"]] = {"days": days, "email": email, "flows": flows, "prices": {"front": pr.get("front", fp), "upsell": pr.get("upsell", up)}}
    (ROOT/"data/stats.json").write_text(json.dumps(out))
    print("stats pulled (demo) ->", out["pulled_at"])

if __name__ == "__main__": main()
