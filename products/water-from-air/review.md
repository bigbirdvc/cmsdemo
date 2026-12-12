# Independent review: Water From Air: The Home Water Station

**Verdict: PASS** (0 BLOCKER, 0 MAJOR). Date: 2026-12-13.

Two reviewers worked in separate contexts and saw only the brief, the rules, the deliverables and the sources:
- **Reviewer A** (same model): 2 rounds. Round 1 FAIL (2 BLOCKER, 4 MAJOR, 12 MINOR), round 2 PASS (1 new MINOR, A19, since fixed).
- **Reviewer B** (Sonnet): 2 rounds. Round 1 FAIL (2 MAJOR, 11 MINOR), round 2 PASS (6 MINOR, the cheap ones since fixed).

Full reports with evidence: [review-a.md](review-a.md) and [review-b.md](review-b.md).

## Fixed
| Finding | Fix |
|---|---|
| A1 | The floating right object no longer blocks clicks on the buy button (`pointer-events:none`). Fixes every core product, including the same problem on weight loss and kung fu. |
| A2, B10 | Every gift page shows its own free PDF title again (a `//` comment had cut off the gift-block code). Water's card: "Your free story", "Send me the free story". |
| A3, A19 | Raw tank sized for a day's output (10–15 gallons, or two swapped tanks), with a bottom spigot, a tray, "empty it morning and evening" and an overflow troubleshooting row. |
| A4 | Lead and copper box: lead 10 ppb or more, copper above 1.3 ppm, what to do next (EPA action levels). |
| A5, B4, R2-1 | One lab-test line everywhere: "before everyday drinking, then once a season". |
| A6, B5 | Rain barrel diagram redrawn; labels sit beside their parts. |
| A7, A8 | ENERGY STAR wording current (minimum 2.01 L/kWh, "formerly 70 pints"); the unexplained "$270" is gone. |
| A9 | US words: power outage, cabinet, around, anymore. |
| A10 | Repeat the bleach dose if there's no chlorine smell; water heater refill step; SODIS bottles 2 liters or less. |
| A11, B7 | Station cards: plain background (no rain over text), fixed number column. |
| A12, B8 | Free story Part Four retitled "The dripper wakes up"; bleach header "Per gallon"; part openers no longer double their text. |
| A13, R2-5 | Story water totals add up; the Delgados share one full jug. |
| A14, A15 | Repeated line reworded; "nothing else to buy from us" removed. |
| A16, B11 | Video script: hose runs into an opaque RAW tank with a separate dated jug; "This guide". |
| A17 | Workbook "Old ways, new tools" note: rain catching from the old books, with a warning to skip their water "cures". |
| A18 | New optional `seo.description`; water's meta description now stands on its own. |
| B1 | "Most" water-from-air machines cool the air; DARPA's program is described as absorbent materials. |
| B2, B12, R2-3 | Build cost ($350–$600 in parts) and running cost (about $2.20 a day) on both sales pages; new "What other guides skip" and "Costs, plainly" panels; price heading now "The guide itself: $7, once." |
| B3, R2-6 | NATO figure attributed to a paper at a NATO research meeting and marked as a tuned best case; energy wording reconciled. |
| B6, R2-2 | Near-empty pages and one-line carryovers removed (parts table now fits one page). |
| B13 | "colours" comment fixed; weekly reviews track rain caught and station water made. |

## Open MINOR findings (left as is, with reasons)
- **B9 / R2-4:** no PDF bookmarks, and the free story and workbook cross-references aren't links. The contents pages do link to their chapters. Same as the DAWN PDFs (Paged.js); worth a pass in `make_ebooks.py` for all products later.
- **R2-2 (part):** main p13 and workbook p13 are partly empty where a chapter ends. Readable; not worth cutting content for.
- **B12 (part):** no cover mockup image on the sales page; FAQ written but off by default (CMS toggle).
- **P2 (frame, outside this product):** desktop core pages have no fixed buy bar, although CLAUDE.md rule 3 calls for one. Needs Dan's call, since it changes every product.
