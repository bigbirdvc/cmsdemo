"""Build everything: product pages (sales / upsell / thanks), copy.md per product, and the CMS (index.html).
Run: python3 scripts/build.py   (after make_pdfs.py and pull_stats.py)"""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]
products = json.loads((ROOT/"data/products.json").read_text())
config = json.loads((ROOT/"data/config.json").read_text())
stats = json.loads((ROOT/"data/stats.json").read_text())
emails = json.loads((ROOT/"data/emails.json").read_text())
def js(obj):  # JSON for inside <script> tags: "</" is escaped so no text in the data can close the tag
    return json.dumps(obj).replace("</", "<\\/")

PAGE = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><link rel="stylesheet" href="../../design/frame.css"></head>
<body data-page="{page}"><main></main>
<script>window.PRODUCT={product};window.CONFIG={config};</script>
<script src="../../design/frame.js"></script></body></html>
"""

SITE = config.get("site", {}).get("url", "https://bigbirdvc.github.io/cmsdemo").rstrip("/")
REFUND_DAYS = str(config.get("business", {}).get("refundDays", 60))
def share_image(p, out):
    """1200x630 social share image in the product's own sky + colours (used for og:image). Skipped if Pillow/fonts are missing."""
    try:
        from PIL import Image, ImageDraw, ImageFilter, ImageFont
        F = "/usr/share/fonts/truetype/google-fonts/ofl/"
        serif, sans = ImageFont.truetype(F+"crimsontext/CrimsonText-SemiBold.ttf", 76), ImageFont.truetype(F+"dmsans/DMSans[opsz,wght].ttf", 30)
        big = ImageFont.truetype(F+"crimsontext/CrimsonText-Bold.ttf", 96)
    except Exception as e:
        print("  share image skipped:", e); return
    pg = p["theme"].get("page", {}); col = pg.get("colors", {}); a = pg["sky"]["a"]; b = pg["sky"]["b"]
    hexrgb = lambda h: tuple(int(h[i:i+2], 16) for i in (1, 3, 5))
    W, H = 1200, 630; img = Image.new("RGB", (W, H)); d = ImageDraw.Draw(img)
    top, mid, low = map(hexrgb, a)
    for y in range(H):
        t = y / H; c = [int(top[i] + (mid[i]-top[i]) * min(1, t*2)) if t < .5 else int(mid[i] + (low[i]-mid[i]) * (t-.5)*2) for i in range(3)]
        d.line([(0, y), (W, y)], fill=tuple(c))
    pools = Image.new("RGBA", (W, H), (0, 0, 0, 0)); pd = ImageDraw.Draw(pools)
    for (x, y, r, h) in [(200, 120, 320, b[1]), (1000, 200, 360, b[2]), (650, 620, 380, col.get("acc2", b[0]))]:
        pd.ellipse([x-r, y-r, x+r, y+r], fill=hexrgb(h) + (110,))
    img.paste(pools.filter(ImageFilter.GaussianBlur(120)), (0, 0), pools.filter(ImageFilter.GaussianBlur(120)))
    d = ImageDraw.Draw(img); ink, acc = hexrgb(col.get("ink", "#ffffff")), hexrgb(col.get("acc", "#FFD66B"))
    def wrap(text, font, width):
        words, lines, cur = text.split(), [], ""
        for w in words:
            if d.textlength((cur + " " + w).strip(), font=font) <= width: cur = (cur + " " + w).strip()
            else: lines.append(cur); cur = w
        return lines + [cur]
    hl = next(iter(p["variants"].values()))["headline"]
    for scale in (1, .9, .8, .7, .62):  # shrink until title + headline end well above the button
        bf, sf = ImageFont.truetype(F+"crimsontext/CrimsonText-Bold.ttf", int(96*scale)), ImageFont.truetype(F+"crimsontext/CrimsonText-SemiBold.ttf", int(76*scale))
        tl, hls = wrap(p["name"], bf, 1060), wrap(hl, sf, 1040)
        if 70 + len(tl)*104*scale + 20 + len(hls)*82*scale <= H - 140: break
    y = 70
    for line in tl: d.text((W/2, y), line, font=bf, fill=acc, anchor="ma"); y += 104*scale
    y += 20
    for line in hls: d.text((W/2, y), line, font=sf, fill=ink, anchor="ma"); y += 82*scale
    fp = float((p.get("prices") or {}).get("front") or config["flow"]["frontPrice"])
    price = "Download Now: $" + (str(int(fp)) if fp == int(fp) else format(fp, ".2f"))
    d.rounded_rectangle([W/2-200, H-110, W/2+200, H-50], radius=30, fill=acc)
    d.text((W/2, H-80), price, font=sans, fill=hexrgb(col.get("btnInk", "#000000")), anchor="mm")
    img.save(out, optimize=True)

