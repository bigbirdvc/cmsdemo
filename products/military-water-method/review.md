# Independent review: Military Water Method (formerly Water From Air)

**Status: round 3 found 0 BLOCKER, 1 MAJOR (A20 from Reviewer A, R3-1 from Reviewer B). Both were fixed after round 3, and the fixes were checked by the builder.** Date: 2026-12-13.

Rounds 1–2 reviewed the first version (Water From Air). Both reviewers passed it in round 2. Dan then gave a new brief (rename, no build cost, delayed reveal, a new clean tech frame, a new $27 upsell, Halbert + Sugarman copy). Round 3 re-reviewed the reworked product. The skill allows three rounds, so there is no round 4. The round-3 fixes are listed below for Dan to see.

- **Reviewer A** (same model): R1 FAIL (2 BLOCKER, 4 MAJOR), R2 PASS, R3 FAIL (1 MAJOR, 5 MINOR).
- **Reviewer B** (Sonnet): R1 FAIL (2 MAJOR), R2 PASS, R3 FAIL (1 MAJOR, 8 MINOR).

Full reports: [review-a.md](review-a.md), [review-b.md](review-b.md).

## Round 3: fixed after the round
| Finding | Fix |
|---|---|
| A20 (MAJOR) | "Make any water safe with no power" no longer appears on the upsell page, in Grid-Down Water (p2, part 4 opener) or in email wa-b4. It now reads: most water can be made safe without power, plus knowing which water to walk away from. Five of the six methods need no power; one needs a small battery. |
| R3-1 (MAJOR) | Grid-Down Water page count is now 32 in products.json, catalog.js and the thank-you page. |
| A21 | The military wording now says "the water machines armies have funded and tested". The disclaimer and the FAQ ("Is this a military product? No") are kept. |
| A22 | Email slips fixed: the capital letter, and the wa-b1 subject. |
| A23 | The unsupported "halve your output" became "quietly cuts your output". |
| A24 | Solar table, 1,200 W row: now about 6–8 hours and about 1½–4 gallons. |
| R3-2, R3-3, R3-5, R3-6 | Video path fixed, upsell bullet wording fixed, stray price heading replaced, object switch hidden on phones. |

## Open, for Dan
- **A25: the FAQ is on.** CLAUDE.md says new products ship with it off. It was switched on deliberately, borrowing the FAQ-before-the-close from the competitor letters. Dan decides.
- **R3-4: no build cost before purchase** (Dan asked for it removed). The FAQ and both "not for you" lists still say plainly that buyers need a dehumidifier and hardware-store parts.
- **A21 note: the name "Military Water Method".** It may draw ClickBank/FTC questions about an implied military connection. The disclaimer and FAQ mitigate this.
- **R3-7:** a few Grid-Down pages are partly empty where a chapter ends.
- **B9 / R2-4:** no PDF bookmarks (same as every product).
- **P2 (frame):** no fixed desktop buy bar, against rule 3.
- **R3-8:** config.json still lists ogilvy as the default variant for products without their own setting.
- **Competitor letters:** this session's network blocks both sites, so wording was compared against summaries only. No shared hooks or wording were found.
