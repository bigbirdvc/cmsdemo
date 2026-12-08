"""Build everything: product pages (sales / upsell / thanks), copy.md per product, and the CMS (index.html).
Run: python3 scripts/build.py   (after make_pdfs.py and pull_stats.py)"""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]
products = json.loads((ROOT/"data/products.json").read_text())
config = json.loads((ROOT/"data/config.json").read_text())
stats = json.loads((ROOT/"data/stats.json").read_text())
emails = json.loads((ROOT/"data/emails.json").read_text())

PAGE = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><link rel="stylesheet" href="../../design/frame.css"></head>
<body data-page="{page}"><main></main>
<script>window.PRODUCT={product};window.CONFIG={config};</script>
<script src="../../design/frame.js"></script></body></html>
"""
def core_skin(p):  # theme.page values -> the core skin for gift/upsell/thanks
    pg = p["theme"].get("page", {}); col = pg.get("colors", {}); a, b = pg["sky"]["a"], pg["sky"]["b"]
    rep = {"A0": a[0], "A1": a[1], "A2": a[2], "B0": b[0], "B1": b[1], "B2": b[2], "INK": col.get("ink", "#fff"), "INK2": col.get("ink2", "#eee"),
           "ACC": col.get("acc", "#FFD66B"), "ACC2": col.get("acc2", "#FF9FD0"), "CARD": col.get("card", "#190E48"), "BTNINK": col.get("btnInk", "#3A1C6B")}
    s = (ROOT/"design/templates/core.skin.html").read_text()
    for k, v in rep.items(): s = s.replace("{{"+k+"}}", v)
    return s
SAMPLE = json.loads((ROOT/"data/core_sample.json").read_text())  # lorem-ipsum product: the generic core frame, built to products/core-sample/
for p in products + [SAMPLE]:
    out = ROOT/"products"/p["slug"]; out.mkdir(parents=True, exist_ok=True)
    for page, file in [("sales", "index.html"), ("gift", "gift.html"), ("upsell", "upsell.html"), ("thanks", "thanks.html")]:
        html = PAGE.format(title=p["name"], page=page, product=json.dumps(p), config=json.dumps(config))
        if page == "sales" and p.get("template"):  # custom sales-page design: design/templates/<template>.html
            html = (ROOT/"design/templates"/(p["template"]+".html")).read_text().replace("{{TITLE}}", p["name"]).replace("{{PRODUCT}}", json.dumps(p)).replace("{{CONFIG}}", json.dumps(config))
        elif p.get("template") == "core":
            html = html.replace(f'<body data-page="{page}">', f'<body data-page="{page}">' + core_skin(p), 1)
        elif p.get("template") and (ROOT/"design/templates"/(p["template"]+".skin.html")).exists():  # gift/upsell/thanks: core frame + the template's skin
            html = html.replace(f'<body data-page="{page}">', f'<body data-page="{page}">' + (ROOT/"design/templates"/(p["template"]+".skin.html")).read_text(), 1)
        (out/file).write_text(html)
    for t in p.get("templatePreviews", []):  # extra sales-page designs to compare: products/<slug>/preview-<template>.html
        (out/f"preview-{t}.html").write_text((ROOT/"design/templates"/(t+".html")).read_text().replace("{{TITLE}}", p["name"]).replace("{{PRODUCT}}", json.dumps(p)).replace("{{CONFIG}}", json.dumps(config)))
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
    if p.get("template") == "core":
        src = (ROOT/"products"/p["slug"]/"index.html").read_text()
        src = src.replace('<script src="../../design/frame.js"></script>', f'<script>window.VIDEO_BASE="../products/{p["slug"]}/";</script><script>\n'+fjs+"\n</script>", 1)
        (ROOT/"standalone"/(p["slug"]+".html")).write_text(src)
        # "Our AW recreation" preview: the same core page plus our mesh/grain/aurora layer (core-aw.layer.html). Not live; for comparing.
        layer = (ROOT/"design/templates/core-aw.layer.html").read_text()
        aw = src.replace('<div class="sky" aria-hidden="true"><div class="parts" id="parts"></div></div>', '<div class="sky" aria-hidden="true"><div class="parts" id="parts"></div></div>\n' + layer, 1)
        aw = aw.replace("</title>", " (our AW recreation)</title>", 1)
        (ROOT/"standalone"/(p["slug"]+"-aw.html")).write_text(aw)
cms = (ROOT/"cms/cms.html").read_text().replace("/*__DATA__*/null", json.dumps({"products": products, "config": config, "stats": stats, "emails": emails, "design": design}))
(ROOT/"index.html").write_text(cms); print("built CMS -> index.html")
