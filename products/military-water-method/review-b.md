# Independent review B: Water From Air: The Home Water Station (12 Dec 2026)

Reviewer B (separate context). Evidence and screenshots are in /home/claude/work/review-b/. No product file was changed.

## Plan (written before checking)
1. Rules: CLAUDE.md, product-content-rules.md, the spec (US spelling, $, banned claims, scarcity, guarantees, ClickBank footer/legal/thank-you items, core prices, security rules).
2. Promise-to-delivery: every sales-page, cover, contents, upsell and email promise matched to a PDF page.
3. Flow: gift, sales (halbert/ogilvy), buy, upsell, thank-you, downloads, popup, standalone, at 1440px and 390px, with console/network errors, overflow and broken links.
4. PDFs: every page of all three rendered and looked at, text extracted with page numbers, TOC numbers checked against real pages.
5. Safety and facts: bleach, boil, filters, generator, electrical, storage, rain, plus web verification of the headline figures.
6. Originality: 6- and 8-word n-gram scan of all deliverable text against the four source PDFs.
7. Regression: frame changes on the other products; frame art spec (jar vs wish bottle); security tests.

## Verdict: FAIL (2 MAJOR, 11 MINOR, 0 BLOCKER)

## Findings

### MAJOR

**B1. MAJOR. False claim that every water-from-air machine, including the military's, works by cooling air below its dew point.**
- Locations: sales page Halbert section "The good news / You've already watched it work." ("Every water-from-air machine in the world, including the systems the US military has funded for its troops, works exactly the same way: cool the air below its dew point, then collect the drips."); Ogilvy section 1 ("how every atmospheric water generator works, from home units to the systems DARPA has funded for troops in the field"); main PDF p5 Ch1 ("Every water-from-air machine in the world ... does exactly what the iced-tea glass does"); video/script.md shot 2.
- Evidence: DARPA's own AWE page and its Dec 2020 release say the program emphasizes "advanced sorbents" (not condensation coils), and the guide itself mentions desiccant units (p13). The statement is therefore wrong as written, in a product whose whole positioning is honesty.
- Fixed looks like: "Most water-from-air machines, including home dehumidifiers, work this way..." (or drop the military clause from the "works exactly the same way" sentence), in all four places.

**B2. MAJOR. The sales pages never tell the buyer what the build costs; the only price shown is $7.**
- Locations: both variants' price/buy block ("About what you'd pay for two cases of bottled water." / "Seven dollars, once."); full text in /home/claude/work/review-b/text-halbert-desk.txt and text-ogilvy-desk.txt (grep for "$" finds only $7).
- Evidence: the guide says "Most builds land somewhere around $350–$600" (main p15) and a dehumidifier is "$220–$400" (p12/p14). The page says "Build it this weekend" and compares the price to two cases of water. A buyer learns the real outlay only after paying, which invites refunds and complaints, and cuts against the "honest" positioning.
- Fixed looks like: one plain line before the buy button, e.g. "You'll need a dehumidifier (about $220–$400 if you don't own one) plus about $100–$200 of parts" and add it to the "Is this for you?" panel.

### MINOR

**B3. MINOR. Energy figures contradict each other and the NATO figure is a vendor claim.**
- Main p5: "NATO research has described a military unit improved to make a liter of water for about 0.18 kWh". The source (STO-MP-SAS-165-05) is a paper by GENAQ, a company selling generators, presented in NATO proceedings.
- p7 says the energy floor is "about 0.63 kWh for every liter" and typical real machines are "a third of a kilowatt-hour and more than a full kilowatt-hour per liter", yet the 60-gallon math uses 0.25–0.5 kWh/L (57–114 kWh), which is below the stated typical range. 0.18 on p5 is below the stated floor with no explanation (heat pumps move more heat than the electricity they use).
- Fixed: attribute to "a manufacturer's paper in NATO proceedings"; use one consistent range in Ch2 (e.g. "0.25 to over 1 kWh per liter") and say why 0.18–0.5 is possible.

**B4. MINOR. "Lab test once" vs "lab test every season".**
- Sales Halbert "Purify" bullet ("then have it lab-tested once"); main p2 Welcome ("have it tested once by a certified lab"); free PDF p10 ("Test it once at a certified lab"); email wa-f4 ("one lab test").
- Main p21 says retest at the start of each season, after any repair, and when taste changes; station card p27 says "lab test each season".
- Fixed: "get it lab-tested before regular drinking, then each season".

