"""Builds multi-page ebook PDFs from HTML sources, in each product's colours.

A PDF is built here (instead of make_pdfs.py) when its entry in data/products.json has a "source":
  "pdfs": {"main": {"file": "x.pdf", "title": "...", "source": "<slug>/main.html", "pages": 36}}
("source" may also be a list of files, joined in order, for long books.)
Sources live in scripts/ebooks/<slug>/. They share scripts/ebooks/ebook.css (covers and openers in the
product's night sky, cream inside pages) and are paginated by Paged.js in Chromium.
A source may define window.beforePaged() to generate repeated pages (e.g. 30 daily pages) before layout.
Colours: theme.ebook {sky:[6 colours top->bottom], gold, rose, cream, card} in products.json.
Optional: theme.ebook.texture ("stars" default | "rain"), theme.ebook.rule ("constellation" default | "drops"),
theme.ebook.inside {head, kick, amber, ink, ink2, line, paper} to recolour the cream inside pages.
The page count is written back to products.json.

Run: python3 scripts/make_ebooks.py [slug]   (needs Python Playwright + Chromium and pypdf)"""
import functools, http.server, json, pathlib, random, re, sys, threading, urllib.parse
from playwright.sync_api import sync_playwright
from pypdf import PdfReader

ROOT = pathlib.Path(__file__).resolve().parents[1]
EB = ROOT / "scripts" / "ebooks"


def svg_uri(svg):
    return 'url("data:image/svg+xml,' + urllib.parse.quote(svg) + '")'


def stars(seed):
    r = random.Random(seed); out = []
    for _ in range(70):
        x, y, s, o = r.uniform(0, 400), r.uniform(0, 400), r.choice([.6, .8, 1, 1.2, 1.6]), r.uniform(.35, .95)
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{s}" fill="#FFF8EC" opacity="{o:.2f}"/>')
    for _ in range(6):
        x, y, s = r.uniform(10, 390), r.uniform(10, 390), r.uniform(3, 5.5)
        out.append(f'<path d="M{x} {y-s}Q{x} {y} {x+s} {y}Q{x} {y} {x} {y+s}Q{x} {y} {x-s} {y}Q{x} {y} {x} {y-s}Z" fill="#FFE9A0" opacity=".9"/>')
    return svg_uri('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">' + "".join(out) + "</svg>") + " 0 0/105mm 105mm repeat"


def constellation(gold):
    r = random.Random(7); pts = [(x, 15 + r.uniform(-9, 9)) for x in range(0, 401, 25)]
    line = " ".join(f"{x},{y:.1f}" for x, y in pts)
    dots = "".join(f'<circle cx="{x}" cy="{y:.1f}" r="{2.2 if i % 3 == 0 else 1.3}" fill="{gold}"/>' for i, (x, y) in enumerate(pts))
    return svg_uri(f'<svg xmlns="http://www.w3.org/2000/svg" width="400" height="30"><polyline points="{line}" fill="none" stroke="{gold}" stroke-width=".8" opacity=".7"/>{dots}</svg>')


def rain(seed):
    """Water products: soft slanted rain streaks and a few glinting drops instead of stars (theme.ebook.texture = "rain")."""
    r = random.Random(seed); out = []
    for _ in range(60):
        x, y, l, o = r.uniform(0, 400), r.uniform(0, 400), r.uniform(10, 26), r.uniform(.18, .45)
        out.append(f'<path d="M{x:.1f} {y:.1f}l{-l*.18:.1f} {l:.1f}" stroke="#F2FDFF" stroke-width="1.1" stroke-linecap="round" opacity="{o:.2f}"/>')
    for _ in range(9):
        x, y, s = r.uniform(10, 390), r.uniform(10, 390), r.uniform(3, 5)
        out.append(f'<path d="M{x:.1f} {y-s*1.6:.1f}Q{x+s:.1f} {y:.1f} {x:.1f} {y+s*.9:.1f}Q{x-s:.1f} {y:.1f} {x:.1f} {y-s*1.6:.1f}Z" fill="#E4FBFF" opacity=".85"/>')
    return svg_uri('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">' + "".join(out) + "</svg>") + " 0 0/105mm 105mm repeat"


def drops(line):
    """Water products: a gentle wave line with a drop every few steps (theme.ebook.rule = "drops")."""
    path = "M0 18 " + " ".join(f"Q{x+12.5} {12 if (x//25)%2 else 24} {x+25} 18" for x in range(0, 400, 25))
    dots = "".join(f'<path d="M{x} 3Q{x+4} 9 {x} 12Q{x-4} 9 {x} 3Z" fill="{line}"/>' for x in range(12, 400, 50))
    return svg_uri(f'<svg xmlns="http://www.w3.org/2000/svg" width="400" height="30"><path d="{path}" fill="none" stroke="{line}" stroke-width=".9" opacity=".75"/>{dots}</svg>')


