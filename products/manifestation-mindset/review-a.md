# Independent review A: Law of Attraction: The DAWN Method (manifestation-mindset)

Reviewer A, 9–10 Dec 2026. I worked only from the brief, the rules (CLAUDE.md, product-content-rules.md, spec.md), the deliverables and the sources. I didn't fix, commit or push anything. Evidence (screenshots, renders, text dumps) is in `/home/claude/review-evidence/a/`. The scripts I used are in `/home/claude/review-scripts/`.

**Verdict: FAIL.** There are 3 BLOCKER, 5 MAJOR and 16 MINOR findings.

---

## 1. Plan (written before checking)

1. **Rules.** Read CLAUDE.md, the content rules and the spec, then check each rule against the deliverables:
   - US spelling and $
   - no guarantees, health, income or scarcity claims
   - no victim-blaming, no methods aimed at another person, no risky money moves
   - "Results vary" on every page
   - ClickBank page requirements and legal pages
   - copy rules (no repeated lines, the story's turn line, `cta`, upsell not mentioned on the sales page)
   - titles and ladder
   - excluded items (55x5, mind movie, three-day course)
2. **PDFs.** Render every page of all three PDFs to images and look at each one. Extract the text. Check page counts and contents against the spec, check that the contents pages are accurate, and look for print problems and stray layout.
3. **Promise-to-delivery.** Match every promise on both sales variants, the gift page, the popup, the upsell page, the covers, the contents pages and the emails to a specific PDF page.
4. **End to end.** In headless Chromium at desktop (1440×900) and phone (390×844, mobile emulation), go through:
   - sales page, mid-page buy link, buy, checkout, upsell yes and no, thank-you page and the actual file downloads
   - exit popup (exit intent and forced), with email submit
   - gift-first opt-in, then the `?from=gift` banner
   - split flow
   - standalone page and legal pages
   - CMS dashboard

   Record console and page errors, broken links and missing files.
5. **Look and feel.** Take viewport screenshots while scrolling both variants at both widths. Check overflow, the right object against the copy, fixed bars, popups and modals. Check the video.
6. **Originality.** Scan for 6- and 8-word runs shared with the four source PDFs (Atkinson, the decoded Hicks texts, the 21-Day Challenge). Compare by hand the rituals most likely to have been borrowed (wallet note, 369, two-cup, scripting). Check the web sources as far as the sandbox allows.
7. **Facts and build.** Spot-check the research claims. Rebuild in a scratch copy (`build.py`, `make_ebooks.py`) to confirm the committed files can be reproduced.

---

## 2. Findings

### BLOCKER

**A1. "Results vary" is missing on the upsell page and both thank-you pages.**
- **Rule:** CLAUDE.md, "'Results vary' on every page." `research.md` also claims "'results vary' on every page and PDF".
- **Location:**
  - `products/manifestation-mindset/upsell.html` and `thanks.html` (`?u=1` and `?u=0`).
  - These pages are rendered by `design/frame.js` lines 95–126. Neither template has a disclaimer line.
  - The upsell page is a $9.97 sales page with no disclaimer at all: no "results vary" and no "not medical/financial advice".
- **Evidence:** I scanned the rendered text in `pages/pages.json`. "results vary" was False for `desktop-upsell`, `desktop-thanks-u1`, `desktop-thanks-u0` and the phone versions. It was True for both sales variants, the gift page and the Terms page.
- **What "fixed" looks like:** The upsell and thank-you templates show the product's `disclaimer` (or at least "Results vary"). Rebuild and confirm it on every product.

**A2. The book and an email promise an outcome.**
- **Rule:** "Manifestation: no guaranteed money or outcomes", "no guaranteed results".
- **Location:** `law-of-attraction-dawn-method.pdf` p.25, "What if it doesn't come?" (source `scripts/ebooks/manifestation-mindset/main-2.html` line 131).
- **Evidence:** The text reads:

  > "Results vary from person to person, and nobody can promise you a particular outcome. What DAWN does promise is a calmer, clearer, more hopeful start to every day, and a person who's walking toward what they want instead of waiting."

  The same book contradicts this on p.32: "it does not promise any particular result".

  The same pattern appears in two more places:
  - email `mm-f4` (data/emails.json): "Nobody can promise you a result, but you'll start each day clearer and calmer."
  - the FAQ (currently disabled): "What you get is a clearer, calmer start to each day".
- **What "fixed" looks like:** Reword all three as an aim or invitation, not a promise. For example: "What DAWN is built to give you is a calmer, clearer start…" or "many readers find…". Then rebuild the PDF.

**A3. The Wallet Note bonus ritual closely paraphrases a copyrighted source's process, including its specific examples.**
- **Rule:** "Sources give ideas only; never copy or closely paraphrase their wording, structure or examples."
- **Location:** `30-dawns-workbook.pdf` p.57 (source `upsell.html` lines 325–334).
- **Evidence:** The source is *Money, and the Law of Attraction* (Hicks), §56, "The power of vibrationally spending vibrational money" (`money.txt` lines 2697–2711):

  > "Put 100 dollars in your pocket … notice how many things you could exchange this money for: 'I could purchase that' … if you mentally spend that 100 dollars 1000 times today, you've vibrationally spent 100.000 dollars"

  > "Someone said to us, 'I didn't have a 100 dollars, but I put an IOU in my pocket'. And we said, that's defeating the process, because you're walking around with the feeling of debt in your pocket, which is exactly the opposite of what you want to do."

  The workbook (p.57):

  > "every time you see something you'd like, say quietly: 'I could have that.'"

  > "Tally each one. Spend it twenty times in your head and you've felt 'I could' twenty times."

  > "At night, write the total of all the things you 'could have had' today. Enjoy how big the number gets."

  > "An IOU note doesn't work either: it carries the feeling of owing, which is the opposite of what you're practicing."

  The same steps appear in the same order: carry money, say "I could", multiply the spending and total it, then the IOU caveat. The IOU anecdote is the source's own example, with the same reasoning.

  Dan asked for a wallet-note ritual, so the idea is fine. The structure and examples are the problem. `research.md` says "no text used", but this is a step-by-step paraphrase.
- **What "fixed" looks like:** Rewrite the ritual in its own shape.
  - Drop the IOU caveat and the "multiply and total" device.
  - Use an original mechanism and original examples.
  - Keep the "never borrow or use credit" safety line.
  - Rebuild the PDF.

### MAJOR

**A4. Placeholder review boxes are shown to buyers on both sales variants.**
- **Location:** Sales page section "From readers / What readers are noticing." (`products.json` `reviews: []`; `design/templates/core.html` line 400 renders 3 placeholders).
- **Evidence:** Three dashed boxes reading "A real reader review goes here." See `scroll/d-halbert-07.png`, the Ogilvy sheet `scroll/d-ogilvy-sheet0.png`, and the phone shots in `scroll/m-halbert-sheet1.png`. The text is in the rendered page for both variants at both widths.

  This looks unfinished to a buyer and to ClickBank's approval reviewers. The brief's exceptions only cover the business placeholders and the demo checkout and email, so this isn't covered by them.
- **What "fixed" looks like:** When a product has no real reviews, the reviews section (kicker and heading included) isn't rendered. Rebuild and recheck both variants.

**A5. Phones: the page is wider than the screen, so the mobile buy bar is cut off and the price on it can't be seen.**
- **Location:**
  - `design/templates/core.html` line 72: `.divider{…margin:0 -10vw}`. This makes each divider 421px wide on a 390px phone.
  - `body{overflow-x:clip}` doesn't stop the mobile layout viewport from widening.
  - This is a frame-level issue. weight-loss-mindset shows the same `scrollWidth` of 406.
- **Evidence:**
  - Chromium mobile emulation at 390×844: `scrollWidth` 406 vs `clientWidth` 390, `innerWidth` 406 vs `visualViewport.width` 390 (`review-scripts/overflow.py`, `overflow2.py`).
  - The fixed `#mbar` bottom is at 867px against an 844px visible height.
  - Screenshot `scroll/crop-phone-mbar-cutoff.png`: "Download Now:" is visible, "$2.97" is cut off below the screen edge, and the product name is cut too.
  - The checkout modal card also touches or clips the right edge (`flow/phone-popup-checkout-sheet.png`, right panel).
  - ClickBank requires the price beside every buy button, and on phones it isn't visible on this one.
- **What "fixed" looks like:**
  - At 390px, `scrollWidth == clientWidth` on both variants.
  - The mobile bar sits fully on screen with "Download Now: $2.97" on one line (`white-space:nowrap`).
  - The checkout and popup cards are centered with margins.
  - Check every product.

**A6. Upsell page: the fixed order button covers the offer and the ClickBank refund line.**
- **Location:** `upsell.html` (`frame.js` `buyBar()`, line 129; `.brandbar` in `design/frame.css` line 22).
- **Evidence:**
  - **Phone:** the button is 195px wide, and its label wraps to three lines ("Yes, add it — / Download / Now: $9.97"). It sits on top of "One-time payment of $9.97, no subscription · Secure checkout via ClickBank" (`flow/crop-phone-upsell-button.png`).
  - **Desktop 1440×900:** on first view the button covers the end of the third bullet ("…three fun Bonus Rituals") (`flow/desktop-upsell.png`).
  - **Brand bar:** the fixed, transparent "LAW OF ATTRACTION: THE DAWN METHOD" bar overlaps text as you scroll, on both the upsell and thank-you pages (`flow/crop-phone-upsell-brandbar.png`).
  - CLAUDE.md says the one-time, ClickBank and refund line must sit beside the order button. It does, but it's hidden under the button.
- **What "fixed" looks like:**
  - The order button sits in the flow directly above the one-time and refund line, or it's a full-width bar with a one-line label and enough bottom padding that it never covers copy.
  - The brand bar has a background or isn't fixed.
  - Recheck at 390 and 1440.

**A7. Standalone page: buying leads to an error page.**
- **Location:** `standalone/manifestation-mindset.html`. It keeps relative links: `location.href='upsell.html'`, `thanks.html?u=…`, `index.html?from=gift`, and the popup's `href="free-thank-you-letter.pdf"`. `standalone/` contains only `.html` files.
- **Evidence:** In `review-scripts/flow.py`, clicking Buy and then "Complete demo purchase" on the standalone page ends at `chrome-error://chromewebdata/` at both widths. The popup's "Grab it now" link would also point to a missing `standalone/free-thank-you-letter.pdf`. CLAUDE.md says the standalone page "opens anywhere without the repo".
- **What "fixed" looks like:** `build.py` rewrites these links in the standalone copy to absolute URLs (`site.url` + `/products/<slug>/…`), or the standalone copy carries its own upsell, thank-you and PDFs. Clicking through from the standalone file then reaches the upsell, thank-you and download pages.

**A8. The presenter video is a 10-second HeyGen AI-avatar clip with a visible watermark, and its audio couldn't be checked.**
- **Location:** `products/manifestation-mindset/video/presenter.mp4`. It's enabled in `products.json` (`video.enabled: true`) and shown under the headline on both variants.
- **Evidence:**
  - `ffprobe`: 720×1280, 9.98 s, with an audio track.
  - Frames `video/f01.png` and `video/f02.png` show an AI avatar. `video/crop-heygen-watermark.png` shows the "HeyGen" logo burned into the lower right.
  - On phones the video fills most of the first screen (`pages/phone-sales-halbert-top.png`), which pushes the subhead and all copy below the fold.
  - There are no captions or transcript.
  - **Not verified:** I couldn't transcribe the audio here (installing a speech-to-text tool was refused). So I can't confirm that the script matches the DAWN product, uses the current name, or makes no claims. ClickBank reviews video claims too.
  - `cms/cms.html` line 332 says "Don't commit video files to the repo", but this 3.4 MB file is committed.
- **What "fixed" looks like:**
  - Dan confirms the spoken script fits the DAWN product and the content rules.
  - A watermark-free export, with captions (or the video turned off until a final cut exists).
  - Consider a shorter or smaller player on phones so the headline and subhead stay above the fold.

### MINOR

**A9. Factual slip in the book: "six words".**
- **Location:** main PDF p.17 (`main-2.html` line 19).
- **Evidence:** "William Walker Atkinson put it in six words: 'I believe in the I DO, as well as the I AM.'" The quote is 12 words. Its 1901 date and public-domain status check out: the 2023 edition's preface dates the creed to December 1901.
- **Fix:** "put it simply:".

**A10. The exit popup's success card says "Free · 1 page PDF", but the gift is 6 pages.**
- **Location:** `design/frame.js` line 160, hard-coded.
- **Evidence:** The gift page says "A free six-page…". See `flow/phone-popup-checkout-sheet.png` (middle panel).
- **Fix:** Use `P.pdfs.free.pages`.

**A11. Double numbering in the Ogilvy chapter list: "1 1 · How It Works", "2 2 · What You Want"…**
- **Location:** `products.json` lines 328ff. The titles include "n ·", and the frame's `<ol>` also numbers them.
- **Evidence:** `scroll/d-ogilvy-chapters-crop.png`.
- **Fix:** Remove the numbers from the titles.

**A12. An unsupported absolute claim: "Four steps that every Law of Attraction teacher agrees on".**
- **Location:** Halbert subhead (`products.json` line 107), which also feeds the page's meta description, `og:description` and `twitter:description`.
- **Evidence:** The book itself says "Most of them say the same few things" (p.2).
- **Fix:** Soften the wording, e.g. "the four steps Law of Attraction teachers keep coming back to".

**A13. Lines repeated between sections (copy rule).**
- **Evidence:**
  - The Halbert subhead opens "Decide. Assume. Walk. Notice.", and the method section's heading is exactly that line.
  - "before your coffee cools" appears in the method intro and again in the P.S.
  - Ogilvy uses "a 32-page guide" in the subhead and again in the first section.
- **Fix:** Rewrite one of each pair.

**A14. On desktop the wish bottle drifts over copy text.**
- **Evidence:** I measured (`review-scripts/robj.py`):
  - At 1440×900, page top: it covers 23px of the headline ("Method" / "Morning", `pages/crop-bottle-over-headline.png`).
  - At 1280 and 1440: about 40px over chapter-list items while floating.

  The rules allow "slightly into the copy, never far", but covering letters of the headline is visible. The fallback fonts in this sandbox may change the exact amount.
- **Fix:** Clamp the float path so it never overlaps text lines.

**A15. Phones: stray sparkles trickle from the top-left corner.**
- **Location:** `core.html` line 540. `BUR.trail(robj.getBoundingClientRect())` keeps running when the bottle is hidden on phones, so its rect is 0,0.
- **Evidence:** Sparkles at top left in `pages/phone-sales-halbert-top.png`.
- **Fix:** Skip the trail when the object isn't displayed.

**A16. All three PDFs are A4, not US Letter.**
- **Location:** `scripts/ebooks/ebook.css` line 28, `size:A4`.
- **Evidence:** `pdfinfo` shows 594.96 × 841.92 pt.

  For a US product that sells "printable" pages, printing at 100% on Letter clips the bottom 0.69 in, where the page numbers are, or forces scaling.
- **Fix:** Letter size, or confirm that A4 is intended.

**A17. The DAWN card is listed as a separate item, and it's a dark card on a "Print me" page.**
- **Evidence:**
  - The buy list shows "The printable DAWN card" as a separate item. It's page 28 inside the 32-page PDF, and a buyer may look for a separate file.
  - The card is a full dark-navy block, which uses a lot of ink. CLAUDE.md says inside pages are cream "so they're readable and printable" (`pdf/crop-main-p28-card.png`).
- **Fix:** Reword to "with a printable DAWN card inside", and add a light, ink-saving version of the card.

**A18. Some examples are close to the 21-Day Manifesting Challenge.**
- **Evidence:**
  - Main p.23 "Give a little": "It doesn't need to be money: make someone a cup of tea, leave a kind note". The Challenge, Day 8, says "assuming we need to use money… don't cost a thing… writing a little note… making a cup of tea for someone".
  - Free p.4 "Other small wishes to try: … a free coffee" and the "start small" framing. The Challenge, Day 1, says "Maybe it's … a free coffee".
- **Fix:** Swap in original examples.

**A19. The free gift and workbook titles don't lead with "Law of Attraction".**
- **Location:** "The Thank-You-in-Advance Letter" and "30 Dawns: The Law of Attraction Workbook".
- **Evidence:** CLAUDE.md and the spec both say titles lead with "Law of Attraction", but the spec itself names these two this way. Both covers do show a "LAW OF ATTRACTION" eyebrow at top center, which meets the brief's "title or subtitle, top and center".
- **Fix:** Dan confirms which rule wins, then rename or update the rule.

**A20. Two of CLAUDE.md's "Core design rules" aren't met by the core frame on desktop.**
- **Evidence:**
  - Rule 1, a frame border around the viewport: there's no `.frame` on core-template pages.
  - Rule 3, a buy bar fixed at bottom center: `.mbar` only shows at 760px or narrower.
  - This applies to the frame, not just this product.
- **Fix:** Implement both, or update the rules to match the core frame.

**A21. Awkward share title.**
- **Evidence:** `og:title` and `twitter:title` read "Law of Attraction: The DAWN Method: The New Law of Attraction Method That Takes Five Minutes a Morning". That's two colons and the phrase "Law of Attraction" repeated.
- **Fix:** Use a separator, e.g. "Law of Attraction: The DAWN Method | Five Minutes a Morning".

**A22. Email sequence details.**
- **Evidence:**
  - People who already bought the upsell still get buyer email `mm-b4`, which sells them the workbook they own. `_notes` only removes buyers from the free sequence.
  - The emails are signed "The DAWN Method team" but speak as "I" ("I read every reply", "so I made one").
- **Fix:** Suppress `mm-b4` for upsell buyers, and pick one voice.

**A23. The workbook's setup time looks unrealistic.**
- **Location:** Workbook p.2.
- **Evidence:** It says "Set up (one evening, about 30 minutes)". The setup is 11 worksheets: a 50-item list, a story rewrite, a scene, scripts, a future journal, affirmations, if-thens and the Good Things Page. That is unlikely to fit in 30 minutes and could feel like homework against Dan's "fun and easy and simple".
- **Fix:** "Pick the ones you enjoy; your list of 50 can grow all month."

**A24. British spellings in the shipped page source.**
- **Evidence:** Code comments copied from `core.html` into every sales, gift and standalone page say "colour", "centre", "travelling". They're not visible on screen, but the rule says US spelling "everywhere".
- **Fix:** Change the comments.

---

## 3. What I checked and found fine

**Spec contents and page counts.**
- **Free gift, 6 pages:**
  - p.1: cover with Step 1 of 3 · Try it
  - p.2: why it works, with research box
  - p.3: six steps
  - p.4: worked example
  - p.5: fill-in letter
  - p.6: 8 affirmations (4 + 4) and the DAWN teaser
  - No three-day course.
- **Main, 32 pages:**
  - Cover with Step 2 of 3 · Learn it and the subtitle "Manifest what you want in five minutes a morning".
  - Chapters 1–11 match the spec's titles and order: p.4, 7, 9, 12, 14, 17, 19, 22, 24, 26–27 and 29.
  - The DAWN card is on p.28.
  - The contents page numbers match.
- **Workbook, 58 pages:**
  - Setup worksheets on pp.5–15: wish, But List, story rewrite, dream-life list of 50 (pp.8–9), scene, script templates, future journal, affirmation builder and bank, if-then plans, Good Things Page.
  - 30 daily pages on pp.17–50. Each has its own prompt, and I confirmed all 30 prompts are different in the source array.
  - Weekly reviews on pp.24, 32, 40 and 48. Day 30 look-back on p.51, certificate on p.52.
  - Bonus Rituals: 369 (pp.54–55), two-cup (p.56), wallet note (p.57).
  - The contents page numbers match.

**Covers and ladder.** Every cover shows "Step n of 3" and the Try it · Learn it · Live it row. The product title "Law of Attraction: The DAWN Method" is top and center on every page. DAWN's letter openers are clean.

**Sales promises matched to PDF pages:**

| Promise | Where it's delivered |
|---|---|
| Old story "but" and where you learned it | pp.9–10 |
| Rewrite in one sitting | p.14 table |
| Two-minute scene and best time to replay it | p.14, "as you fall asleep" |
| Climb a rung at a time | pp.12–13 |
| Four ways: rewrites, scene, scripting, affirmations | pp.14–15 |
| Tiny step, spot the nudges | pp.17–18 |
| One-sentence if-then | p.19 |
| Gratitude, Good Things Page, collect evidence | p.22 |
| Keep the what and why | p.24 |
| Printable card | p.28 |
| Money, love and work examples | pp.29–31 |
| Two ways to see it, research | pp.4–5 |
| Three questions | p.10 |
| Acting as if | p.17 |
| Optional evening note | p.27 |
| 32 pages, 11 chapters, about 30-minute read | 7,777 words |

The gift page bullets, popup and upsell bullets all map to the PDF pages listed above. "Instant download, emailed" is covered by the thank-you page and email `mm-b1`.

**Research claims checked:**
- Atkinson: *Thought Vibration*, 1906, and the 1901 creed (2023 edition preface).
- Gollwitzer & Sheeran: 94 studies, 2006.
- Oettingen: positive fantasies, WOOP.
- Emmons & McCullough: 2003, gratitude vs hassles, goal progress "over a two-month period" (Emmons page, via WebFetch).

**Originality:**
- 8-word runs shared with the four source PDFs: only Atkinson's title and his public-domain creed line.
- 6-word runs: only generic phrases.
- No other brand names (The Secret, Abraham, Hicks, Neville, Byrne, Tesla).
- 369, two-cup and scripting are written in the book's own words.

**Content rules:**
- No British spellings or £ in any visible text: PDFs, pages, emails, `products.json` copy or legal pages (dictionary scan plus a targeted word list).
- No health, income or scarcity claims.
- Anti-blame box on p.5. Love wishes are framed as qualities, not a person (p.30).
- Risky-money guards: pp.18, 29, 57.
- No 55x5, mind movie or whisper method.

**Flow, at both widths:**
- Sales page (mid-page link scrolls to #buy), then checkout ($2.97), then upsell.
- Upsell yes: checkout ($9.97), then `thanks.html?u=1` with 2 downloads. Both files downloaded: 678,952 B and 874,556 B.
- Upsell decline: `thanks.html?u=0` with 1 download.
- Exit popup: fires on real exit intent (mouseout at y<0) and with `?popup=1`. After email submit it offers the free PDF, and the file exists.
- Gift page: submit, then `index.html?from=gift` with a working download banner and no second popup.
- Split flow: 6 of 12 fresh visitors went to the gift page.
- No page errors or console errors on any page. The only failed requests were Google Fonts (blocked by the sandbox) and the normal media range abort.
- The CMS dashboard loads and lists the product.

**ClickBank and legal:**
- Footer on every page: product and order support with equal prominence, retailer disclaimer, Privacy · Terms & Refund · Contact links.
- Price on every buy label ("Download Now: $2.97").
- 60-day guarantee in the secure line and the seal. Trust row.
- Upsell page: one-time payment, ClickBank checkout and refund text.
- Thank-you page: how to open PDFs, CLKBANK*COM, support email.
- Opt-ins: "Unsubscribe any time" plus a Privacy Policy link.
- Terms: 60-day refund, ClickBank as retailer, personal-use license, not professional advice (health, money, trading), results disclaimer, governing law.
- Privacy policy covers ClickBank, Kit, storage, cookies and rights.

**Copy rules:**
- Both story sections end with a turn line.
- `cta.line` describes the result.
- The upsell is never mentioned on either sales variant ("30 Dawns", "Workbook" and "$9.97" don't appear).
- The FAQ is off.

**Emails:** 5 free emails (days 0/1/3/5/7) and 5 buyer emails (days 0/1/3/6/14). The content matches the PDFs.

**Build:**
- `build.py` in a scratch copy reproduces the committed pages exactly, with no warnings.
- `make_ebooks.py manifestation-mindset` reproduces 6, 32 and 58 pages with identical extracted text and no split-block warnings.
- The page has a canonical link, meta description and OG/Twitter tags. `share.png` is 1200×630.

**Not findings, per the brief:**
- Demo checkout and email.
- Placeholder business name, support email and address.

  Related: `clickbank.vendor` is empty, so the ClickBank Trust Badge is off. Fill it in when the account is connected.

---

## 4. Limits of this review

- Google Fonts are blocked in this sandbox, so screenshots use fallback fonts. Line wraps and the exact bottle overlap may differ slightly with the real fonts.
- I couldn't transcribe the video audio (A8).
- The proxy blocked fetching the live github.io legal pages and the raw mindbodygreen and Ambrosini pages. For those web sources I relied on WebFetch summaries, so the copy check against them is lighter than the check against the four PDFs.

---

## Round 2 (re-test, 10 Dec 2026)

**Verdict: FAIL.** There are 0 BLOCKER, 1 MAJOR and 8 MINOR findings open. The MAJOR one is new: it came in with the A7 fix.

All Round 2 evidence is in `/home/claude/review-evidence/a/r2/`: `pdf/` (renders of all 96 pages plus contact sheets), `pages/` (`pages.json`, screenshots of every page at both widths) and `flow/` (click-through shots). Scripts are `pages2.py`, `flow2.py`, `standalone2.py` and `r2shots.py` in `/home/claude/review-scripts/`.

### How I re-tested
- **Rebuild:** rebuilt pages and ebooks in a scratch copy. The output matches the working tree exactly (same set of modified files and byte-identical HTML). The PDFs extract to the same text, at 6, 32 and 58 pages, all US Letter (612×792 pt). No build warnings.
- **PDF pages:** rendered all 96 pages again and looked at each one. Nothing overflows or splits after the switch to Letter. The contents pages still match (main: chapters on 4/7/9/12/14/17/19/22/24/27/29; workbook: 5–15, 17/25/33/41/49, 53).
- **Scans:** re-ran the 8- and 6-word source overlap scan and the British spelling scan on the rebuilt PDFs, the ebook sources and the emails.
- **Page render:** opened all 9 pages at 1440 and 390 (mobile). There are no page errors or console errors. The only failed request is Google Fonts, which the sandbox blocks.
- **Full flow at both widths:**
  - sales page, mid-page link, buy, checkout at $2.97, upsell
  - upsell "Yes": checkout at $9.97, then `thanks.html?u=1`. Both PDFs downloaded: 1,158,492 B and 1,154,307 B.
  - upsell "No thanks": `thanks.html?u=0` with one PDF
  - exit popup: submit email, get the free PDF
  - gift page: submit, then `?from=gift` with the download banner
  - standalone page
- **Other widths:** checked overflow at 360, 768, 820 and 1024 (mobile).
- **Other products:** checked the other four core products at both widths, since the shared frame changed.

### Status of Round 1 findings

| ID | Status | Fresh evidence |
|---|---|---|
| A1 Results vary | **Fixed** | The upsell page and both thank-you pages now show the product disclaimer ("…Results vary and depend on your own actions."). `pages.json` shows "results vary" True on every sales, gift, upsell and thank-you page at both widths, for all five core products. |
| A2 Outcome promised | **Fixed** | Book p.25 now reads "What DAWN offers is a few calm, clear minutes at the start of each day, and a simple way to keep walking toward what you want". Email `mm-f4` now reads "Nobody can promise you a result. What you get is a clear, five-minute way to start each day." The FAQ answer was reworded too. No other "promise" wording remains apart from disclaimers. |
| A3 Wallet Note | **Fixed** | Workbook p.57 is now a new ritual. You tuck a note in your wallet and say "Thank you for…" each time you pay, with a tally and a favorite of the day. The "Keep it kind" box says not to spend more. Nothing is left of the Hicks process: no "I could have that", no spend-and-total step, no IOU. The 8-word overlap scan finds only Atkinson's title and his public-domain creed line. |
| A4 Placeholder reviews | **Fixed** | `core.html` now leaves out the reviews section when there are no reviews; `?preview` still shows the empty slots. No sales page for any product shows "A real reader review" or the "What readers are noticing" heading. |
| A5 Phone overflow | **Fixed** | At 390 (mobile): `scrollWidth` 390 = `innerWidth` = `visualViewport` width. The mobile bar spans 770–832 inside an 844px screen, and "Download Now: $2.97" is fully visible (`r2/flow/m-sheet.png`, panel 6). The checkout card spans 20–370. No overflow at 360/768/820/1024 or on the other four products. |
| A6 Upsell layout | **Fixed** | The order button now sits in the page, right above the one-time, ClickBank and refund line, and covers nothing (`m-sheet.png` panels 1–3). The brand bar now has a solid background, so text no longer shows through it. On phones the label wraps to two lines inside a 334px button, which is fine. See also the new MINOR A26. |
| A7 Standalone flow | **Partly fixed, new issue → A25** | The page now has `<base href="https://bigbirdvc.github.io/cmsdemo/products/manifestation-mindset/">`. Buying now goes to `…/manifestation-mindset/upsell.html`, and the popup PDF to `…/free-thank-you-letter.pdf` (navigation requests logged by `standalone2.py`). I couldn't confirm those live URLs load, because the sandbox proxy blocks github.io. |
| A8 Video | **Resolved for now** | `products.json` has `video.enabled: false`. The `#vid` element stays hidden and `presenter.mp4` is no longer requested on any page. When Dan's new clip arrives, it needs the same checks: script, watermark, captions, phone height. |
| A9 "six words" | **Fixed** | p.17 now reads "put it in a single line". |
| A10 Popup page count | **Fixed** | The popup success card now reads "Free · 6-page PDF" (from `pdfs.free.pages`). |
| A11 Ogilvy numbering | **Fixed** | The Ogilvy chapter list now reads "How It Works / What You Want / …", with only the list's own numbers. |
| A12 "every teacher agrees" | **Fixed** | The Halbert subhead is now "A century of Law of Attraction teaching in one short book, and four simple steps you can do before breakfast." The meta, OG and Twitter descriptions picked up the same text. "agrees on" no longer appears on any page. |
| A13 Repeated lines | **Fixed** | The subhead no longer repeats the method heading. The P.S. no longer says "before your coffee cools" (it now appears only once). The Ogilvy prose no longer repeats "32-page guide". |
| A16 A4 paper | **Fixed** | All three PDFs are US Letter. The night-sky pages were resized to 215.9×279.1 mm and the worksheets shortened to fit. I checked all 96 pages for clipping or overflow and found none. |
| A21 Share title | **Fixed** | `og:title` and `twitter:title` now read "Law of Attraction: The DAWN Method \| The New Law of Attraction Method That Takes Five Minutes a Morning". |
| A22 Emails | **Fixed, with a note** | The emails now speak as "we" throughout. `mm-b4` has a new field, `"skipIf": "bought-upsell"`. That field isn't described in `emails.json` `_notes`, and no script or CMS code reads it. When Kit is connected, the automation must actually skip the email for workbook buyers. |
| A23 Setup time | **Fixed** | The workbook (p.2 and the Part 1 opener) now says "One or two relaxed evenings". |
| A14 Bottle over the headline | Open (not in this round) | The desktop top still shows the bottle at the end of "Morning" (`r2/flow/d-sheet.png`). |
| A15 Phone sparkle trail | Open (not in this round) | The code at `core.html` ~line 540 is unchanged. |
| A17 DAWN card | Open (not in this round) | The buy list still shows "The printable DAWN card" as a separate item, and the card on p.28 is still dark navy. |
| A18 Close examples | Partly fixed | Free p.4 now says "green lights all the way home" instead of "a free coffee". Main p.23, "Give a little", still says "make someone a cup of tea, leave a kind note". |
| A19, A20, A24 | Open (not in this round) | These are unchanged. The core sales page HTML still contains 6 comments with "colour", "centre" or "travelling". |

Other changes I spotted: the UK-flavored words are gone ("kettle" → "coffee maker", "duvet" → "comforter", "advert" → "job posting", "parcels" → "packages", "adviser" → "advisor", and the "♡" is removed). Nothing broke as a result.

### New findings

**A25 (MAJOR). On the standalone page, every in-page buy link leaves the page instead of scrolling to the buy section.**
- **Location:**
  - `standalone/manifestation-mindset.html` and every other `standalone/*.html`.
  - `build.py` inserts `<base href="{SITE}/products/<slug>/">`, which makes every `href="#buy"` resolve against the live site.
  - That covers the mid-page "Download Now: $2.97 →" link, the phone buy bar "Download Now: $2.97" and "Skip to buy".
- **Evidence:**
  - `pages.json` (desktop-standalone links): `#buy` resolves to `https://bigbirdvc.github.io/cmsdemo/products/manifestation-mindset/#buy`.
  - `standalone2.py`: clicking the mid-page link (desktop) or the phone buy bar sends a navigation request to `https://bigbirdvc.github.io/cmsdemo/products/manifestation-mindset/`. The page leaves the standalone file, which here ends on `chrome-error://`.
  - On the live site that would reload the sales page and could serve a different A/B variant.
  - On phones the buy bar is the main buy button, so in the standalone copy it now never reaches checkout without a reload.
  - Also, the standalone file no longer works offline or without the live site, while CLAUDE.md says "opens anywhere".
- **What "fixed" looks like:**
  - In-page anchors scroll within the page. Options: rewrite only the upsell, thank-you, PDF and video links to absolute URLs, not with `<base>`; or have the frame intercept `#…` clicks; or emit `href` values that include the current document.
  - Clicking the mid-page link, the buy bar and "Skip to buy" in the standalone file scrolls to `#buy` at both widths, while purchase still reaches the live `upsell.html`.

**A26 (MINOR). Desktop upsell: the order button is now just below the fold.**
- **Evidence:** At 1440×900 the "Yes, add it — Download Now: $9.97" button starts at y=906 (`flow2.py` rect `[523, 906, 394×55]`), so the first view shows the offer but no button (`r2/flow/d-upsell.png`).
- **What "fixed" looks like:** Tighten the spacing above the offer card (for example, shrink the motif row and hero margins) so the button and its refund line are visible without scrolling at 1440×900 and 1366×768.

### Round 2 counts
- **BLOCKER:** 0
- **MAJOR:** 1 (A25)
- **MINOR:** 8 open (A14, A15, A17, A18 (partly fixed), A19, A20, A24, A26)

**Verdict: FAIL**, because of A25. Everything else that was BLOCKER or MAJOR in Round 1 is fixed or resolved.

---

## Round 3 (re-test, 10 Dec 2026)

**Verdict: PASS.** There are 0 BLOCKER, 0 MAJOR and 9 MINOR findings open.

All Round 3 evidence is in `/home/claude/review-evidence/a/r3/`. Scripts are `pages3.py`, `flow3.py` and `r3check.py` in `/home/claude/review-scripts/`.

### How I re-tested
- **Rebuild:** rebuilt the pages in a scratch copy. Every `products/*/index.html`, `products/*/upsell.html` and `standalone/*.html` matches the working tree byte for byte.
- **Page render:** opened all 9 pages at 1440 and 390 (mobile). There are no page errors, no console errors and no sideways scroll. "Results vary" shows on every sales, gift, upsell and thank-you page.
- **Full flow at both widths:**
  - sales page, mid-page link and phone buy bar, checkout at $2.97, upsell
  - upsell "Yes": checkout at $9.97, then `thanks.html?u=1`. Both PDFs downloaded: 1,158,492 B and 1,154,307 B.
  - upsell "No thanks": `thanks.html?u=0` with one PDF
  - exit popup: "Free · 6-page PDF" offered, and the file exists
  - gift page: submit, then `?from=gift` with the download banner and no second popup
- **Other products:** checked the upsell page of all five core products at 1440×900, 1366×768 and 390 (mobile).

### Status of Round 2 findings

| ID | Status | Fresh evidence |
|---|---|---|
| A25 Standalone in-page links | **Fixed** | `build.py` now adds a click handler that keeps `#…` links inside the page, alongside the `<base>`. In the standalone file I clicked the mid-page "Download Now" (desktop and phone), the phone buy bar and "Skip to buy" (keyboard Tab+Enter). Each one scrolled to `#buy` (its top ended at −28 to 0 px), made no navigation request, and the URL stayed on the standalone file. Buying from the standalone page still goes to the live `…/manifestation-mindset/upsell.html`, and the popup PDF still points to the live `…/free-thank-you-letter.pdf`. The sandbox blocks github.io, so I still couldn't load those live URLs. |
| A26 Upsell button below the fold | **Fixed** | A second order button now sits above the offer card. It's visible on first view: at 1440×900 it spans y 473–528 (`r3/flow/desktop-upsell.png`), at 1366×768 the same, and on phones y 505–579. The other four products show it between y 402 and 587. Clicking the top button on every product opens the correct upsell checkout and goes to `thanks.html?u=1`. The original button and the full payment line are still lower on the page. No product has a fixed buy bar any more. |

The MINOR findings carried over from Round 2 are unchanged: A14, A15, A17, A18 (partly fixed), A19, A20 and A24.

### New finding

**A27 (MINOR). The line under the new top upsell button leaves out "no subscription" and "Secure checkout via ClickBank".**
- **Location:** the `design/frame.js` upsell template (all products).
- **Evidence:** The line under the top button reads "One-time payment of $9.97 · 60-day money-back guarantee". The full line ("…no subscription · Secure checkout via ClickBank · 60-day…") appears only under the lower button. CLAUDE.md says the one-time payment, ClickBank checkout and refund line goes beside the order button.
- **What "fixed" looks like:** Use the same full line under both buttons.

### Round 3 counts
- **BLOCKER:** 0
- **MAJOR:** 0
- **MINOR:** 9 (A14, A15, A17, A18, A19, A20, A24, A26-related A27, and the A22 note that Kit must honor `skipIf`)

**Verdict: PASS.** Nothing BLOCKER or MAJOR is open. Two things are still unconfirmed:
- whether the live github.io URLs that the standalone file links to actually load (the sandbox can't reach them)
- the replacement presenter video, which will need its own check when Dan supplies it