**B5. MINOR. Rain barrel diagram has colliding labels.**
- Workbook p9 (see /home/claude/work/review-b/p9crop.png): "FIRST-FLUSH DIVERTER" runs into the house wall line, "OVERFLOW AWAY FROM HOUSE" is clipped against the barrel edge, and "DOWNSPOUT" is placed inside the house rectangle, away from the pipe.
- Fixed: move labels off the shapes, and put the DOWNSPOUT label next to the pipe. The main-guide build diagram (p16) is clean.

**B6. MINOR. Near-empty or widowed PDF pages.**
- Main p13 (two bullets and a box), p15 (one paragraph and a box), p25 (only the "Before a storm" box). Free p4 and p7 start with a one-line carry-over ("bathtub was for flushing, not drinking."; "family drank in a day.").
- Fixed: tighten spacing or move content so those pages carry full content (the lost page count could drop 29 to 27).

**B7. MINOR. Rain streaks run through the text of the printable Station Card (main p27) and the Pull/Purify/Protect card (free p10).**
- Evidence: /home/claude/work/review-b/cardcrop.png (streaks cross "continuous mode", "NSF 53"). The PURIFY row is also indented differently from PULL and PROTECT.
- Fixed: no texture behind card text, aligned rows. It is meant to be taped up and read at a glance.

**B8. MINOR. Free story p6 heading order.** "PART FOUR / Hour 72" appears above "Hour 60 · Friday 7:00 A.M.", and a second "Hour 72" heading follows. Part title duplicates a timeline heading and reads out of order. Fixed: give Part Four a thematic title (like "Bayview Lane", "The heat comes back").

**B9. MINOR. PDFs have no clickable contents or bookmarks.** pdfplumber finds 0 hyperlinks in all three PDFs; the source has `a.pg` anchors that did not survive. Workbook cross-references ("Field guide 5", "Day 25") are also plain text. Fixed: working internal links or PDF outline.

**B10. MINOR. Gift page card under "Your free story" reads "Build it this weekend." with the product line "Your own clean drinking water, made at home whenever the air is humid."** That is the paid product's CTA, shown on the opt-in for a free story, and the free PDF's title ("The First 72 Hours") never appears on the card. (/home/claude/work/review-b/gift-desk.png, text in click.py output.) The reference product uses the same pattern, but there the heading matches. Fixed: a gift-specific card heading, e.g. "The First 72 Hours".

**B11. MINOR. Video script: an AI "neighbor" presenter says "My guide shows you how."** research.md criticizes the competitor for a made-up founder; this implies the same (an invented author persona). The shot 2 line repeats B1. Video is off, so low risk. Fixed: first-person voice that does not claim to be the author, or a labeled actor.

**B12. MINOR. Sales pages are short for a "single best page in the space" brief.** Halbert about 1,150 words and Ogilvy about 880 including footer; no cover image of the product, no FAQ (written but off), no reviews (correctly hidden when empty). Not a rule break, but thin against the competitor's long page. Fixed: show the cover/mockup, consider turning the written FAQ on (it answers the safety question buyers will have), and add a short "what you get free" mention of the story if the flow allows.

**B13. MINOR / nit.** (a) In both variants the price heading is rendered as a small serif fragment between the bullets and the button ("About what you'd pay for two cases of bottled water."), which reads like a stray line (/home/claude/work/review-b/afterbuy-desk.png). (b) A source comment in scripts/ebooks/water-from-air/style.html line 2 says "colours" (not rendered). (c) Workbook weekly reviews for weeks 2-4 repeat the same two stored-water fields and do not track rain caught or station output.

### Launch to-dos (not counted; shared config, same as other products)
Support email shows `support@yourdomain.com`, footer shows `[Your Business Name] · [Street, City, State ZIP, Country]`, ClickBank vendor/item numbers empty (demo checkout). These must be filled before ClickBank submission.

## What I checked and found fine

