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
for p in products:
    out = ROOT/"products"/p["slug"]; out.mkdir(parents=True, exist_ok=True)
    for page, file in [("sales", "index.html"), ("gift", "gift.html"), ("upsell", "upsell.html"), ("thanks", "thanks.html")]:
        html = PAGE.format(title=p["name"], page=page, product=json.dumps(p), config=json.dumps(config))
        if page == "sales" and p.get("template"):  # custom sales-page design: design/templates/<template>.html
            html = (ROOT/"design/templates"/(p["template"]+".html")).read_text().replace("{{TITLE}}", p["name"]).replace("{{PRODUCT}}", json.dumps(p)).replace("{{CONFIG}}", json.dumps(config))
        elif p.get("template") and (ROOT/"design/templates"/(p["template"]+".skin.html")).exists():  # gift/upsell/thanks: core frame + the template's skin
            html = html.replace(f'<body data-page="{page}">', f'<body data-page="{page}">' + (ROOT/"design/templates"/(p["template"]+".skin.html")).read_text(), 1)
        (out/file).write_text(html)
    for t in p.get("templatePreviews", []):  # extra sales-page designs to compare: products/<slug>/preview-<template>.html
        (out/f"preview-{t}.html").write_text((ROOT/"design/templates"/(t+".html")).read_text().replace("{{TITLE}}", p["name"]).replace("{{PRODUCT}}", json.dumps(p)).replace("{{CONFIG}}", json.dumps(config)))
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
cms = (ROOT/"cms/cms.html").read_text().replace("/*__DATA__*/null", json.dumps({"products": products, "config": config, "stats": stats, "emails": emails, "design": design}))
(ROOT/"index.html").write_text(cms); print("built CMS -> index.html")