def seo_tags(p):
    v = next(iter(p["variants"].values())); desc = ((p.get("seo") or {}).get("description") or v.get("subhead") or v["headline"]).replace('"', "&quot;")  # optional per product: seo.description
    url = f'{SITE}/products/{p["slug"]}/'; title = f'{p["name"]} | {v["headline"]}'.replace('"', "&quot;")
    return (f'<meta name="description" content="{desc}">\n<link rel="canonical" href="{url}">\n'
            f'<meta property="og:type" content="product"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}">\n'
            f'<meta property="og:url" content="{url}"><meta property="og:image" content="{url}share.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">\n'
            f'<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{title}"><meta name="twitter:description" content="{desc}"><meta name="twitter:image" content="{url}share.png">\n')

CORE_LIKE = ("core", "cleantech")  # frames that share the core pipeline: core (soft products) and cleantech (survival, water, tech)
def core_skin(p):  # theme.page values -> the frame's skin for gift/upsell/thanks
    pg = p["theme"].get("page", {}); col = pg.get("colors", {}); a, b = pg["sky"]["a"], pg["sky"]["b"]
    rep = {"A0": a[0], "A1": a[1], "A2": a[2], "B0": b[0], "B1": b[1], "B2": b[2], "INK": col.get("ink", "#fff"), "INK2": col.get("ink2", "#eee"),
           "ACC": col.get("acc", "#FFD66B"), "ACC2": col.get("acc2", "#FF9FD0"), "CARD": col.get("card", "#190E48"), "BTNINK": col.get("btnInk", "#3A1C6B")}
    s = (ROOT/"design/templates"/(p["template"]+".skin.html")).read_text()
    for k, v in rep.items(): s = s.replace("{{"+k+"}}", v)
    return s
SAMPLE = json.loads((ROOT/"data/core_sample.json").read_text())  # lorem-ipsum product: the generic core frame, built to products/core-sample/
for p in products + [SAMPLE]:
    out = ROOT/"products"/p["slug"]; out.mkdir(parents=True, exist_ok=True)
    if p.get("template") in CORE_LIKE: share_image(p, out/"share.png")
    for page, file in [("sales", "index.html"), ("gift", "gift.html"), ("upsell", "upsell.html"), ("thanks", "thanks.html")]:
        html = PAGE.format(title=p["name"], page=page, product=js(p), config=js(config))
        if page == "gift" and p.get("template") in CORE_LIKE:  # core/cleantech gift page: same frame, minimal opt-in layout
            t = p["template"]; html = (ROOT/"design/templates"/(t+".html")).read_text().replace("{{TITLE}}", p["name"]+" — free gift").replace("{{PRODUCT}}", js(p)).replace("{{CONFIG}}", js(config)).replace(f'data-page="sales" data-template="{t}"', f'data-page="gift" data-template="{t}"', 1)
        elif page == "sales" and p.get("template"):  # custom sales-page design: design/templates/<template>.html
            html = (ROOT/"design/templates"/(p["template"]+".html")).read_text().replace("{{TITLE}}", p["name"]).replace("{{PRODUCT}}", js(p)).replace("{{CONFIG}}", js(config)).replace(f'<meta name="x-template" content="{p["template"]}">', f'<meta name="x-template" content="{p["template"]}">\n' + seo_tags(p), 1)
        elif p.get("template") in CORE_LIKE:
            html = html.replace(f'<body data-page="{page}">', f'<body data-page="{page}">' + core_skin(p), 1)
        elif p.get("template") and (ROOT/"design/templates"/(p["template"]+".skin.html")).exists():  # gift/upsell/thanks: core frame + the template's skin
            html = html.replace(f'<body data-page="{page}">', f'<body data-page="{page}">' + (ROOT/"design/templates"/(p["template"]+".skin.html")).read_text(), 1)
        (out/file).write_text(html.replace("{{REFUND_DAYS}}", REFUND_DAYS))
    for t in p.get("templatePreviews", []):  # extra sales-page designs to compare: products/<slug>/preview-<template>.html
        (out/f"preview-{t}.html").write_text((ROOT/"design/templates"/(t+".html")).read_text().replace("{{TITLE}}", p["name"]).replace("{{PRODUCT}}", js(p)).replace("{{CONFIG}}", js(config)))
    if p is SAMPLE: print("built core sample -> products/core-sample/"); continue
    md = [f"# {p['name']} — sales copy\n"]
    for v, c in p["variants"].items():
        name = next(x["name"] for x in config["copywriters"] if x["id"] == v)
        md += [f"\n## Variant: {v} (style of {name})\n", f"**Eyebrow:** {c['eyebrow']}\n", f"# {c['headline']}\n", f"*{c['subhead']}*\n",
               *[para + "\n" for para in c["body"]], *[f"- {b}" for b in c["bullets"]], f"\n**Close:** {c['close']}\n"]
        for i, s in enumerate(c.get("sections", []), 1):
            md += [f"\n### Section {i} · {s['type']} — {s.get('kicker','')} / {s.get('heading','')}\n", "```json", json.dumps({k: v for k, v in s.items() if k not in ('type','kicker','heading')}, indent=1, ensure_ascii=False), "```"]
    md += ["\n## Exit popup\n", f"**{p['popup']['headline']}** — {p['popup']['body']}\n", "\n## Upsell\n", f"**{p['upsell']['headline']}** — {p['upsell']['body']}\n", *[f"- {b}" for b in p["upsell"]["bullets"]]]
    (out/"copy.md").write_text("\n".join(md))
    print("built", p["slug"])

