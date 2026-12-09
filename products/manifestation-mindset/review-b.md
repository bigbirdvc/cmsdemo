# Independent review B: Law of Attraction: The DAWN Method (manifestation-mindset)

Evidence folder: /home/claude/review-evidence/b/ (screenshots, contact sheets, video frames). Scripts: /tmp/rb/scripts/.

## Plan (written before checking)
1. Rules: CLAUDE.md, product-content-rules.md, spec.md. Scan every deliverable for British spelling or words, pound signs, banned claims, guarantees, health or income claims.
2. Promises: match every sales-page, gift, upsell, popup, FAQ and email promise to the page in the PDFs that delivers it. Check contents page numbers and counts (chapters, 50 list slots, 30 days, 4 reviews, 8 affirmations, page counts).
3. End to end: Chromium at 1440 and 390 wide. Sales (both variants), exit popup, checkout, upsell yes and no, thank-you u=1 and u=0, gift flow, standalone, legal pages. Console errors, failed requests, broken links, horizontal overflow.
4. Visual: render all 96 PDF pages and look at them; screenshot every page at desktop and phone.
5. Originality: 6-gram and 8-gram overlap against the four source PDFs; check research claims against sources.
6. Build reproducibility: run build.py on a copy of the repo and diff.

## Verdict: FAIL (0 BLOCKER, 5 MAJOR, 7 MINOR)

## Findings

### B1 MAJOR: On phones the page widens and the Buy bar is clipped, with its price wrapping
- Where: products/manifestation-mindset/index.html (and standalone); .divider rule in design/templates/core.html line 72 (`margin:0 -10vw`, canvas wider than the viewport).
- Evidence: Playwright at 390x844 mobile gives `scrollWidth 406, innerWidth 406`. Hiding `.divider` brings it back to 390. The fixed `.mbar` has top 805 and bottom 867 against a 844 visual height. Screenshots: mbar-360.png, scroll-phone-halbert-03.png. At 360 wide the bar reads "Law of Attraction: The / DAWN Method" and the button wraps to "Download / Now: $2.97", cut off at the bottom edge. weight-loss-mindset does not overflow (390), but forex-trading-basics and shaolin-kung-fu-30-days do (406), so it is a core-frame bug.
- Fixed looks like: scrollWidth equals innerWidth at 320, 360 and 390; the Buy bar is fully visible with "Download Now: $2.97" on one line (or the title is dropped on narrow screens). Dividers clip inside the viewport (for example `overflow-x:clip` on html or a width of 100vw with the margins removed). Check every core product.

### B2 MAJOR: Empty "reviews" section shows placeholder boxes to buyers
- Where: sales page, both variants, between "Is this for you?" and "Start tomorrow morning." Data: `reviews: []` and sections[].type "reviews".
- Evidence: page text "What readers are noticing. / A real reader review goes here. x3" (text-desk-halbert.txt lines 95-100; scroll-desk-halbert-06.png).
- Why it matters: a live page would show an editing placeholder under a "From readers" heading. The repo rule (empty means 3 placeholder slots) is a CMS design choice, but it should not reach buyers.
- Fixed looks like: hide the reviews section (heading too) until real reviews exist, or remove the section from both variants.

### B3 MAJOR: Exit-popup confirmation says the free gift is a "1 page PDF"
- Where: design/frame.js line 160 (hard-coded `Free · 1 page PDF`).
- Evidence: after submitting the popup, text is "The Thank-You-in-Advance Letter / Free · 1 page PDF" (flow-popup-sent.png). The file is 6 pages (pdfinfo; products.json pdfs.free.pages = 6; gift page says "six-page").
- Fixed looks like: use `P.pdfs.free.pages` ("Free · 6 page PDF").

### B4 MAJOR: Hero video on both sales pages has a visible "HeyGen" watermark; its spoken script cannot be checked
- Where: products/manifestation-mindset/video/presenter.mp4 (products.json `video.enabled: true`), shown under the headline in both variants.
- Evidence: frames in video-frames.png show a "HeyGen" logo bottom right, a generated presenter in a beachfront penthouse (it suggests a wealth outcome), 10 s, with audio (mean volume -21.8 dB). There is no script or transcript in the repo or packet, and I have no speech tool here, so I could not verify the words against the content rules (no guaranteed results, no income claims, no fake testimonial).
- Fixed looks like: a watermark-free video (or video turned off), a script saved in the repo that follows the content rules, the avatar not presented as a customer or testimonial, and an updated ClickBank-approval note if the video was part of the approved page.

