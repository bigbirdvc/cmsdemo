# Independent review: Law of Attraction: The DAWN Method

**Verdict: PASS** (0 BLOCKER, 0 MAJOR). Date: 2026-12-10.

Two reviewers worked in separate contexts and saw only the brief, the rules, the deliverables and the sources:
- **Reviewer A** (same model): 3 rounds. Round 1 FAIL (3 BLOCKER, 5 MAJOR), round 2 FAIL (1 new MAJOR from a fix), round 3 PASS.
- **Reviewer B** (Sonnet): 2 rounds. Round 1 FAIL (5 MAJOR), round 2 PASS.

Full reports with evidence: [review-a.md](review-a.md) and [review-b.md](review-b.md).

## Fixed
| Finding | Fix |
|---|---|
| A1 | "Results vary" and the disclaimer are now on the upsell and thank-you pages (all products). |
| A2, B7 | The book (p.25), email mm-f4 and the FAQ no longer promise an outcome. |
| A3 | The Wallet Note (workbook p.57) is a new thank-as-you-pay ritual; it no longer follows Hicks. |
| A4, B2 | The empty reviews section is hidden until real reviews exist (shown with `?preview`). |
| A5, B1 | No sideways scroll on phones; the mobile buy bar fits on screen (all products). |
| A6, B12, A26, A27 | The upsell order button sits in the page, once above the offer card and once below, each with the one-time payment, ClickBank and refund line. |
| A7, B8, A25 | Standalone files use a base link to the live site for the upsell and PDFs; "#" links still scroll within the page. |
| A8, B4 | The watermarked presenter video is switched off until Dan supplies a new clip. |
| B3 | The popup shows the real page count ("6-page PDF"). |
| B5 | British words replaced (coffee maker, job posting, comforter, packages, advisor). |
| B6, B10 | Halbert subhead fixed; the emails use one voice ("we"). |
| B9 | All three PDFs are US Letter (6, 32 and 58 pages). |
| B11 | The heart glyph and its fallback font are gone from the free PDF. |
| Minors | Atkinson wording, Ogilvy chapter numbering, repeated lines, share title separator, workbook setup time, "green lights" in place of "free coffee". |

## Open MINOR findings (left as is, with reasons)
- **A14 / R2-5:** the wish bottle touches the end of a long headline at 1440px. Shared frame motion; worth a frame-wide pass later.
- **A15:** stray sparkles top left on phones. Decorative frame particles.
- **A17:** the DAWN card is listed as a separate item and is a dark block. It is a separate printable card in the PDF, by design.
- **A18 / R2-4:** "cup of tea" and "kind note" (main p.23) are generic everyday examples, not copied wording. Page 5's opening box, and the short pages 8 and 25 are chapter breaks.
- **A19:** the free gift and workbook titles don't lead with "Law of Attraction". Dan chose these titles; the product title does.
- **A20:** the frame border and fixed desktop buy bar rules in CLAUDE.md describe the older frame; the core frame replaced them.
- **A24:** British spellings in code comments only, never on screen.
- **A22:** email mm-b4 carries `"skipIf":"bought-upsell"`; the Kit automation must apply it when connected.
- **R2-1:** at 360px the buy bar text wraps to two lines, fully visible.
- **R2-3:** the standalone buy flow depends on the live site; check after each push.