import re
fj = (ROOT/"design/frame.js").read_text()
motif_src = fj[fj.index("function motif("):fj.index("function scroller(")]
design = {"motifs": re.findall(r"^\s*,?(\w+):`", motif_src, re.M),
          "scrollers": sorted(set(re.findall(r"kind===\'([\w-]+)\'", fj[fj.index("function scroller("):])))}
for p in products:  # every product's own theme must exist in frame.js
    t = p["theme"]; bad = [m for m in t["motifs"] if m not in design["motifs"]] + ([t["scroller"]] if t["scroller"] not in design["scrollers"] else [])
    if bad: print("  WARNING:", p["slug"], "uses undefined motif/scroller:", bad)
# self-contained copies of every core-frame sales page (frame.js inlined): open anywhere, share, preview
(ROOT/"standalone").mkdir(exist_ok=True)
fjs = (ROOT/"design/frame.js").read_text()
for p in products + [SAMPLE]:
    if p.get("template") in CORE_LIKE:
        src = (ROOT/"products"/p["slug"]/"index.html").read_text()
        src = src.replace('<script src="../../design/frame.js"></script>', '<script>\n'+fjs+"\n</script>", 1)
        # links (upsell, thank-you, PDFs, video) resolve from the live product folder, so the file works anywhere
        # the base tag sends file links (upsell, PDFs) to the live site; this keeps "#" links scrolling in the page
        keep_hash = ('<script>document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest(\'a[href^="#"]\');'
                     'if(!a)return;var id=a.getAttribute("href").slice(1),t=id?document.getElementById(id):null;'
                     'e.preventDefault();if(t){t.scrollIntoView({behavior:"smooth"})}},true)</script>')
        src = src.replace("<head>", f'<head><base href="{SITE}/products/{p["slug"]}/">{keep_hash}', 1)
        (ROOT/"standalone"/(p["slug"]+".html")).write_text(src)
