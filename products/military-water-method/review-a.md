# Review A: Water From Air (independent review, round 1)

Reviewer: independent agent (separate context). Date: 12 Dec 2026.
Scope: everything listed in the brief: the 3 PDFs, product data, emails, copy.md, research.md, video script, the built pages (sales, gift, upsell, thanks, standalone), the shared frame changes (core.html, frame.js, make_ebooks.py) and their effect on the other products.

**Round 1 verdict: FAIL** (2 BLOCKER, 4 MAJOR, 12 MINOR). Screenshots are in `/home/claude/work/review-a/` (`A-*.png` = evidence for findings; `shots/` = full captures).

**Round 2 verdict: PASS** (0 BLOCKER, 0 MAJOR, 1 MINOR). All 18 round-1 findings are fixed and verified; one new minor item. See section 6.

**Round 3 verdict: FAIL** (0 BLOCKER, 1 MAJOR, 5 MINOR). The product was reworked to Dan's new brief (renamed "Military Water Method", new clean tech frame, new Grid-Down Water upsell). One sales claim overstates what the upsell guide delivers. See section 7.

---

## 1. Plan (written before checking)

1. **Rules.** Read CLAUDE.md, product-content-rules.md and the spec. Check: prices ($7 / $27) everywhere; upsell never on the sales page; 60-day guarantee beside every button plus the seal; footer support lines and ClickBank disclaimer; thank-you and upsell requirements; opt-in "Unsubscribe any time" plus a Privacy link; "Results vary" on every page; FAQ off; no fake reviews; banned claims (guarantees, scarcity, health, income); US spelling and words, no £; no other brand names; copy rules (no repeated lines, story turn line, what cta.line should do); emails (5 + 5, right days, upsell once with skipIf); spec items (page counts, gift kicker and button, popup, video off).
2. **Promises vs delivery.** Map every claim on the sales page (both variants), gift page, popup, upsell, emails and the PDF covers and contents to the PDF page that delivers it. Check that table-of-contents page numbers are right.
3. **End to end.** Serve the repo and use headless Chromium (Playwright) at 1440px and 390px. Click through: sales (Halbert and Ogilvy) → buy → demo checkout → upsell (yes and no) → thank-you → download every PDF; exit popup (?popup=1) → submit → free PDF; gift page → submit → sales page with banner. Record console errors, failed requests and horizontal overflow. Use real mouse clicks as well as script clicks.
4. **Shared frame regression.** Diff core.html, frame.js and make_ebooks.py. Load every other product's sales and gift page and compare against the last commit, served from a `git archive HEAD` export. Rebuild in a throwaway copy to check the built files match their sources. Run `npm test`.
5. **Look and feel.** Render all 95 PDF pages and look at every one, plus high-resolution crops of the diagrams and dark panels. Take full-page screenshots at desktop and phone width. Compare the dew jar side by side with the wish bottle (ART SPEC). Capture the landing and burst frame by frame.
6. **Originality.** Look for runs of 8 or more (then 6 or more) identical words between every deliverable text and all four uploaded PDFs. Read the Lost Ways water chapter (pp. 85–102) for borrowed structure or examples.
7. **Accuracy and safety of the water guidance.** Check bleach doses, boiling, filters, sanitizing, storage, water heater draining, generators, electrical rules, dehumidifier ratings, energy and cost arithmetic, rain-catch math and the real-event figures. Verify the key ones on the web (EPA, CDC, ENERGY STAR, NPR, Texas Tribune, Asheville). Look for gaps in the build that a buyer acting on the guide would hit.

---

## 2. Findings (most severe first)

### A1 · BLOCKER · On desktop the middle of the main "Download Now: $7" button doesn't respond to clicks
- **Where:** `products/water-from-air/index.html` (and `standalone/water-from-air.html`) at desktop widths 1024, 1280 and 1440, both variants. The `#buyBtn` in `#buy`. Root cause is in `design/templates/core.html` line 57: `.robj.gone{opacity:0}`.
- **Evidence:** when `#buy` scrolls into view, the dew jar "drips" onto the button. The `drip` arrival ends with the jar centred exactly on the button. The jar then gets class `gone` (opacity 0), but it stays a fixed element at z-index 4 with `pointer-events:auto`. `document.elementsFromPoint()` at the button centre returns `rect / path / circle / svg / DIV#robj.robj.gone` above `BUTTON#buyBtn`. A real `page.mouse.click()` at the button centre does **not** open checkout (0 of 6 runs: 2 variants × 1024/1280/1440). Only the outer ~8–25% at each end of the button responds. Phones work (the jar is hidden there). The button looks perfectly clickable because the jar is invisible: `A-buy-button-covered-1440.png`. Script: `/home/claude/work/review-a/scripts/hit2.py`. Output: `halbert 1440 … topmost along button: [(0.08,'buyBtn'),(0.25,'circle'),(0.5,'rect'),(0.75,'circle'),(0.92,'buyBtn')] | center real click opens checkout: False`. The inline "Download Now: $7 →" links only scroll to `#buy`, so desktop visitors who click the label have no working path to checkout.
- **Note:** the same root cause also blocks weight-loss and kung-fu on desktop, and did so in the last commit too (see P1). Water-from-air repeats it with its new `drip` arrival. Manifestation, forex and core-sample are not affected.
- **Fixed looks like:** `.robj.gone{opacity:0;pointer-events:none}` (or `visibility:hidden` after the fade). Rebuild. A real mouse click at the button centre opens checkout at 1024, 1280 and 1440 on water-from-air, weight-loss and kung-fu, and still works on the others.

### A2 · BLOCKER · Shared-frame regression: every product's gift page now shows the paid CTA instead of the free gift's title
- **Where:** `design/templates/core.html`, gift block (the line starting `const fin=$('buy');`), built into all 6 `products/*/gift.html` (plus core-sample).
- **Evidence:** the new comment was inserted in the middle of a single line:
  `fin.querySelector('.kicker').textContent=g.kicker||'Your free page'; // optional per product: gift.kicker, gift.button$('ctaH').textContent=P.pdfs.free.title;$('ctaL').remove();$('ctaItems').remove();`
  Everything after `//` is now a comment, so the heading is never replaced and the CTA line and items are never removed. Measured in Chromium:
  - last commit (`git archive HEAD`, port 8811), manifestation gift: `ctaH: "The Thank-You-in-Advance Letter"`, `ctaL: REMOVED`;
  - now, manifestation gift: `ctaH: "Start tomorrow morning."`, CTA line present;
  - now, water gift: kicker "Your free story", then **"Build it this weekend."** and "Your own clean drinking water, made at home whenever the air is humid.", above the free-story bullets. The page never names "The First 72 Hours" at all (`innerText.count('First 72 Hours') == 0` at 1440 and 390).
  - The same happens on weight-loss, forex, kung-fu and core-sample gift pages.

  This breaks the CLAUDE.md gift spec ("one card with the free PDF title") on every product, and puts a paid-product promise on a free opt-in. Screenshots: `A-gift-regression-before-after.png` (left: last commit; middle: now; right: water now) and `A-gift-water-phone.png`.