def theme_vars(p):
    pg = p["theme"].get("page", {}); col = pg.get("colors", {}); eb = p["theme"].get("ebook", {})
    sky = eb.get("sky") or (pg.get("sky", {}).get("a", []) + pg.get("sky", {}).get("b", []))[:6]
    while len(sky) < 6: sky.append(sky[-1] if sky else "#2a1a6e")
    gold = eb.get("gold", col.get("acc", "#FFD66B"))
    v = {f"--sky{i+1}": c for i, c in enumerate(sky)}
    v.update({"--gold": gold, "--rose": eb.get("rose", col.get("acc2", "#FF9FD0")), "--cream": eb.get("cream", col.get("ink", "#FFF8EC")),
              "--card": eb.get("card", col.get("card", "#190E48")),
              "--stars": rain(p["slug"]) if eb.get("texture") == "rain" else stars(p["slug"]),
              "--constellation": drops(eb.get("line", "#9BEAF5")) if eb.get("rule") == "drops" else constellation(eb.get("line", "#C9A2F0"))})
    # optional inside-page colours (theme.ebook.inside: {head, kick, amber, ink, ink2, line, paper}); the defaults in ebook.css stay for everyone else
    v.update({f"--{k}": c for k, c in eb.get("inside", {}).items()})
    return ":root{" + ";".join(f"{k}:{val}" for k, val in v.items()) + "}"


PAGE = """<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{title}</title>
<link rel="stylesheet" href="ebook.css"><style>{vars}</style>
<script>window.PagedConfig={{auto:false}};</script>
<script src="vendor/paged.polyfill.min.js"></script></head>
<body>
{body}
<script>(async()=>{{await document.fonts.ready; if(window.beforePaged) await window.beforePaged(); await window.PagedPolyfill.preview(); window.__pagedDone=true;}})();</script>
</body></html>"""


def serve():
    """Paged.js has to fetch the stylesheet, so the sources are served over a local HTTP server, not file://."""
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    h = functools.partial(Quiet, directory=str(EB))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def render(b, base, p, kind, meta):
    srcs = meta["source"] if isinstance(meta["source"], list) else [meta["source"]]
    src = "\n".join((EB / f).read_text() for f in srcs)
    # the running-header text rides inside the cover, so it doesn't create a page of its own
    src = src.replace('<div class="frame"></div>', '<div class="frame"></div><div class="runhead">' + meta.get("runhead", p["name"]) + '</div>', 1)
    # <style> blocks in a source (e.g. a product's shared style.html) go into <head>: in the body Paged.js would give them a blank first page
    styles = "".join(re.findall(r"<style>(.*?)</style>", src, flags=re.S))
    src = re.sub(r"<style>.*?</style>", "", src, flags=re.S)
    html = PAGE.format(title=meta["title"], vars=theme_vars(p) + styles, body=src)
    tmp = EB / f".tmp-{p['slug']}-{kind}.html"; tmp.write_text(html)
    out = ROOT / "products" / p["slug"] / meta["file"]
    try:
        pg = b.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(f"{base}/{tmp.name}"); pg.wait_for_function("window.__pagedDone===true", timeout=120000)
        pg.wait_for_timeout(400)
        split = pg.evaluate("[...document.querySelectorAll('[data-split-from]')].filter(e=>e.matches('.sky,.day,.box,.dawncard,.letter')).map(e=>(e.className+' '+(e.textContent||'').trim().slice(0,40)))")
        pg.pdf(path=str(out), prefer_css_page_size=True, print_background=True)
        pg.close()
    finally:
        tmp.unlink(missing_ok=True)
    n = len(PdfReader(str(out)).pages)
    for e in errs: print("  JS ERROR:", e)
    for s in split: print("  WARNING: a fixed block was split across pages:", s)
    print(f"wrote {out.relative_to(ROOT)} ({n}p)")
    return n


def build(only=None):
    path = ROOT / "data/products.json"; products = json.loads(path.read_text()); changed = False
    srv = serve(); base = f"http://127.0.0.1:{srv.server_address[1]}"
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for p in products:
            if only and p["slug"] != only: continue
            for kind, meta in p.get("pdfs", {}).items():
                if not meta.get("source"): continue
                n = render(b, base, p, kind, meta)
                if meta.get("pages") != n: meta["pages"] = n; changed = True
        b.close()
    srv.shutdown()
    if changed: path.write_text(json.dumps(products, indent=1, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    build(sys.argv[1] if len(sys.argv) > 1 else None)