### B5 MAJOR: British words in a US-English product (agreed rule: US spelling and US words)
Evidence (pdftotext of the PDFs; products.json; emails.json):
- "kettle" as the morning anchor: free PDF p.3 ("by the kettle") and p.5 ("while the kettle boils"); main PDF p.3 ("Keep it by the kettle"), p.27 ("While the kettle boils"); workbook Day 12 prompt ("while the kettle boils"); Halbert sales bullet ("A printable DAWN card for the kettle"); buyer email mm-b1 ("put it by the kettle"). US: coffee maker, "by the coffee pot", "while the coffee brews".
- "advert" / "adverts": main PDF p.17 ("read one job advert just to learn the words") and p.31 ("read two adverts"). US: job posting or ad.
- "duvet": main PDF p.30 (love example, "Sunlight on the duvet"). US: comforter or blanket.
- "parcels": workbook p.15 ("takes in parcels"). US: packages.
- "adviser": main PDF p.2 and p.5 ("financial adviser"); US usage is mostly "advisor".
- Also "tea break" (workbook p.54) is borderline.
- Fixed looks like: all of these changed; re-run `scripts/make_ebooks.py manifestation-mindset` and the build; grep again.

### B6 MINOR: Overclaim in the Halbert hero
- Where: variants.halbert.subhead; rendered in the hero and the sub-hero line.
- Evidence: "Four steps that every Law of Attraction teacher agrees on, in one short book." The book itself hedges ("Gratitude might be the one thing every teacher agrees on"). An all-teachers claim is unprovable.
- Fixed looks like: "Four steps drawn from a century of Law of Attraction teaching."

### B7 MINOR: The book promises an outcome in one place
- Where: main PDF p.25 ("What DAWN does promise is a calmer, clearer, more hopeful start to every day"); echoed in the FAQ answer (disabled), email mm-f4 ("you'll start each day clearer and calmer") and the "Is this for you" language.
- Why: rules say no guaranteed results of any kind; the page itself says "Results vary" two sentences earlier. It is a mood promise rather than a health claim, but it is still a promise.
- Fixed looks like: "What DAWN offers is a simple, calmer way to begin each day." and "many readers find...", with no "promise".