- **Fixed looks like:** move the comment to its own line or after the statements. Rebuild. On all six gift pages the card heading is the free PDF title ("The First 72 Hours" for water) and there is no `#ctaL` or `#ctaItems`, matching the last commit's output plus the new kicker and button.

### A3 · MAJOR · The station's 5–7 gallon raw tank overflows at the guide's own output numbers. There's no overflow guidance and the spill lands beside a running appliance.
- **Where:** main PDF p14 (parts list "Raw-water tank … 5–7 gallons"), p8 (green zone "About 6–12" gal/day), p17 Step 5 (hose end "about two inches above the full mark"), p19 ("Most families do this once a day, in the morning"), p21 (cleaning schedule), p26 (troubleshooting has no overflow row). Same in workbook Day 17–19 and the free story (p6–7: ~9 gal in 24 h into "the porch tank").
- **Evidence:** at 6–12 gal/day, a 5–7 gal tank fills in roughly 10–28 hours, often before the next morning's treatment. With a gravity drain the drain port sits "clearly higher than the top of the tank" (p17), so water keeps flowing once it passes the hose end. A pump model keeps pumping. Either way the tank overflows out of the lid hole onto the floor next to the plugged-in machine. Searching the main text for "overflow", "twice", "evening" or "fills" finds nothing about the station tank (the only overflow guidance is for the rain barrel).
- **Fixed looks like:** size the raw tank to at least one day's maximum output (e.g. 10–15 gal, or two tanks), or tell green-zone users to treat and empty morning and evening. Add a simple overflow precaution (tank in a tray or tub, overflow tube to a second container or drain, outlet and cord above and away from the tank). Add a troubleshooting row "Tank overflowing". Update the parts list price, diagram caption, workbook Days 17–19 and the story's tank if needed.

### A4 · MAJOR · The guide orders a lead and copper test but gives no benchmark and no action if it comes back high
- **Where:** main PDF p21 ("Lead and copper: shows whether your machine, hose and fittings are adding metals"), p26 (troubleshooting covers only "Lab test shows coliform"), workbook Day 21 (p37) and test log (p54, "RESULT" column).
- **Evidence:** the guide recommends a filter "certified to NSF/ANSI 53 for 'cyst reduction'" (p14, p19). That certification doesn't by itself cover lead. No limit is given (EPA lead action level 15 ppb, copper 1.3 ppm) and there are no next steps. A buyer holding a lab sheet that shows lead has nothing to act on, in a product sold on "safe to drink".
- **Fixed looks like:** state the reference levels. Add the action steps: don't drink; check and replace the hose and fittings; retest; if the machine itself is the source, use a filter certified for lead reduction (NSF/ANSI 53 lead claim) or reverse osmosis (NSF/ANSI 58), or replace the machine. Add a "Lab test shows lead or copper" row to troubleshooting.

### A5 · MAJOR · The sales copy, FAQ, free PDF and emails promise "one" lab test, but the guide requires testing every season and after changes
- **Where:** Halbert method list "then have it lab-tested once" (rendered on the page). Ogilvy panel "Then confirm it with one certified lab test." (rendered). FAQ "we recommend one certified lab test before regular use". Free PDF p10 "Test it once at a certified lab." Email wa-f4 "Then one lab test … confirms your setup works."
- **Evidence:** main PDF p21: "Test again at the start of each season you run the station, after any repair, after replacing the hose or tank, and any time the water's taste, smell or color changes". The cleaning schedule says "Every season · Lab test". The station card p27 says "lab test each season". The workbook lists a seasonal lab test (Day 23). The front end understates the ongoing cost and effort that the guide then asks for, which undercuts the product's "honest numbers" positioning ("Sales copy must only promise what the PDFs contain").
- **Fixed looks like:** one consistent line everywhere, e.g. "test it at a certified lab before everyday drinking, then once a season". Check both variants, the FAQ, free PDF p10 and email wa-f4.

### A6 · MAJOR · The workbook's rain barrel diagram has labels in the wrong places
- **Where:** workbook PDF p9 (Field guide 3), the spec's promised "rain barrel build + diagram".
- **Evidence:** "DOWNSPOUT" sits in the middle of the house wall box, about 150px (at 200 dpi) left of the actual downspout. "FIRST-FLUSH DIVERTER" is inside the house box and collides with the wall line. The overflow label crowds the base. See `A-wb-p9-diagram-crop.png`. A buyer has to guess which part is which on the one diagram for the build.
- **Fixed looks like:** each label next to its part (outside the house shape, with short leader lines if needed), nothing overlapping lines. Re-render and check at 200 dpi.

### A7 · MINOR · ENERGY STAR details are out of date (Version 5.0, "1.8–2 L/kWh")
- **Where:** main PDF p12 ("Look for '50 pints (DOE 2019)' or 'ENERGY STAR Version 5.0' on the box"; "an efficiency of about 1.8–2 liters per kilowatt-hour").
- **Evidence:** ENERGY STAR Version 6.0 took effect October 1, 2025. Portable 25.01–50 pints/day must have IEF ≥ 2.01 L/kWh (energystar.gov key efficiency criteria; data.gov dataset note "Version 6.0 Requirements that are effective as of October 1, 2025"). The builder's own research.md line 22 says "≥2.01". Boxes don't print a spec version number.
- **Fixed looks like:** "look for the ENERGY STAR label", typical efficiency "about 2 L/kWh or a little more (ENERGY STAR minimum 2.01)". No other numbers need to change (about 500 W and about 12 kWh/day still hold).

### A8 · MINOR · An unexplained "$270 build" contradicts the guide's own costs
- **Where:** main PDF p7: "A single $270 build plugged into one outlet can't do it."
- **Evidence:** $270 is the competitor's parts estimate (competitor PDF: "Most builds cost around $270"). This guide never says so, and its own parts list says "Most builds land somewhere around $350–$600" (p15). Readers will think $270 is this build's price.
- **Fixed looks like:** attribute it ("a home build that's often priced at about $270") or drop the figure.

### A9 · MINOR · British word choices in US copy
- **Where and evidence:** "After a power cut" (main p12; email wa-b2); "plan for power cuts" (Ogilvy panel, rendered); "tape this page inside a kitchen cupboard" (workbook p12) and "tape a copy inside a cupboard" (workbook p42); "Sometimes it's the other way round" (free p2); "it can't hold all its vapor any more" (main p5). No £ signs and no British spellings in visible text (scan of PDFs, product data, emails, copy.md, script and rendered pages).
- **Fixed looks like:** "power outage(s)", "cabinet", "the other way around", "anymore".

### A10 · MINOR · Small safety details missing
- (a) Main p20 and workbook p12 say a faint chlorine smell "means it worked" but not what to do if there's none. EPA says repeat the dose and wait another 15 minutes.
- (b) Email wa-f2's water-heater steps leave out "don't turn the heater back on until its tank is full again". The workbook (p8) includes it.
- (c) Workbook p13 SODIS doesn't say to use clear PET bottles of 2 liters or less (CDC guidance).
- **Fixed looks like:** one line added for each.