# legal pages shared by every product: legal/privacy.html and legal/terms.html, filled from config.business / config.clickbank
LEGAL = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · {name}</title><meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;700;800&display=swap" rel="stylesheet">
<style>
body{{margin:0;background:#FFF9EF;color:#2A1D55;font:400 17px/1.7 "Nunito",system-ui,sans-serif}}
.wrap{{max-width:760px;margin:0 auto;padding:40px 24px 80px}}
.brand{{font:800 .78rem/1 "Nunito",sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#7A6AA8;margin-bottom:30px}}
h1{{font:700 2.3rem/1.15 Georgia,"Times New Roman",serif;color:#4B2A9A;margin:0 0 6px}}
h2{{font:700 1.3rem/1.3 Georgia,"Times New Roman",serif;color:#4B2A9A;margin:34px 0 8px}}
h3{{font:800 .95rem/1.4 "Nunito",sans-serif;margin:18px 0 4px}}
.updated{{color:#7A6AA8;font-size:.9rem;margin:0 0 26px}}
a{{color:#6B3FB5}} ul{{padding-left:22px}} li{{margin-bottom:6px}}
footer{{border-top:1px solid #E7D9C2;margin-top:50px;padding-top:18px;font-size:.85rem;color:#7A6AA8}}
footer a{{margin-right:14px}}
</style></head><body><div class="wrap">
<div class="brand">{name}</div>
{body}
<footer>© {year} {name} · <a href="privacy.html">Privacy Policy</a><a href="terms.html">Terms &amp; Refund Policy</a><a href="mailto:{email}">Contact</a></footer>
</div></body></html>
"""
import datetime
B, K = config.get("business", {}), config.get("clickbank", {})
fill = {"NAME": B.get("name", ""), "EMAIL": B.get("supportEmail", ""), "ADDRESS": B.get("address", ""), "JURISDICTION": B.get("jurisdiction", ""),
        "REFUND_DAYS": REFUND_DAYS, "UPDATED": B.get("legalUpdated", ""), "EMAIL_PROVIDER": config["integrations"]["email"]["provider"],
        "CB_DISCLAIMER": K.get("disclaimer", ""), "CB_SUPPORT": K.get("orderSupportUrl", "https://www.clkbank.com"), "CB_BILLING": K.get("billingName", "CLKBANK*COM")}
(ROOT/"legal").mkdir(exist_ok=True)
for name, title in [("privacy", "Privacy Policy"), ("terms", "Terms of Service & Refund Policy")]:
    body = (ROOT/"design/legal"/(name+".html")).read_text()
    body = body[body.index("-->")+3:] if body.lstrip().startswith("<!--") else body
    for k, v in fill.items(): body = body.replace("{{"+k+"}}", v)
    (ROOT/"legal"/(name+".html")).write_text(LEGAL.format(title=title, name=fill["NAME"], email=fill["EMAIL"], year=datetime.date.today().year, body=body.strip()))
print("built legal -> legal/privacy.html, legal/terms.html")

cms = (ROOT/"cms/cms.html").read_text().replace("/*__DATA__*/null", js({"products": products, "config": config, "stats": stats, "emails": emails, "design": design}))
(ROOT/"index.html").write_text(cms); print("built CMS -> index.html")

# ---------------- Netlify: server-side product catalog + blocked paths ----------------
# netlify/lib/catalog.js: what the functions trust (names, prices, PDF files, ClickBank item numbers, email subjects).
# Functions never take these from the browser.
def money(n):
    n = float(n); return "$" + (str(int(n)) if n == int(n) else format(n, ".2f"))
catalog = {"vendor": config.get("clickbank", {}).get("vendor", ""), "products": {}}
for p in products:
    pr = p.get("prices") or {}
    active = [v for v in (p.get("activeVariants") or config["abTest"]["activeVariants"]) if v in p["variants"]] or list(p["variants"])
    v = p["variants"][active[0]]
    catalog["products"][p["slug"]] = {
        "slug": p["slug"], "name": p["name"],
        "prices": {"front": money(pr.get("front", config["flow"]["frontPrice"])), "upsell": money(pr.get("upsell", config["flow"]["upsellPrice"]))},
        "pdfs": {k: {"file": d["file"], "title": d["title"], "pages": d.get("pages", 1)} for k, d in p["pdfs"].items()},
        "clickbank": {k: str(x) for k, x in (p.get("clickbank") or {}).items() if x},
        "summary": v["headline"] + " — " + "; ".join(v.get("bullets", [])),
        "emails": {seg: [e["subject"] for e in emails.get(p["slug"], {}).get(seg, [])] for seg in ("free", "buyer")},
    }
(ROOT/"netlify/lib").mkdir(parents=True, exist_ok=True)
(ROOT/"netlify/lib/catalog.js").write_text("// Generated by scripts/build.py from data/products.json, data/config.json and data/emails.json. Do not edit.\n"
                                            "export default " + json.dumps(catalog, indent=1, ensure_ascii=False) + ";\n")
# _redirects: on Netlify, paid PDFs and source files answer 404 (GitHub Pages ignores this file).
# Paid PDFs are only served by netlify/functions/download.js after a ClickBank purchase check.
paid = [f'/products/{p["slug"]}/{p["pdfs"][k]["file"]}' for p in products for k in ("main", "upsell") if k in p.get("pdfs", {})]
private = ["/data/*", "/scripts/*", "/cms/*", "/netlify/*", "/.github/*", "/node_modules/*",
           "/netlify.toml", "/package.json", "/package-lock.json", "/.gitignore", "/_redirects"]
private += sorted("/" + str(f.relative_to(ROOT)) for f in list(ROOT.glob("*.md")) + list(ROOT.glob("products/**/*.md")))
w = max(len(x) for x in paid + private) + 2
(ROOT/"_redirects").write_text("# Generated by scripts/build.py. Do not edit. Netlify only: GitHub Pages ignores this file.\n"
                               "# Paid PDFs (served only by /.netlify/functions/download after a ClickBank purchase check)\n"
                               + "".join(f"{x.ljust(w)}/404.html  404!\n" for x in paid)
                               + "# Source and private files\n" + "".join(f"{x.ljust(w)}/404.html  404!\n" for x in private))
print(f"built netlify/lib/catalog.js and _redirects ({len(paid)} paid PDFs locked on Netlify)")