**Rules and compliance**
- US spelling and $: scan of all PDF text, copy, emails, video script and source HTML found no £ and no British spellings in rendered text (only the style.html comment, B13).
- No guarantee of results, income or health claims, no fake scarcity or countdown, no invented stock. "Results vary" appears on every page and PDF. The only "guarantee" is the 60-day refund, shown in the secure line, the seal, the P.S. and the upsell page.
- No other brand name used as title or endorsement; the competitor is never named in the sales pages or PDFs.
- ClickBank items on sales, gift, upsell and thank-you pages: product-support/order-support HERE links, retailer disclaimer, Privacy/Terms/Contact links, price beside every buy button, 60-day refund beside the upsell button, "CLKBANK*COM" and how-to-open-PDFs on the thank-you page, "Unsubscribe any time" plus Privacy link on the gift form and popup. Upsell is not mentioned on the sales page.
- Prices: $7 / $27 (3.9x), copy names $7 and the button says "Download Now: $7"; all match config.flow.
- Security: `npm test` 12/12 pass; _redirects returns 404 for the paid PDFs, copy.md, research.md, video script and /scripts/*.

**Flow (Playwright, 1440px and 390px)**
- Sales pages (halbert and ogilvy, with ?reset): no console errors, no page errors, no horizontal overflow (scrollWidth equals viewport), no 4xx/5xx. Only the Google Fonts request is blocked in this sandbox (expected).
- gift.html: button "Send me the free story" works; goes to index.html?from=gift, which shows "Download The First 72 Hours" (PDF 200).
- Buy: the button opens "Secure checkout", "Complete demo purchase" goes to upsell.html; "Yes, add it" goes to thanks.html?u=1 with both PDFs (29 and 56 pages), both download with HTTP 200 application/pdf (1,244,580 and 892,895 bytes). "No thanks" path and front-only thanks page also render (one PDF).
- Exit popup (?popup=1) offers the free story at both widths (/home/claude/work/review-b/popup-phone.png). ?preview works. Standalone file works from file:// with no errors.
- Regression: index, gift, upsell and thanks of manifestation-mindset, weight-loss-mindset, shaolin-kung-fu-30-days, forex-trading-basics, core-sample and water-from-air load with no console errors and no overflow at both widths.
- Frame art: the dew jar has the cream outline, glow, sheen, "Thirsty?" tag and a moving drip, comparable with the wish bottle (obj-compare.png). The arrival (jar rises, falls, squashes) and the ripple burst (rings, button fills) are readable (seq-0.png, seq-1.png).

**PDFs**
- All 95 pages rendered and viewed (sheets in /home/claude/work/review-b/). Page counts match products.json and the sales copy (10, 29, 56); TOC page numbers match real pages in the main guide (Ch1 p5 through Ch12 p27) and the workbook (W1 p15, W2 p23, W3 p31, W4 p39, drill p48, logs p50, emergency p55, card p56). Body text 10.6pt, fonts embedded.
- Promises matched: climate check (main p9-10), 24-hour bucket test (p10), buyer's checklist and what to avoid (p12-13), parts list with costs (p14-15), 8-step build with diagram (p16-17), treatment chain (p19-20), lab test and cleaning schedule (p21), storage (p23), power, costs and blackouts (p24-25), troubleshooting (p26), printable station card (p27), three-layer plan (p28). Free story: two families of four, hidden water, 2-minute water check (p9), and the "Learn it" bridge (p10) all present. Workbook: 30 daily pages, field guide (store, hidden water, catch with rain barrel build, make, five ways to clean, blackout plan), 4 weekly reviews, logs, emergency info and the Never-Dry Home card all present.
- Story timeline arithmetic checked (6:40 p.m. Tuesday plus the stated hours matches each weekday/time label; 21 gallons covers four people for five days; about 9 gallons in the first full day fits the green-zone range).

**Safety and facts (verified against EPA/CDC/news sources by web)**
- Bleach table: 6% = 8 drops per gallon (16 cloudy), 8.25% = 6 drops (12 cloudy); 2 gal = 16 drops (1/4 tsp) / 12 (1/8 tsp); 4 gal 1/3 / 1/4 tsp; 8 gal 2/3 / 1/2 tsp; wait 30 minutes; unscented only: all match EPA's table. Boil 1 minute (3 above 6,500 ft) and 1 tsp bleach per quart for sanitizing containers with 30-second contact match CDC.
- Generators outdoors 20+ feet, never in garage or porch, CO alarms, no backfeeding without a transfer switch; GFCI; never open the sealed refrigerant system; don't drink raw condensate; filters-then-disinfect with a virus caveat; lab test for coliform and lead/copper; floodwater and chemicals warning; 8.3 lb per gallon; rain: 0.62 gal per sq ft per inch (1,000 sq ft gives about 558 with the 0.9 factor); Colorado two barrels, 110 gallons; Utah registration. No unsafe instruction found.
- Texas: 14.6 million disrupted (Texas Tribune, TCEQ, 19 Feb 2021) and 8.7 million still under boil notices a week later (NPR, 22 Feb 2021): correct. Asheville "almost two months" (NPR, 21 Nov 2024): correct. DARPA AWE announced 2019: correct. Room-air water content (1.4 pints in a 12x12 room) and 60 gal = 227 L arithmetic check out.

**Originality**
- n-gram scan of the three PDFs, sales copy, emails and video script against The Lost Ways, the two Lost Book PDFs and the competitor page: zero shared runs of 8 words; one shared 6-word phrase ("a 60 day money back guarantee", generic). Competitor's unsafe items (silver coins, rum, wrong bleach dose) are not reproduced.

**Emails**
- 5 free (days 0/1/3/5/7) and 5 buyer (days 0/1/3/6/14, day 6 skipIf bought-upsell) with valid merge tags; the upsell is mentioned once; dosing and water-heater steps match the PDFs.

## Counts
BLOCKER 0, MAJOR 2, MINOR 11 (B3 to B13, with B13 grouping three nits).

Report path: /home/claude/cmsdemo/products/water-from-air/review-b.md

---

# Round 2 (13 Dec 2026)

Re-verified with fresh evidence: all three PDFs re-extracted (text with page numbers, saved under /home/claude/work/review-b/r2/txt/) and re-rendered (all 95 pages viewed as sheets in /home/claude/work/review-b/r2/), `data/products.json` re-diffed against round 1, and the whole flow, layout and regression run repeated. Page counts are unchanged (10, 29, 56).

## Verdict: PASS (0 BLOCKER, 0 MAJOR, 6 MINOR remaining)

## Status of round 1 findings

| ID | Round 1 | Round 2 | Evidence |
|---|---|---|---|
| B1 | MAJOR | FIXED | Halbert: "Most water-from-air machines, from home units to big commercial ones, work exactly the same way ... (The US military has also funded newer designs that soak water out of the air with absorbent materials.)" Ogilvy: "how most atmospheric water generators work ... (DARPA ... has also funded newer designs that soak water from the air with absorbent materials.)" Main p5: "Most water-from-air machines ... do exactly what the iced-tea glass does" plus "That program focused on new moisture-absorbing materials rather than cold coils". Video script shot 2: "Most water-from-air machines work that way." No "every water-from-air machine" left in any file (grep). |
| B2 | MAJOR | FIXED | Both variants now state costs before the buy button. Halbert: method outro "about $350–$600 of hardware-store parts (the dehumidifier is most of that)" and price bullet "most builds: about $350–$600 in parts". Ogilvy: new panel "Costs, plainly": guide $7; parts about $350–$600 (dehumidifier $220–$400); running about $2.20 a day, 20–35 cents a gallon in humid weather (matches main p25), plus the same price bullet. The "nothing else to buy from us" line is gone. (text-halbert-desk.txt / text-ogilvy-desk.txt in r2s/, screenshots m-ogilvy-phone-1.png.) |
| B3 | MINOR | MOSTLY FIXED | Main p5 now says "A paper presented at a NATO research meeting described a military unit ..."; p7 now explains that a compressor "moves more heat than the electricity it uses", and the 60-gallon math is worded "about a quarter to half a kilowatt-hour per liter" for the best reported results in very humid air. Residual nit: the 0.18 kWh/L figure on p5 is still below that quarter-kWh best case on p7, with no sentence reconciling the two. |
| B4 | MINOR | PARTLY FIXED (residual below) | Fixed in: sales Purify bullet ("before everyday drinking, then once a season"), Ogilvy Purify panel, FAQ answer, main p2 ("tested by a certified lab before everyday drinking, then each season"), free p10 ("before everyday drinking"), workbook Day 21 ("Repeat it each season"). Residual: the chapter list on both sales pages still reads "The one lab test to get, and a simple cleaning schedule." (see R2-1). |
| B5 | MINOR | FIXED (nit left) | Workbook p9 diagram redrawn (/home/claude/work/review-b/r2/w9crop.png): DOWNSPOUT is beside the pipe, FIRST-FLUSH DIVERTER and SPIGOT are clear of the walls, LEVEL BLOCK BASE is separate. Nit: "AWAY FROM HOUSE" under OVERFLOW still touches the end of the block base. |
| B6 | MINOR | PARTLY FIXED (residual below) | Fixed: main p25 is now a full page (storm checklist sits under the power text); free-story widow lines are gone (p4 and p7 start with a box or a full paragraph). Not fixed: main p13 and p15 are still mostly empty, and p15 now starts with a single orphaned "Labels" table row split from the parts table on p14 (see R2-2). Workbook p13 is four boxes on a mostly empty page. |
| B7 | MINOR | FIXED | Station card (main p27) and Pull/Purify/Protect card (free p10) have a clean dark panel with no rain streaks through text, and the numbers and labels now align across all rows (/home/claude/work/review-b/r2/f10crop.png, sheet-main-3.png). |
| B8 | MINOR | FIXED | Free p6 Part Four is now titled "The dripper wakes up"; headings run Hour 47, Part Four, Hour 60, Hour 72 in order. |
| B9 | MINOR | PARTLY FIXED (not in the builder's list, but changed) | The contents pages now carry real internal links: pypdf shows 12 named destinations in the main guide (ch1..ch12 resolve to pages 5, 7, 9, 12, 14, 16, 19, 21, 24, 25, 26, 27) and 15 in the workbook (nums, g1..g6, d1/d8/d15/d22/d29, logs, info, card resolve to pages 4, 6, 8, 9, 11, 12, 14, 15, 23, 31, 39, 48, 50, 55, 56). Still missing: a PDF outline/bookmarks panel (0 outline entries), links in the free story, and clickable cross-references inside the workbook ("Field guide 5", "Day 25"). Contents page numbers match real pages in both PDFs (main Ch9 is now p24, Ch10 p25). |
| B10 | MINOR | FIXED | Gift card now reads "Your free story / The First 72 Hours" with the three bullets and "Send me the free story"; the paid product's "Build it this weekend." heading is gone from the gift page. |
| B11 | MINOR | FIXED | Shot 4 now says "This guide shows you how"; the "My guide" line is gone. Video rules also now forbid showing the hose running into the drinking jug. |
| B12 | MINOR | ACCEPTED, with a note | Pages are longer (Halbert about 1,310 words, Ogilvy about 1,020, from 1,165 and 884), with two new panels ("What other guides skip", "Costs, plainly") and a meta description. Still no product cover mockup and the FAQ stays off. Not a rule breach. |
| B13 | MINOR | (a) NOT FIXED; (b) fixed; (c) fixed | (a) Halbert still shows the stray line "About what you'd pay for two cases of bottled water." under the bullets, and it now sits directly under "about $350–$600 in parts", where it reads as if it describes that cost (see R2-3). Ogilvy's "Seven dollars, once." is fine. (b) No "colours" left in the sources. (c) Weekly review pages in the workbook now include "Rain caught this week (gallons)" and "Station water made this week (gallons)" (4 occurrences). |

## New content added by the builder, checked
- Main p21 box "If lead or copper comes back high": lead at 10 ppb or more and copper above 1.3 ppm as a stop sign, "No level of lead is known to be safe", fix by lead-free parts, then NSF/ANSI 53 (lead) or RO NSF 58. The 10 ppb figure matches the action level in EPA's improved lead rule; 1.3 ppm copper is the EPA action level. Troubleshooting table points to it ("Lab test fails ... follow the box in Chapter 8"). Accurate and safe.
- Raw tank guidance (10–15 gallon tank in a tray, empty twice a day, new "Raw tank overflowing" row, parts list row "Stand and tray", workbook Day 17/18 updated). This closes a real gap: a green-zone machine can make 6–12 gallons a day, more than the old 5–7 gallon tank. Consistent across Ch5, Ch6, Ch7, Ch11 and the workbook.
- Bleach "no smell? add the same dose again, wait 15 more minutes" matches EPA's table instructions; SODIS now "PET bottles of 2 liters or less"; "Old ways, new tools" box in workbook p13 steers away from rum, silver coins and big chlorine doses (no wording copied from the sources; n-gram scan below).
- No unsafe instruction found in any new text.

## Remaining findings (all MINOR)
- **R2-1 (B4 residual).** Both sales pages' chapter list, item 8: "The one lab test to get, and a simple cleaning schedule." It contradicts the new "before everyday drinking, then once a season" wording. Fixed looks like: "The lab test to get, and a simple cleaning schedule."
- **R2-2 (B6 residual).** Main p13 (two bullets and a box) and p15 (one orphaned "Labels" row, one paragraph and a box) are still mostly empty; workbook p13 is four boxes on an otherwise empty page. Fixed looks like: keep the parts table on one page or let the paragraph and box flow up so p15 is not left almost empty.
- **R2-3 (B13a).** Halbert price block: the stray line "About what you'd pay for two cases of bottled water." now reads as describing the $350–$600 parts cost directly above it. Fixed looks like: "The guide itself is $7, about what you'd pay for two cases of bottled water." or drop the line.
- **R2-4 (B9 residual).** No PDF bookmarks/outline; workbook cross-references and the free story have no links.
- **R2-5 (new, free story p7 table).** Delgados at hour 72: "About 12 gallons of stored water used, about 11 still on hand after sharing". From the text, 21 gallons minus 12 used leaves 9; the topped-up jug adds about 4 and a "full jug" (a seven-gallon jug) goes next door, which gives roughly 6, not 11. The numbers cannot be reconciled from the story. Fixed looks like: change the figure or say what was shared.
- **R2-6 (B3/B5 nits).** The 0.18 vs "quarter to half" kWh/L gap on p5/p7, and the OVERFLOW label touching the base block on workbook p9.

## What I re-ran and found fine
- Flow at 1440px and 390px, both copy variants: no console errors, no page errors, no horizontal overflow, no 4xx/5xx (only the Google Fonts request blocked in this sandbox). gift to `?from=gift` banner with the free PDF, buy to checkout to upsell to thank-you (`?u=1`), both PDFs download 200 application/pdf (now 1,190,398 and 871,149 bytes), the front-only and "No thanks" paths, popup (`?popup=1`), `?preview`, standalone file. Screenshots: /home/claude/work/review-b/ (m-*, popup-*, gift-*, thanks-flow-*).
- Regression: index, gift, upsell and thanks pages of manifestation-mindset, weight-loss-mindset, shaolin-kung-fu-30-days, forex-trading-basics, core-sample and water-from-air at both widths: no console errors, no overflow. `npm test`: 12 of 12 pass.
- Rules scan on the new PDF text, sales copy and emails: no £, no British spellings, no scarcity or countdown, no guarantee of results, "Results vary" still on every page.
- Originality n-gram scan of the rebuilt PDFs, copy, emails and script against the four sources: zero shared 8-word runs; the single shared 6-word phrase is still the generic "a 60 day money back guarantee".
- Contents page numbers match real pages in the main guide and the workbook (checked through the link destinations).

## Counts after round 2
BLOCKER 0, MAJOR 0, MINOR 6 (R2-1 to R2-6).

Report path: /home/claude/cmsdemo/products/water-from-air/review-b.md

---

# Round 3 (Reviewer B, 13 Dec 2026): Military Water Method, clean tech frame, Grid-Down Water

**Verdict: FAIL (1 MAJOR, 0 BLOCKER, 8 MINOR).** One quick data fix (R3-1) turns this into a PASS. Nothing else blocks.

## Findings

**R3-1 MAJOR: the thank-you page tells buyers Grid-Down Water is a "56 page PDF"; it is 32 pages.**
- Where: `data/products.json` `pdfs.upsell.pages: 56` (stale from the old workbook); copied to `netlify/lib/catalog.js` line 187 and every generated page. The cause is that `make_ebooks.py` was not re-run for the upsell, or its write-back missed it.
- Evidence: `thanks.html?u=1` at 1440 and 390 px reads "Grid-Down Water | 56 page PDF". `pdfinfo grid-down-water.pdf` gives 32 pages.
- Fixed looks like: `pages` is 32 in products.json and catalog.js, and the rebuilt thanks page reads "32 page PDF". Re-run `make_ebooks.py` and `build.py`.

**R3-2 MINOR: the video script still points to the old slug.** `products/military-water-method/video/script.md` line 3 says the clip goes in `products/water-from-air/video/presenter.mp4`. Fixed looks like: the path uses `military-water-method`.

**R3-3 MINOR: the upsell promises "six no-power purification methods", but method 6 (certified UV) "needs a little power".** The guide's own heading says so (p23). Where: the `upsell.bullets[2]` text. Fixed looks like: "six ways to make water safe without the grid", or "five no-power methods plus UV".

**R3-4 MINOR (advisory): the cost was removed as Dan asked, but a buyer now sees no hint of the total cost before paying.**
- Evidence: the guide (p14 and p15) says "Most builds land around $350–$600". The FAQ "Do I need to buy anything else?" says "Yes ... a dehumidifier and a few hardware-store parts" without a range.
- Risk: refund requests, and ClickBank reviewers like plain disclosure. Suggested fix: keep the number off the page, but keep the plain FAQ line and add "the dehumidifier is the main cost". This is Dan's call.

**R3-5 MINOR: the Halbert price section is unchanged from round 2 (see R2-3).** The heading "About what you'd pay for two cases of bottled water." sits above a "$7, once" line and repeats the close. Fixed looks like: one price statement.

**R3-6 MINOR: the draft "Object" switch also shows on phones (390 px, bottom-left), where no right object is drawn.** It does nothing visible there. It is also draft-only (status "draft", or `?pick`), so confirm that it disappears when the status changes at launch. Fixed looks like: hide it below the phone breakpoint.

**R3-7 MINOR: Grid-Down Water layout.** Several pages are sparse: p6 (about 8 lines), p11 (two paragraphs and a box), p13 (fuel box only). The "What to store it in" good/avoid lists split across p19 and p20 (the right-hand "Avoid" column lands beside the continued left list). Fixed looks like: tighten the flow, or accept. The contents numbers are all correct (checked all 12 against the page footers).

**R3-8 MINOR: housekeeping.** There is an untracked stray `gift.png` in the repo root. `config.json` `abTest.activeVariants` still lists `ogilvy` (the product overrides it, so it is harmless, but the pages embed the old list). Fixed looks like: remove `gift.png`; update the default list to halbert and sugarman.

**R3-9 MINOR (advisory): title and one comparison.** "Military Water Method" suggests a military origin. The mitigation is good (the disclaimer "Not made or endorsed by any military", the FAQ "Is this a military product? No"), so keep both. Sugarman says "Some water guides charge close to forty dollars". It is true of the competitor ($39 on the letters I fetched), but it is unsourced. Soften it to "Many guides charge several times more", or keep it.

## Verified fine (fresh evidence)

**Brief items**
- Build cost is gone from both variants' visible text (copy and FAQ). The only dollar figures in the copy are $7. The cost still appears in the guide, which is outside the sales-page brief.
- No "air" word in the title, `<title>`, eyebrow, headline or subhead of either variant. The method stays untold until the middle: Halbert reveals it at "The water was in the air around you all along" (section 5 of 17). Sugarman reveals it at "So what is it?" (section 3). The title is "Military Water Method" everywhere (index, gift, upsell, thanks, share).
- The colors and ebook theme are unchanged. Only the frame changed.
- The Halbert variant is long, story-led, with a specific opening scene, a "where do soldiers get water" curiosity bridge, a reveal and a P.S. with a task. The Sugarman variant has the "bad news first" candor, a hook that opens a gap, the "I looked at the DIY versions first" voice, and a "tonight, a two-minute experiment" P.S. Both match their named styles.
- Both variants keep the honest corrections ("can't make 60 gallons", "not safe straight from the machine", "needs electricity"). The absorbent-material note (new military designs) is accurate.
- No religious content anywhere (scanned copy, FAQ, emails, PDFs for scripture, faith, prayer and apocalypse terms: none).

**Clean tech frame**
- Index at 1440 and 390 px: no scroll overflow, no console errors, no 4xx/5xx for both variants and both objects (`?obj=jerrycan`, `?obj=valve-tank`).
- Hard-edged, rigid look (steel gradient jerrycan with level window; valve tank with gauge and valve wheel). A grid overlay, a mono label font and square corner brackets, with nothing soft or glowing. The "Object / Jerrycan / Valve tank" switch sits bottom-left on desktop.
- Landing and burst frames captured for both objects: the jerrycan drops in, brackets lock on the button, the button fills against a tick scale (`gauge-fill`). The valve tank lands, a gauge snaps into the green, then fills (`pressure`). Both are readable at a glance. The checkout modal opens.
- Gift page, `?from=gift` banner, `?popup=1`, `?preview`: no errors at either width.
- Demo flow: buy, then upsell ($27 button, 60-day refund and one-time-payment line), then thanks (`?u=1`). Both PDF links return 200, and the thank-you page has the how-to-open text, the CLKBANK*COM statement line and the support email.
- `core.html`, `frame.js` and `frame.css` have no diff. `build.py` has `CORE_LIKE = ("core","cleantech")`. CLAUDE.md has the clean tech section (art spec, objects, bursts, switch).
- Regression: manifestation-mindset, weight-loss-mindset, shaolin-kung-fu-30-days, forex-trading-basics and core-sample, each at index, gift, upsell and thanks, at 1440 and 390 px: no console errors, no overflow. `npm test`: 12 of 12 pass. `_redirects` returns 404 for the main and Grid-Down PDFs, `/scripts/*`, `copy.md`, `research.md`, the review files and the video script. `standalone/military-water-method.html` exists.

**Grid-Down Water PDF (32 pp): every page rendered and read**
- Every upsell bullet maps to the guide: power math (p10 to p11); generators, fuel and CO (p12 to p13); battery and solar sizing (p14); power plan (p15); timeline (p5 to p6); hidden water (p7); streams, ponds and springs (p8); linked barrels and the 275-gallon tote (p17 to p18); a month of storage (p19 to p20); six methods including pool shock (p22 to p24); plan, logs and card (p25 to p31).
- Numbers checked: 500 W x 24 h = 12 kWh; battery 2,000 Wh with 10 to 15% loss gives about 3.5 h; the solar table (panel W x 4 to 5 h x 0.75); EU2200i about 8 h on under a gallon at a quarter load; 0.62 gal per sq ft per inch gives 560 gal on 1,000 sq ft at 0.9; 55 gal is about 460 lb; 275 gal is about 2,290 lb; a month for four is 120 gal; a year is 1,460 gal (27 drums). Colorado's 110-gallon limit matches.
- Disinfection matches EPA and CDC: the bleach table (6% = 8 drops per gallon, 8.25% = 6), 30 minutes, the double dose for cloudy water, boiling 1 minute (3 above 6,500 ft), SODIS 6 hours (2 days if cloudy). The pool-shock method is EPA's two-step (1 heaping tsp per 2 gal for the stock, 1:100, about 1 pint per 12.5 gal), with safe-storage and oxidizer warnings.
- Safety content is strong: generators 20+ ft out and never in a garage, a CO alarm and 911 action, a no-backfeed warning plus an electrician-installed transfer switch, fuel storage, a private-well pump warning, "never drink" lists, no chemical or floodwater use, and an "old ways" box debunking rum and silver "cures". The 6-gram scan found no copying.
- Contents page numbers all match, and the plan, log and card pages are usable.

**Main and free PDFs after the rework**
- The diff against round 2: the title and the parts table only (the raw-tank spigot and a labels line were added). The guide still says "Water Out of Thin Air" for chapter 1 and still lists costs. Both are fine, since the brief covers the sales page, and the guide is where the method is told.
- The free story now reads "a full jug shared" (R2-5 is fixed).
- The four sales-page chapter promises (Ch2, 3, 4, 6, 7, 8, 10, 12) still map to pages.

**Originality and compliance**
- N-gram scan (6 and 8 words) of the copy, emails, FAQ, upsell and three PDFs against the four source PDFs: zero 8-word hits and one generic 6-gram ("a 60 day money back guarantee"). Compared with the two competitor letters I fetched: no shared phrasing. The structure is also different (they rely on fear, scripture, a pen-name founder, unsourced threats, shipped hard copies and fake-scarcity lines; this copy has none of those). The only shared idea is the generic "water from air, military device" angle.
- Emails: 5 free (days 0, 1, 3, 5, 7) and 5 buyer (days 0, 1, 3, 6, 14). The day-6 power-outage email carries `skipIf: bought-upsell`. No workbook mentions remain.
- US spelling and dollars, no guarantees or income or health claims, "results vary", the 60-day refund and the ClickBank footer are present.

## Notes for the builder
- Fix R3-1, re-run `make_ebooks.py` and `build.py`, then re-check `thanks.html?u=1`.
- Everything else is optional polish.
- I changed no product file. Screenshots are in `/home/claude/work/review-b/r3/`.