### B8 MINOR: Standalone copy cannot complete the flow or play its video outside the repo
- Where: standalone/manifestation-mindset.html.
- Evidence: Buy, then "Complete demo purchase" navigates to standalone/upsell.html (does not exist; page shows chrome-error://chromewebdata/). The video src is "../products/manifestation-mindset/video/presenter.mp4", which fails when the file is opened on its own, although CLAUDE.md says it "opens anywhere without the repo".
- Fixed looks like: inline or absolute URLs for the upsell link and the video, or document that standalone is a view-only preview.

### B9 MINOR: PDFs are A4, but the audience is US
- Evidence: pdfinfo shows "Page size: 594.96 x 841.92 pts (A4)" for all three. Printing on US Letter paper scales the workbook and the DAWN card.
- Fixed looks like: Letter (8.5 x 11 in) page size in the ebook CSS or make_ebooks.py.

### B10 MINOR: Authored price copy never displays; the voice is inconsistent
- Evidence: core.html lines 405-406 drop the price section; "I priced the DAWN Method at $2.97 on purpose..." (Halbert) and "The DAWN Method costs $2.97." (Ogilvy) appear nowhere on the rendered pages (text-desk-*.txt). The Halbert body says "I went back to the classics" and "so I made one" (emails) and "I read every reply", but emails are signed "The DAWN Method team" and the page has no named author.
- Fixed looks like: remove the dead copy or render it; choose either a named author or "we".

### B11 MINOR: PDF layout polish
- Evidence (contact sheets law-of-attraction-dawn-method-sheet1-3.png): main p.5 opens with an orphaned "What research adds" box separated from the Chapter 1 text; p.8 holds only a single callout and 2 paragraphs; p.25 is about 70% empty. Free PDF p.4-5 fine. Free PDF embeds a fallback font (LiberationSerif-Bold, probably for the heart glyph in "Love, me ♡").
- Fixed looks like: let content flow so no page is mostly empty and no callout is orphaned; embed a font that has the glyph.

### B12 MINOR: Fixed "Yes, add it" button overlaps content on the upsell page
- Evidence: sheet-desk-others.png and sheet-phone-others.png: the floating order button covers the third bullet at first load ("Weekly reviews... Rituals") and, on phone, the card title. It scrolls away but looks like a collision on first view.
- Fixed looks like: reserve bottom padding or keep the button in flow above the fold.

## Checked and found fine (with evidence)
- Build: `python3 scripts/build.py` on a copy of the repo produces no diff for products/manifestation-mindset or standalone/manifestation-mindset.html.
- PDF counts: free 6, main 32, workbook 58 pages (pdfinfo); matches products.json and the spec.
- Contents pages: the main book's TOC page numbers (4, 7, 9, 12, 14, 17, 19, 22, 24, 27, 29) match the real pages. The workbook TOC (5, 6, 7, 8, 10, 11, 13, 14, 15, 17, 25, 33, 41, 49, 53) matches the pages.
- Workbook: 50 numbered slots (pp.8-9), 30 day pages each with a distinct prompt (extracted), 4 weekly reviews (pp.24, 32, 40, 48), Day 30 look-back p.51, certificate p.52, 369 / two-cup / wallet note pp.54-57. No mind-movie or 55x5 anywhere.
- Promise match: sales bullets, chapter list (11), "printable DAWN card" (main p.28), two-minute scene and "replay at night" (ch.5), if-then from "94 studies" (ch.7), gift page bullets (free PDF: why it works p.2, six steps p.3, example p.4, fill-in p.5, eight affirmations p.6), upsell bullets (all present in the workbook). Covers say Step 1 / 2 / 3 of 3 and "Try it / Learn it / Live it".
- Compliance in content: ch.1 "What it isn't" (no blame, no magic money, not a replacement for help, not for controlling others); wallet note says "Never borrow money or use a credit card"; worked-example note says the examples are illustrations, not testimonials; "Results vary" on every page; no health, income or scarcity claims; no pound signs; no "The Secret" or "Abraham" naming (grep).
- ClickBank pieces: footer product support + order support + retailer disclaimer + Privacy/Terms/Contact on sales, gift, upsell and thank-you pages; 60-day guarantee in the secure line, the seal and the P.S.; upsell shows one-time $9.97, ClickBank, 60-day refund; thank-you page explains opening PDFs, CLKBANK*COM, support email; the gift form and popup both carry "Unsubscribe any time" + Privacy link; legal pages read correctly (60-day refund, ClickBank retailer, results disclaimer).
- Flow (Chromium): sales (halbert, ogilvy), popup (mouseout trigger), checkout modal, upsell Yes and No, thank-you u=1 (two downloads) and u=0 (one), and the gift form submission to index.html?from=gift with a download banner; no console errors and no broken local links (fonts blocked in the sandbox only). All buy labels read "Download Now: $2.97" / "$9.97".
- Desktop layout: hero, right object, dividers and footer render properly (scroll-desk-*.png, sheets).
- Originality: no 8-gram overlap with the sources except the Atkinson "I believe in the I DO, as well as the I AM" quote (public domain, attributed, 1901 date verified in the source) and the book title. 6-gram overlaps are generic phrases only. Research claims match the sources (Gollwitzer & Sheeran 94 studies; Emmons & McCullough two-month goal progress; Oettingen fantasy finding).
- Emails: 5 free (days 0/1/3/5/7) and 5 buyer (0/1/3/6/14); upsell is mentioned only in buyer email 4; no banned claims.

## Not checked
- The video's spoken words (no transcript, no speech tool). Live GitHub Pages URLs (the sandbox proxy blocks that host); the legal links are absolute https://bigbirdvc.github.io/cmsdemo/... and only work once that is published. The business name, support email, address, and the simulated checkout and email are known placeholders and are not reported.

---

## Round 2 (re-verification after the builder's fixes)

Evidence prefix `r2-` in /home/claude/review-evidence/b/. Note: while starting this round I ran `python3 scripts/build.py` once in the real repo to confirm the build still runs (it completed cleanly and printed no warnings); it only regenerates files and I changed no sources.

### Round 2 result (summary): PASS, 0 BLOCKER, 0 MAJOR, 5 MINOR (details in the table and the last section).

### Re-check of each earlier finding
| ID | Result | Fresh evidence |
|---|---|---|
| B1 phone overflow and clipped Buy bar | Fixed | Mobile emulation at 320/360/390 wide: scrollWidth equals innerWidth for manifestation-mindset, forex, shaolin, weight-loss and core-sample (script output, e.g. `[360, 360, 640 ...]`). The Buy bar is fully inside the viewport (bottom 628 of 640) at 360. Leftover nit R2-1 below. |
| B2 placeholder review boxes | Fixed | Sales text (desktop and phone, both variants) contains neither "real reader review" nor "What readers are noticing"; the section is gone (r2-sheet-desk-halbert.png). |
| B3 "1 page PDF" | Fixed | Popup confirmation now reads "Free · 6-page PDF" (flow output). |
| B4 watermarked video | Fixed (switched off) | products.json `video.enabled: false`; the page keeps only a hidden empty `<video>` (display none, height 0); no HeyGen frame appears on any page. presenter.mp4 is still in the repo folder, unreferenced (fine, remove when the new clip arrives). |
| B5 British words | Mostly fixed | pdftotext of all three rebuilt PDFs, sales text, products.json, emails.json: no kettle, advert, duvet, parcel or adviser left. Left: "tea break" (workbook, borderline) and "lift" (valid US usage). |
| B6 "every teacher agrees" | Fixed | New Halbert subhead: "A century of Law of Attraction teaching in one short book, and four simple steps you can do before breakfast." |
| B7 outcome promise | Fixed | Main p.25 now "What DAWN offers is a few calm, clear minutes at the start of each day"; FAQ answer and email mm-f4 no longer say "you'll start each day clearer and calmer". |
| B8 standalone page | Changed, partly fixed, one new bug (R2-2) | The build now adds `<base href="https://bigbirdvc.github.io/cmsdemo/products/<slug>/">`, so upsell, video and PDFs resolve to the live site. I cannot reach that host from this sandbox (checkout navigation went to the live URL and failed with chrome-error), so it is unverified live. |
| B9 A4 | Fixed | pdfinfo: all three are "612 x 792 pts (letter)"; page counts still 6, 32 and 58. |
| B10 email voice | Fixed | No "I" voice in the 10 emails: "we made one", "We read every one", "This is our last email". (The Halbert page body still says "I went back to the classics", a page persona the coordinator left alone; the price paragraph that said "I priced" is never displayed.) |
| B11 fallback fonts | Fixed for the heart glyph | The free PDF no longer embeds LiberationSerif; all fonts are embedded (DejaVuSans only supplies the ✦ glyph). The layout items I also listed (orphaned research box p.5, short p.8, mostly empty p.25) were not in the fix list and remain (p.25 has about 160 words), see R2-4. |
| B12 upsell button overlap | Fixed | The order button now sits in the page flow under the offer card (desktop and phone first view show no overlap; r2-others-desk.png, r2-others-phone.png); no horizontal overflow at 320, 390 or 1440. |

### Full flow re-run (after the frame, footer, upsell, phone, reviews and standalone changes)
- Sales (halbert and ogilvy) desktop and phone: no page errors or console errors; both scroll through cleanly; sales to checkout modal to upsell works; upsell Yes to thank-you u=1 (two downloads) and No to u=0 (one download); the gift form to `index.html?from=gift` with the download banner (desktop and phone). All local links resolve (no BROKEN); footer (product support, order support, ClickBank disclaimer, Privacy, Terms, Contact) is present on sales, gift, upsell and thank-you pages; thank-you page keeps the CLKBANK*COM line and support email.
- Other products and the CMS (index.html, weight-loss, forex, shaolin, core-sample gift and sales pages, both legal pages) load with no page errors.
- PDFs: all 96 pages rendered on Letter and viewed (r2-*.png); the contents page numbers still match the real pages (main 4/7/9/12/14/17/19/22/24/27/29; workbook 5, 6, 7, 8, 10, 11, 13, 14, 15, 17, 25, 33, 41, 49, 53); 50 list slots, 30 day pages, 4 weekly reviews, certificate, rituals all present.
- The wallet-note ritual (workbook p.57) was rewritten as "thank as you pay" with "Pay for things you'd buy anyway, and never use the ritual as a reason to go over your budget". That is safer than before and matches the rules, but it was not in my findings, so it is noted here for the record.

### New or remaining findings (all MINOR)
- R2-1 MINOR: at 360 px wide the Buy-bar button text still wraps to two lines ("Download / Now: $2.97") (r2-mbar-360.png). Readable and fully visible; a cosmetic leftover from B1.
- R2-2 MINOR (new, caused by the B8 fix): in `standalone/*.html` the `<base href>` also rewrites in-page links, so the inline "Download Now" links, the skip link and the mobile bar's `#buy` now point to `https://bigbirdvc.github.io/cmsdemo/products/manifestation-mindset/#buy`. Clicking an inline buy link leaves the standalone file for the live site (and fails if that page is not published). Fixed looks like: keep the base but make the anchors absolute to the current document (for example `href="#buy"` handled by script, or `<a href="javascript:">` scroll), or write full URLs instead of using `<base>`.
- R2-3 MINOR: standalone buy flow depends on the live site being published; verify after the push (checkout to upsell.html, video once a new clip exists).
- R2-4 MINOR (carried over from B11): main p.5 starts with an orphaned "What research adds" box, p.8 holds one callout and two paragraphs, p.25 is mostly empty; "tea break" remains.
- R2-5 MINOR (carried over): the hero bottle on desktop touches the end of the Halbert headline at 1440 px (r2-sheet-desk-halbert.png first frame).

### Round 2 verdict
All of B1 to B12 are fixed or reduced to cosmetic notes. Open findings: 0 BLOCKER, 0 MAJOR, 5 MINOR. Verdict: PASS.