### A11 · MINOR · The dark "method" panels have a ragged text column and rain sprites over words
- **Where:** main p27 (Station Card), free p10 and workbook p11 (Pull · Purify · Protect panels).
- **Evidence:** at 200 dpi the text column starts at x = 221 / 207 / 220 / 234 px for rows 1–4: the number column width follows the glyph. Rain drops sit on top of "(NSF", "bleach", "8.25%" and "every 6". The numeral "1" renders like a Roman "I" next to Arabic 2 and 3. See `A-main-p27-card-crop.png` and `A-free-p10-panel-crop.png`. The station card is meant to be printed and taped up.
- **Fixed looks like:** a fixed-width number column, no rain sprites behind panel text (or texture kept to the margins), lining numerals.

### A12 · MINOR · Heading and label slips in the PDFs
- Free p6: "PART FOUR / **Hour 72**" is followed straight away by the scene "Hour 60", then "Hour 72" again. It reads like a duplicated, out-of-order heading.
- Main p20: the bleach table's header says "PER GALLON OF CLEAR WATER" but it includes a "CLOUDY WATER" row.
- The part openers (main p11, p18, p22) draw the big word twice for the glow. Text extraction and search read "PPuullll", "PPuurriiffyy" and "PPrrootteecctt" (pdfplumber), so a search for "Purify" can miss the page.
- **Fixed looks like:** retitle Part Four (e.g. "The station starts"); header "Per gallon"; a single text layer for the glow (e.g. text-shadow).

### A13 · MINOR · Story arithmetic doesn't quite add up
- **Where:** free p7: Ray sets "two full, dated, treated jugs" on the neighbours' step.
- **Evidence:** the only jugs in the story are "three blue seven-gallon jugs" (p3). Two full ones would be 14 gal, while the Delgados have about 8 gal of stored water left plus about 9 gal made. The intro (p2) promises "Every number in the story is realistic".
- **Fixed looks like:** make them gallon jugs ("two gallon jugs of treated water") or adjust the numbers.

### A14 · MINOR · Copy rule: a line repeats between sections (Halbert)
- **Evidence:** the rendered page has "Nothing gets taken apart." twice: in the method outro and in Chapter 6's blurb (sentence-level scan of rendered text).
- **Fixed looks like:** reword one of them.

### A15 · MINOR · A latent false claim in the copy data
- **Where:** `data/products.json` Halbert price section `paras`: "It's $7, once. No subscription, and nothing else to buy from us." Same in `copy.md`.
- **Evidence:** a $27 upsell follows checkout and buyer email wa-b4 sells it. The frame currently drops price-section paragraphs (core.html line 446), so buyers don't see it today, but it sits in the CMS and copy.md and would go live if that frame behaviour changes.
- **Fixed looks like:** delete "and nothing else to buy from us".

### A16 · MINOR · The video script shows the setup the guide forbids
- **Where:** `products/water-from-air/video/script.md`, base prompt and shots 2 and 4.
- **Evidence:** "a short clear hose running into a blue food-grade water jug". The presenter "taps the blue jug; it has a strip of masking tape with a handwritten date", while holding a glass of water beside it. That is the machine draining straight into a dated drinking jug, against the guide's two-tank rule (raw tank labelled "RAW · DO NOT DRINK", opaque, screened, air gap; p17, p23). The video is off until the clip exists, but the prompt is ready to generate.
- **Fixed looks like:** the hose runs into an opaque tank labelled "RAW · DO NOT DRINK", with a separate dated jug of treated water on the shelf.

### A17 · MINOR · Brief: none of the uploaded PDFs' water material made it into the product
- **Evidence:** none of sailors, casks, canvas rain catch, charcoal or sand filters, distilling or solar stills appears in any of the three PDFs (keyword counts all 0; the "dew" hits are "dew point"). research.md explains why: the PDFs' water advice is unsafe (I confirmed The Lost Ways recommends "one pint (16 fluid ounces) of chlorine per 12.5 gallons", far above EPA's 8 drops per gallon). Leaving it out is defensible, but Dan explicitly asked to draw from these PDFs, and only research.md says otherwise.
- **Fixed looks like:** tell Dan plainly in the hand-off. Optionally add a short, safe "the old ways" sidebar (e.g. rain caught from sails → today's rain barrel; charcoal or sand only as a clarifier before boiling or bleach, with a warning that old dosing advice is unsafe).

### A18 · MINOR · The meta description starts mid-thought
- **Where:** `index.html` `<meta name="description">` and `og:description` (built from the Halbert subhead).
- **Evidence:** "Here's how an ordinary dehumidifier, set up the right way, can make **that much** clean drinking water…". In a search snippet "that much" refers to nothing.
- **Fixed looks like:** a standalone description, e.g. "An ordinary dehumidifier can make about four gallons of clean drinking water a day in humid weather: honest numbers, a one-afternoon build and CDC-based treatment."

---

## 3. Pre-existing issues and notes (not counted in the verdict)
- **P1 (pre-existing, same root cause as A1):** on desktop the landed invisible object also covers the buy button on **weight-loss** and **kung-fu**, in the last commit as well. Elements at the button centre on port 8811: `svg > DIV#robj.robj.gone > BUTTON#buyBtn`. The A1 fix fixes these too.
- **P2 (pre-existing):** desktop core pages have no fixed bottom buy bar (no fixed "Download Now" element at mid-scroll on manifestation or water). The fixed bar (`#mbar`) is phone-only. CLAUDE.md core rule 3 says "Buy bar fixed bottom center", so either the rule or the frame needs updating.
- **P3 (note):** `_redirects` gets a line for each review file at build time. `review-b.md` already exists, so rebuild after the review files are final (a rebuild in a temp copy added `/products/water-from-air/review-b.md … 404!`; no other difference).

---

## 4. Checked and fine (with evidence)

**Rules and ClickBank (rendered pages, 1440 and 390)**
- Every buy label reads "Download Now: $7" (two inline links in Halbert, one in Ogilvy, the main button, the phone bar). Upsell "Yes, add it — Download Now: $27" with "One-time payment of $27, no subscription · Secure checkout via ClickBank · 60-day money-back guarantee." beside both buttons. The video script says "Seven dollars". Emails use `{{front_price}}` / `{{upsell_price}}` (placeholders match the other products).
- The upsell is not mentioned on the sales page: "Never-Dry", "workbook" and "$27" each count 0 on both variants.
- Secure line "Secure checkout · Instant access · 60-day money-back guarantee.", trust row and 60-day seal block under the button; the P.S. repeats the guarantee and "Results vary".
- Footer on every page: "For Product Support, please contact the seller HERE" (mailto) and "For Order Support, please contact ClickBank HERE" (clkbank.com), ClickBank retailer disclaimer, Privacy · Terms & Refund · Contact, © placeholder business.
- Thank-you: how to open PDFs (any browser or free PDF reader), "Your credit card statement will show a charge from CLKBANK*COM.", support email.
- Opt-ins: gift form and popup both say "Free. Unsubscribe any time." with a Privacy Policy link.
- "Results vary" appears on sales (2–3×), gift, upsell and thank-you pages (product disclaimer). The FAQ is written and off (its text is absent from the page). Reviews are empty, so the section is hidden live; `?preview` shows 3 "A real reader review goes here." slots.
- Banned-claim scan (guarantee, cure, income, limited, hurry, unlimited, free water, secret and so on) over the product data, emails and all PDF text: only allowed uses (the 60-day guarantee, "Nothing here is magic or guaranteed", "you want an endless, free tap" as a not-for-you item). No scarcity, health or income claims. Disclaimers on every PDF's last page and on every page.
- No brand names (Water Freedom, Chris Burns, GE, Frigidaire, Berkey, Clorox, retailers): 0 hits. The competitor is described, not named.
- Copy rules: the Halbert story ends with the turn line "Here's why most family water plans quietly fall short." `cta.heading` "Build it this weekend." is a promise and `cta.line` describes the result. `activeVariants` halbert and ogilvy both exist in `config.copywriters`.
- Emails: free 5 (days 0/1/3/5/7), buyer 5 (days 0/1/3/6/14), upsell once at day 6 with `skipIf: bought-upsell`; "This is our last email about it" (no fake urgency).
- Spec: PDFs have 10 / 29 / 56 pages (pdfinfo), matching products.json. Gift kicker "Your free story" and button "Send me the free story" render. The popup offers the free story ("FREE GIFT · THE FIRST 72 HOURS"). Video off.

**Promises → where they're delivered (main PDF unless noted)**

| Promise (where) | Delivered |
|---|---|
| ~4 gal/day for a family; honest numbers for your climate (both heroes) | p7 (Ready.gov rule, ¾ gal fluids), p8 zone table |
| Two-minute climate check, region by region, plus a 24-hour bucket test | p9–10 (Steps 1–4, form) |
| Buyer's checklist and the cheap kind to avoid | p12–13 |
| Every part, what to look for, rough cost | p14–15 |
| Eight steps, one diagram, nothing taken apart | p16 (diagram) – p17 |
| Treatment chain: filter, then boil, bleach or certified UV; "the CDC way" | p19–20 |
| The lab test and a cleaning schedule | p21 (see A4/A5 on content) |
| Two-tank rule, labels, dates, how much to keep | p23 |
| Costs to run, options when the grid goes down | p24–25 |
| Troubleshooting table | p26 |
| Printable station card plus the three-layer plan | p27–28 |
| Military funding (Halbert) / DARPA (Ogilvy) | p5 |
| "Measure your own in 24 hours" | p10 Step 4, p17 Step 8 |
| 12 chapter titles on the sales page | match contents p3 exactly; TOC page numbers verified against the pages |
| Free PDF cover and gift bullets: hour-by-hour story of two families of four; hidden water; 2-minute check | free p3–7, p5–6, p9 |
| Free p10 teaser bullets (output and cost, checklist, build with diagram, parts and prices, treatment chain) | main p8/p24, p12, p14–17, p19 |
| Popup "free 10-page PDF with a 2-minute water check" | free PDF 10 pages, p9 |
| Upsell bullets and body | workbook p15–49 (30 days; minutes and cost on every page), p6–14 field guide, p22/30/38/47 reviews, p50–54 logs, p55 emergency info, p43 blackout plan; contents page numbers verified |

**End to end (Chromium, both widths):** demo checkout modal ($7) → `upsell.html` → Yes → modal ($27) → `thanks.html?u=1` with 2 downloads. Both return HTTP 200 `application/pdf` (1,244,580 and 892,895 bytes). "No thanks" → `thanks.html?u=0` with the main PDF only. `?popup=1` → submit → "Sent!" with the free PDF (200, 368,315 bytes). Gift submit with a real click → `index.html?from=gift` with the banner "✓ Your free story is on its way…" linking the free PDF. **Zero console errors and zero failed requests** (excluding blocked Google Fonts) on every water page and on every other product's sales, gift and standalone page and the CMS dashboard. No horizontal overflow at 390px (scrollWidth 390). Phone: no jar, full-width copy, fixed phone bar "Download Now: $7".

**Shared frame:** the new OBJECTS / ARRIVALS / BURSTS / DIVIDERS / PARTICLES entries render. The frame.js motifs `dewjar`, `raindrop`, `tank` and scroller `water-level` render on the upsell and thank-you pages. The make_ebooks.py changes are opt-in (manifestation has no `<style>` blocks or `inside` colors, so its ebook build is unchanged). A rebuild in a temp copy reproduces every water page, the standalone page, manifestation gift and catalog.js byte for byte, with no motif or scroller warnings. `npm test`: 12/12 pass. `_redirects` locks both paid water PDFs and the private .md files. catalog.js has $7 / $27 and the right files.

**Design:** the dew jar meets the ART SPEC and reads as "the same hand" next to the wish bottle: cream outline, gradient glass and water, sheen, halo, Kalam-style "Thirsty?" tag, sparkle, condensation (`A-art-wishbottle-vs-dewjar.png`). The landing reads at a glance: the jar falls, rings spread, the button fills with water (`A-burst-sequence.png`). At 1024 and 1280 the jar drifts into the copy column by at most about 59px (allowed: "slightly"). The raindrop divider is a simple glowing line. All 95 PDF pages were rendered and viewed (`/home/claude/work/review-a/sheet-*.png`): covers, part openers and inside pages are clean and printable, with no overflowing or split blocks. The station build diagram (main p16) is clear and correctly labelled (`A-main-p16-diagram-crop.png`).

**Originality:** 8-word shingle check of all three PDFs, products.json, emails, copy.md and the video script against all four uploads: **0 hits**. 6-word check: only "a 60-day money-back guarantee" (email wa-f5 vs the competitor page). The Lost Ways water chapter (sailors' casks, sulfur, charcoal and sand filters) shares no structure or examples with the product. The two-families story is original.

**Facts checked against sources:**
- Texas: 14.6 million people with disrupted water service across 1,180+ systems ([Texas Tribune, Feb 19 2021](https://texastribune.org/2021/02/19/texas-water-power-outages)); 8.7 million still under boil notices a week later ([NPR, Feb 22 2021](https://www.npr.org/sections/live-updates-winter-storms-2021/2021/02/22/970241763/monday-update-8-7-million-people-under-boil-water-notices-in-texas)).
- Asheville lifted its boil-water notice on Nov 18, 2024, nearly two months after Helene ([EPA release](https://epa.gov/newsreleases/city-asheville-lifts-systemwide-boil-water-notice-issued-after-hurricane-helene)).
- EPA bleach table (1 qt 2/2 drops, 1 gal 8/6, 2 gal 16/12, 4 gal ⅓/¼ tsp, 8 gal ⅔/½ tsp) matches workbook p12 exactly ([EPA](https://www.epa.gov/ground-water-and-drinking-water/emergency-disinfection-drinking-water)). CDC cloudy water 16 drops (5–6%) / 12 drops (8.25%) matches main p20.
- Boil 1 minute, 3 above 6,500 ft. CDC container sanitizing (1 tsp per quart, 30 s). 1 gal per person per day and ¾ gal of fluids (Ready.gov). Replace self-filled water every 6 months. Generators 20+ ft outdoors. Section 608 for refrigerant circuits.
- DOE 2019 test at 65°F / 60% RH; old 70-pint ≈ new 50-pint.
- Arithmetic: room air at 85°F / 70% ≈ 0.66 L (1.4 pints); 60 gal = 227 L × 0.25–0.5 kWh/L = 57–114 kWh vs about 30 kWh/day per home; 12 kWh × $0.18 ≈ $2.16/day; 18–36¢/gal green, 36¢–$1.08 yellow; 0.62 gal per sq ft per inch × 0.9 → 558 gal per 1,000 sq ft; 55 gal ≈ 459 lb; 24 × 0.5 L = 3.17 gal; Colorado 2 barrels / 110 gal outdoor use; first flush 10 gal per 1,000 sq ft.

---

## 5. Reproduce
- Serve: `python3 -m http.server 8800 --directory /home/claude/cmsdemo`. The last commit was exported with `git archive HEAD | tar -x -C /tmp/headrepo` and served on port 8811. Port 8801 was already in use by another server pointed at the current repo, so don't use it as a baseline.
- Scripts: `/home/claude/work/review-a/scripts/` (`hit2.py` = A1, `gift.py` = A2, `flow.py` = full click-through, `others.py` / `others_head.py` = regression sweep, `ngram.py` / `ngram6.py` = originality, `sales.py`, `art.py`, `burst.py`, `gutter.py`).
- PDF text: `/home/claude/work/review-a/txt/`. Page renders: `/home/claude/work/review-a/pages/` and `sheet-*.png`.
- No repo files were modified other than this report. The rebuild and `npm test` ran in a temp copy at `/tmp/cmscopy`.

---

## 6. Round 2 (13 Dec 2026)

**Verdict: PASS.** 0 BLOCKER, 0 MAJOR, 1 MINOR (new: A19). All 18 round-1 findings are fixed.

**How I checked.** The round-1 working tree was still in `/tmp/cmscopy`, so I diffed every changed file against it (core.html, build.py, CLAUDE.md, products.json, emails.json, all three PDFs' text). I re-rendered all 95 PDF pages (`/home/claude/work/review-a/r2/sheet-*.png`) and looked at every changed page, with 200 dpi crops of the panels and diagrams. I re-ran every browser check with real mouse clicks, against the current repo (port 8800) and the last commit (port 8811).

**Files changed while I was checking.** The PDFs, ebook sources, products.json and built pages were all rewritten again at 00:24, partway through my checks. I waited until nothing had changed for two minutes, then diffed the new text against what I had already verified. The late edits were: the NATO line hedged ("a tuned best case that home machines don't come near"); the screen and labels merged into one parts row (which also fixed an orphaned table row on p15); the Halbert price heading changed to "The guide itself: $7, once."; the free story's 72-hour box reworded. After that I re-ran every browser test, the rebuild and `npm test` on the final files. Everything below is from the final build.

### Round-1 findings, re-verified

| ID | Status | Fresh evidence |
|---|---|---|
| A1 buy button blocked on desktop | **Fixed** | `core.html` line 56: `.robj{…;pointer-events:none}`. Real mouse clicks at 10/30/50/70/90% across `#buyBtn` hit the button and open checkout on all 8 core sales pages (water Halbert, water Ogilvy, water standalone, manifestation, weight-loss, forex, kung-fu, core-sample) at 1024, 1280, 1440 and 390px: 32 of 32 pass (`scripts/r2_buy.py`). This also fixes P1 (weight-loss and kung-fu). The manifestation wish form (`#oF`, a sibling of `.robj`) still takes a click, typing and Enter, same result as the last commit ("Your wish, peace, is in the bottle."). |
| A2 gift pages showed the paid CTA | **Fixed** | Comment changed to `/* … */`. All six gift pages match the last commit: card heading = free PDF title, no `#ctaL` or `#ctaItems`, at 1440 and 390. Water: kicker "Your free story", heading "The First 72 Hours", button "Send me the free story" (`A-r2-gift-water-1440.png`, `A-r2-gift-water-390.png`). |
| A3 raw tank overflow | **Fixed** | Main p14: raw tank "big enough for a full day's output: 10–15 gallons for humid weather (or two 5–7 gallon tanks you swap)"; new "Stand and tray" row. p17 Step 5: tray below every plug and cord; "empty it morning and evening, or use a tank that holds a full day". p19: "twice in very humid weather, so the raw tank never fills". p26: new "Raw tank overflowing" row. Workbook Days 17–18 add the tank size and tray. See A19 for one small follow-on. |
| A4 lead and copper with no next steps | **Fixed** | Main p21 box "If lead or copper comes back high": lead ≥10 ppb, copper >1.3 ppm, stop, swap fittings, retest, NSF/ANSI 53 (lead) or 58 RO filter. The 10 ppb figure is correct: EPA's Lead and Copper Rule Improvements lower the action level to 0.010 mg/L, compliance date Nov 1, 2027 ([Federal Register](https://www.federalregister.gov/documents/2024/10/30/2024-23549/national-primary-drinking-water-regulations-for-lead-and-copper-improvements-lcri)). p26 "Lab test fails" covers both cases. Workbook Day 21 points to it. |
| A5 "one lab test" vs every season | **Fixed** | Consistent "before everyday drinking, then once a season" in: Halbert method list, Ogilvy Purify panel, FAQ, Halbert chapter 8 blurb ("Which lab tests to get, when to repeat them…"), free p10, main p2, email wa-f4 ("Repeat it once a season"), workbook Day 21. Rendered pages: "lab-tested once" and "one certified lab test" each count 0. |
| A6 rain barrel diagram labels | **Fixed** | Workbook p9 at 200 dpi: every label sits outside the house beside its part; new SPIGOT label; house has a window and door (`A-r2-wb-p9-diagram.png`). |
| A7 ENERGY STAR out of date | **Fixed** | Main p12: "about 2 liters per kilowatt-hour or a little more … (ENERGY STAR's minimum for this size is 2.01)"; "Version 5.0" removed. |
| A8 unexplained $270 | **Fixed** | Main p7: "A single home build plugged into one outlet can't do it." |
| A9 British words | **Fixed** | Scan of all PDFs, product data, emails, copy.md and the video script: 0 hits for power cut(s), cupboard, "the other way round", "any more" or British spellings; no £. Now "power outage", "cabinet", "the other way around", "anymore". |
| A10 small safety gaps | **Fixed** | (a) "No smell at all? Add the same dose again and wait 15 more minutes" (main p20, workbook p12). (b) Email wa-f2 step 6: "Don't turn the heater back on until its tank is full again." (c) Workbook p13: "clear plastic (PET) bottles of 2 liters or less". |
| A11 dark panels | **Fixed** | Main p27, free p10, workbook p11 at 200 dpi: fixed number column, Arabic numerals, no rain sprites over text (`A-r2-main-p27-card.png`, `A-r2-wb-p11-panel.png`). |
| A12 heading and label slips | **Fixed** | Free p6 "Part Four · The dripper wakes up". Main p20 header "Per gallon". Part openers extract as "Pull", "Purify", "Protect" (no doubled text). |
| A13 story arithmetic | **Fixed** | Now one full jug shared. Numbers reconcile: 21 gal stored; 15 left at hour 40; 12 used by hour 72 (4/day); about 9 gal made; one 7-gal jug shared. |
| A14 repeated line (Halbert) | **Fixed** | Chapter 6 blurb now "…with the machine left exactly as it came." Sentence scan of both rendered variants: no repeated lines. |
| A15 "nothing else to buy from us" | **Fixed** | Removed from products.json and copy.md. |
| A16 video script | **Fixed** | Hose runs into "a lidded, opaque white tank labeled RAW", with a separate dated drinking-water jug beside it. |
| A17 source PDFs unused | **Fixed** | Workbook p13 "Old ways, new tools": sailors' canvas rain catch and farmhouse cisterns, plus a warning against old "cures" (rum, silver coins, big splashes of chlorine). The book isn't named. I'd still tell Dan in the hand-off why the source books' water advice was otherwise left out. |
| A18 meta description | **Fixed** | New optional `seo.description` (build.py line 65, documented in CLAUDE.md). Water's meta now reads "An ordinary dehumidifier can make about four gallons of clean drinking water a day in humid weather…". The other five products' meta descriptions are identical to the last commit. |

**Pre-existing items:** P1 is fixed (see A1). P3 is fixed: `_redirects` now covers `review-a.md` and `review-b.md`. P2 (no fixed buy bar on desktop core pages vs CLAUDE.md rule 3) is unchanged and still outside this product.

### New finding

**A19 · MINOR · A full 10–15 gallon raw tank is too heavy to "pour" through the filter, and the guide doesn't say how to draw from it**
- **Where:** main PDF p19 treatment chain step 2 ("Pour the raw water through your certified filter into a clean container"), with p14's new 10–15 gallon raw tank. Workbook Day 20 ("Filter the raw water through your certified filter") doesn't say how to get it out either.
- **Evidence:** a full 10–15 gal tank weighs about 83–125 lb. The parts list asks for a spigot only on the clean jugs ("tight caps and a spigot"), not on the raw tank; searches for "spigot", "siphon" or "scoop" on the station pages find nothing for the raw tank. The "two 5–7 gallon tanks you swap" option works, but a buyer who picks the big tank has no stated way to get the water out cleanly.
- **Fixed looks like:** add "with a spigot near the bottom" to the raw-tank row (or "use a clean hand siphon or pump"), and change step 2 to "Draw the raw water from the spigot through your certified filter…". The scoop must stay "raw-only" under the two-tank rule.

### New copy checked against the PDFs
- **Halbert panel "What other guides skip":** the two-minute check and "which months are worth it" (main p9–10); filtering, disinfecting and a lab test (p19–22); the outage plan with generators and batteries (p25).
- **Halbert method outro and price item "$350–$600 in parts":** p15.
- **Ogilvy "Costs, plainly":** $7 and 29 pages; $220–$400 dehumidifier (p12); $350–$600 (p15); about 500 W, $2.20 a day, 20–35¢ a gallon (p25).
- **Military and DARPA lines (both variants):** main p5 now says the DARPA program "focused on new moisture-absorbing materials rather than cold coils", which is what the sales copy now says ("designs that soak water out of the air with absorbent materials"). "Most water-from-air machines" replaces "every … in the world".
- **Main p7 energy wording:** now explains that a compressor moves more heat than the electricity it uses, so the 0.25–0.5 kWh per liter "best results" are consistent with the 0.63 kWh latent-heat figure.

### Regression and layout re-run (final build)
- **Full flow at 1440 and 390, real clicks:** buy → checkout ($7) → upsell → yes ($27) → `thanks.html?u=1`, both paid PDFs HTTP 200 `application/pdf` (1,189,807 and 871,150 bytes); "No thanks" → `thanks.html?u=0` with the main PDF only. Popup → "Sent!" → free PDF 200 (344,904 bytes). Gift submit → `index.html?from=gift` with the free-story banner. 0 console errors, 0 failed requests.
- **Sales pages (both variants, both widths):** no horizontal overflow (scrollWidth = viewport); all buy labels "Download Now: $7"; upsell not mentioned ("Never-Dry" and "$27" count 0); "Results vary" present; FAQ off.
- **All products:** every sales, gift and standalone page plus the CMS dashboard loads with 0 errors; every gift page shows its own free PDF title.
- **Animation:** the dew-jar landing and ripple burst are unchanged (`A-r2-burst.png`).
- **PDFs:** pages 10 / 29 / 56, matching products.json. Main contents page numbers re-checked after the reflow (chapters 9–10 moved to p24–25): all 12 correct. No split or overflowing blocks on any page.
- **Originality:** 8-word and 6-word checks against all four sources: 0 hits, except the stock phrase "a 60-day money-back guarantee".
- **Claims:** banned-claim scan clean (only "Nothing here is magic or guaranteed", "unlimited" in the "doesn't suit" list, and the old-books warning).
- **Build and tests:** a rebuild in a temp copy (`/tmp/cmscopy2`) reproduces every water page, the standalone page, catalog.js, `_redirects`, the CMS dashboard and the other products' pages byte for byte, with no warnings. `npm test`: 12/12 pass.
- **Repo hygiene:** `git status` shows only the expected new and changed files. The stray `gift.png` and `landed.png` that appeared in the repo root during the fixes have since been removed.

Round-2 scripts: `/home/claude/work/review-a/scripts/r2_*.py`. Round-2 text and renders: `/home/claude/work/review-a/r2/` and `/home/claude/work/review-a/r2b/`.

---

## 7. Round 3 (13 Dec 2026): new brief, re-review

**Verdict: FAIL.** 0 BLOCKER, 1 MAJOR (A20), 5 MINOR (A21–A25).

**Scope.** Dan's 13 Dec brief:
- rename to "Military Water Method", with no "air" words in the title or the copy's opening;
- no build cost on the sales page;
- a forked "clean tech" frame with a jerrycan and a valve tank, plus a switch to compare them;
- a new $27 upsell, Grid-Down Water;
- Halbert and Sugarman copy versions, with structure ideas from two competitor letters;
- regressions on every other product.

**Files changed mid-review.** `data/products.json`, `data/emails.json` and the built pages were rewritten again at 01:43 while I was checking. I waited until nothing had changed for 90 seconds, compared against my earlier dumps, and re-ran every browser check on the final files. Two problems I had already logged were fixed in that edit, so they are not findings:
- the thank-you page had shown "Grid-Down Water · 56 page PDF" (the PDF has 32 pages);
- the upsell bullet "six no-power purification methods" now reads "(five need no power at all)".

**How I checked.**
- Read both copy versions in full, the Grid-Down Water PDF in full (32 pages), and every changed page of the free and main PDFs.
- Rendered and viewed every Grid-Down page and the changed covers (`/home/claude/work/review-a/r3/sheet-*.png`).
- In headless Chromium with real mouse clicks: both copy versions and both objects at 1440, 1280, 1024 and 390px, and the full flow.
- Built a temp copy (`/tmp/cmscopy3`) and ran `npm test` there.
- Originality checks against the four uploads, plus a phrase and religion scan against summaries of the two competitor letters.
- Regressions against my round-2 snapshot (`/tmp/cmscopy2`).

### Brief items, verified

| Brief item | Result | Evidence |
|---|---|---|
| Remove the build cost from the sales page | **Done** | Rendered text of both versions at both widths: the only dollar amount is $7 (and $20–$55 lab tests appear nowhere). Cost is still disclosed honestly without a number: the FAQ answers "Do I need to buy anything else? Yes…", and both "not for you" lists mention buying a dehumidifier and parts. The main guide still lists costs (p14–15), which is fine. |
| No "air" in the title or opening; reveal later | **Done** | Title "Military Water Method"; seo description has no "air". Halbert reveals at "The water was in the air around you all along." (about 700 words in); Sugarman at "It's a dehumidifier. And it's pulling water out of the air." (about 330 words in). Before those points the only hint is "on humid days" in the Halbert subhead. Gift and popup copy have no "air". Free and main PDF covers now say "Military Water Method", and the free PDF p10 points to "the Military Water Method guide". |
| Keep colors and ebook design; only titles change | **Done** | Same sky and palette, same cream inside pages. The covers keep the glowing jar art, which matches "keep the design". |
| Keep core.html; fork a clean tech frame | **Done** | `core.html` is byte-identical to round 2. New `cleantech.html` and `cleantech.skin.html`; `build.py` uses `CORE_LIKE = ("core","cleantech")`; CLAUDE.md documents the frame, its art spec and the switch. Rendered: 4px button radius, square bullets, corner brackets, numbered chapters (01…), technical grid, pipeline divider. Barlow and JetBrains Mono are named in the CSS; Google Fonts are blocked in this sandbox, so screenshots show fallback fonts. |
| A solid, firm right object; jerrycan and valve tank with a switch | **Done** | Both are steel-gradient silhouettes with a dark outline and a stencil "H2O" plate, with a level window or gauge and a valve wheel. They ride a straight rail with an LVL % readout, with no float or tilt (`A-r3-objects.png`, next to the wish bottle for contrast). The switch (bottom-left, "OBJECT · JERRYCAN · VALVE TANK") swaps the object, adds `?obj=valve-tank`, and the choice survives a reload. It shows only while `status` is `draft` (it should disappear at launch). Phones hide the object, as specified. At 1440 the object stays 64px clear of the copy. |
| Landing and burst readable at a glance | **Done** | Jerrycan: straight drop, corner brackets lock on, the button fills against a tick scale to "FULL". Valve tank: pressure pulses, a gauge snaps to "FLOW OK", then the fill (`A-r3-land-jerrycan.png`, `A-r3-land-valve-tank.png`). Real-click test: the whole button is clickable under both objects at 1440, 1024 and 390. |
| New $27 upsell, Grid-Down Water | **Done** (see A20) | 32 pages, covering everything in the brief. Power without the grid: Ch 4–7. Bigger rain system: Ch 8, linked barrels and 275-gallon IBC totes. Finding and cleaning water with no power: Ch 2, 3 and 10. A month or more of storage: Ch 9. Contents page numbers are all correct. The old workbook PDF and its source were removed. |
| Halbert and Sugarman versions (Ogilvy removed) | **Done** | `activeVariants: ["halbert","sugarman"]`; `?halbert` and `?sugarman` render. Halbert's story section ends with the turn line "Here's why most family water plans quietly fall short." |
| Competitor letters: structure only, no wording, no religion | **Done, with a limit** | Neither letter's text appears in the deliverables, but I could only check against summaries. This session's network blocks both hosts, and WebFetch returns summaries, not verbatim text, so a full 8-word comparison against these two letters wasn't possible. A scan of every deliverable for their distinctive hooks (e.g. "Fight… or fade", "Not on my watch", "David's Shield", "The Horsemen ride", "well in the wilderness", "Israeli military tech", "under $150") found 0 hits. A scan for religious terms (God, Bible, scripture, prayer, faith, Noah, Joseph, manna and so on) found 0 hits. The borrowed structure is visible and allowed: a story hook, a "soldiers get water" curiosity bridge, a late reveal, "the bad news first", "why so cheap?", an imagine-it close and a FAQ. Claims are kept honest: 6–12 gallons with ranges, no 50- or 60-gallon promises, no fake price anchor, no testimonials, and "results vary" on every page. |

### Findings

**A20 · MAJOR · The upsell sales copy, the guide itself and one email promise to make "any water safe with no power at all", which the guide says it can't**
- **Where:**
  - `upsell.html` body (from `products.json` `upsell.body`): "…and making any water safe with no power at all."
  - Grid-Down PDF p2: "knows how to make any water safe with no power at all".
  - Grid-Down PDF p21 part opener: "Make any water safe without power".
  - Buyer email wa-b4: "six ways to make water safe with no power at all".
- **Evidence:** the same guide says the opposite:
  - p8: "Boiling, bleach and ordinary filters don't remove fuel or chemicals" and "Never drink floodwater, whatever you treat it with".
  - p24: "No home method removes fuel, chemicals or radioactive material".
  - p23: method 6 is "Certified UV (needs a little power)".

  At the point of sale, telling a buyer that any water can be made safe could lead them to drink floodwater or chemically contaminated water. It also breaks "sales copy must only promise what the PDFs contain". (The upsell bullet was already corrected to "five need no power at all" during this round, but the body and the email weren't.)
- **Fixed looks like:** "…and making most water safe to drink without power (and knowing which water to walk away from)". Change p2, p21 and wa-b4 to match, e.g. "five ways to treat water with no power, plus one that needs only a small battery".

**A21 · MINOR · The military framing overstates how armies get their water**
- **Where:**
  - Sugarman section 2: "That's the Military Water Method: the same principle the military relies on…".
  - Halbert subhead: "built on the same principle armies use to make drinking water in the field".
- **Evidence:** the main guide (p5) supports "armed forces have used and funded water-from-air machines" and DARPA's program. It doesn't support "relies on" or "use to make drinking water in the field": armies mainly purify field water, and water-from-air is a funded and tested niche. With a product name that already implies a military link, this pushes toward an implied affiliation. The disclaimer ("Not made or endorsed by any military") and the FAQ answer do help.
- **Fixed looks like:** "the principle behind the water-from-air machines armies have funded and tested". Dan should also know that the name itself carries some ClickBank and FTC review risk (implied military connection). The disclaimer and FAQ are the right mitigation; keep them.

**A22 · MINOR · Email slips after the rename**
- Free email wa-f3: a new paragraph starts with a lowercase "the Military Water Method guide shows you how…".
- Buyer email wa-b1: the subject is still "Your Home Water Station guide is here (download inside)".
- **Fixed looks like:** capitalize "The"; subject "Your Military Water Method guide is here".

**A23 · MINOR · An unsupported number in the Halbert bullets**
- **Where:** Halbert "Inside the guide": "The room that can halve your output, and the spot that gives you the most (Chapter 6)".
- **Evidence:** Chapter 6 says to avoid air-conditioned rooms, and Chapter 1 explains closed rooms. Neither gives a "halve" figure.
- **Fixed looks like:** "The room that quietly cuts your output…".

**A24 · MINOR · Grid-Down solar table: the 1,200 W row ignores the guide's own inverter losses**
- **Where:** Grid-Down p14.
- **Evidence:** 3.6–4.5 kWh ÷ 0.5 kW gives 7.2–9 hours before losses. After the 10–15% inverter loss the same chapter applies to the battery (and that the 400 W and 800 W rows roughly apply), it's about 6–8 hours, but the table says "About 7–9 hours". The water column (2–4½ gallons) is still within range.
- **Fixed looks like:** "About 6–8 hours" and "About 1½–4 gallons".

**A25 · MINOR · The FAQ is turned on, against the CLAUDE.md default**
- **Where:** `products.json` `faq.enabled: true`. CLAUDE.md says new products ship with the FAQ off, and the round-1 spec said "FAQ written, off".
- **Evidence:** the FAQ renders on both versions. Its content is accurate and useful (including "Is this a military product? No"). It may be a deliberate choice for this product.
- **Fixed looks like:** confirm with Dan. If it stays on, note the exception in the spec.

### Grid-Down Water: facts and safety checked
- **Pool shock:** matches EPA's emergency-disinfection method (1 heaping tsp, about ¼ oz, of calcium hypochlorite per 2 gallons for stock; 1 part stock to 100 parts water). 12.5 gal ÷ 100 ≈ 1 pint ✓. It includes the oxidizer storage warning and a "CHLORINE STOCK · DO NOT DRINK" label.
- **Bleach table:** identical to EPA's (2/8/16 drops, ⅓ and ⅔ tsp; 8.25% column). Boil 1 minute, 3 above 6,500 ft, done outdoors with no power ✓. SODIS in PET bottles of 2 L or less, 6 h, or 2 days if cloudy ✓.
- **Generators:** outdoors, 20+ ft, never in a garage, porch or shed; CO alarms on every level; backfeeding banned; transfer switch or interlock; cool before refueling ✓.
- **Power numbers:**
  - Honda EU2200i about 8 h on 0.95 gal at ¼ load, which is about the station's 500 W ✓.
  - Run-hours table: green 0.25–0.5 gal/h → 1–2, 2–4 and 3–6 gal ✓.
  - 2,000 Wh at 10–15% loss ≈ 3.5 h ✓.
  - Solar = panel W × 4–5 sun hours × 0.75 ✓ (but see A24).
  - Surge at least 1,500 W, pure sine wave ✓.
- **Storage:** a month for four ≈ 120 gal (two drums plus jugs) ✓; a year 1,460 gal ≈ 27 drums ✓; full 275-gal tote ≈ 2,290 lb of water ✓; food-grade or rebottled totes only, made opaque ✓.
- **Outside water:** upstream, clear and moving; settle, strain, filter, disinfect; never floodwater; pool water for flushing only ✓. "Don't ration drinking water" matches FEMA ✓.
- **Layout:** no split or overflowing blocks. The one weak spot is p6, which holds only Stage 4 plus a box and leaves most of the page empty (cosmetic, not counted).

### Promises checked against the PDFs
- **Halbert "Inside the guide" (12 bullets) and Sugarman "What's inside" (10 bullets):** every chapter reference matches the main guide. Ch 3 dew point and the 24-hour bucket test (p9–10); Ch 4 rating and thermoelectric (p12–13); Ch 6 build and the machine left unmodified (p16–17); Ch 7 treatment (p19–20); Ch 8 tests plus the lead/copper box (p21); Ch 10 cost per gallon and outages (p25); Ch 11 frost, slime and plastic taste (p26); Ch 12 card (p27). The only exception is A23's "halve".
- **Copy and FAQ claims:** "72 milliliters per kilowatt-hour" (p6); 6–12 / 2–6 / under 2 gallons (p8); "about 470 pounds" for 56 gal ✓; "close to forty dollars" (competitor $37–$39.69 per research.md) ✓; FAQ "29-page PDF … printable station card" ✓.
- **Upsell bullets:** power math, generators, battery and solar (Ch 4–6); timeline, hidden water, streams, ponds and springs (Ch 1–3); linked barrels and 275-gal totes, a month stored, six methods with pool shock, plan and logs (Ch 8–11 plus logs) ✓.
- **Gift and popup:** story, hidden water and the 2-minute check (free p3–9); free PDF 10 pages ✓.

### Flow and regressions (final 01:43 files)
- **Purchase flow, 1440 and 390, real clicks:** sales → checkout $7 → upsell → $27 → `thanks.html?u=1` showing "Military Water Method · 29 page PDF" and "Grid-Down Water · 32 page PDF"; both return HTTP 200 PDFs (1,164,730 and 1,119,572 bytes). "No thanks" gives the main PDF only.
- **Opt-ins:** popup (clean tech styling, jerrycan mini) → "Sent!" → free PDF 200. Gift page shows the "Your free story" card, "The First 72 Hours" and "Send me the free story"; submit lands on `index.html?from=gift` with the banner.
- **Errors and layout:** 0 console errors and 0 failed requests; no horizontal overflow; the upsell isn't mentioned on the sales page ("Grid-Down" and "$27" count 0); "Results vary" on every page; ClickBank footer, thank-you and upsell lines present.
- **Real-click buy test:** 32 of 32 pass across all 8 core and clean tech sales pages and the standalone at 1024, 1280, 1440 and 390.
- **Other products:** every other product's sales and gift pages are byte-identical to round 2. Gift cards still show each free PDF title.
- **Build and tests:** a rebuild in a temp copy reproduces every page, `catalog.js` (Grid-Down pages: 32), `_redirects` (both paid PDFs and all `.md` files for the new slug locked) and the CMS dashboard. `npm test` 12/12.
- **Originality:** 0 overlapping 8-word and 6-word runs against the four uploads, except the stock phrase "a 60-day money-back guarantee". No British spellings or £.
- **Repo hygiene:** `gift.png` and `landed.png` appeared in the repo root again during this round and were gone by the end. Keep them out of the commit.

Round-3 scripts: `/home/claude/work/review-a/scripts/r3_*.py`. Renders and text: `/home/claude/work/review-a/r3/`. Evidence: `/home/claude/work/review-a/A-r3-*.png`.
