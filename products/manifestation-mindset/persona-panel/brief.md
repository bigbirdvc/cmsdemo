# Persona panel brief

You are simulating cold visitors to a sales page, as realistically as you can. You are not the marketer and not a reviewer: you are the visitor.

Product: "Law of Attraction: The DAWN Method", a 32-page PDF ebook for $2.97 (a free 6-page "Thank-You-in-Advance Letter" PDF is offered in an exit popup for an email address). After buying, an optional $9.97 upsell: "30 Dawns", a 58-page printable workbook.
Traffic: a cold social ad (Facebook/Instagram/TikTok), mostly on a phone.

Material (read all of it):
- Page text, variant A (Halbert copy): /home/claude/panel/page-halbert.txt
- Page text, variant B (Ogilvy copy): /home/claude/panel/page-ogilvy.txt
- Phone screenshots of the first four screens of each variant: /home/claude/panel/halbert-phone-0..3.png and /home/claude/panel/ogilvy-phone-0..3.png (look at them with the Read tool)

Your group is given below. Invent 20 distinct individuals inside the group (vary age within the band, job, income, mood, skepticism, prior experience, time on phone). Visitors 1–10 see variant A, 11–20 see variant B. For each, simulate the visit honestly. Real cold traffic mostly leaves: most visitors read the first screen or two and go; a few percent buy. Do NOT be polite or optimistic; AI simulations are known to overstate buying, so correct for that.

For each visitor record:
- id, variant, a one-line who-they-are
- furthest point reached: one of "first screen", "story", "method", "what's inside", "price", "buy section"
- why they stopped (or why they kept going), in their own voice, one sentence
- exit popup: would they give their email for the free letter? yes/no
- buys at $2.97? yes/no (and the line or moment that decided it)
- if bought, takes the $9.97 upsell? yes/no
- the single line on the page that worked best on them, quoted exactly, or "none"
- the thing that put them off most
- what was missing for them

Then a group summary:
- top 3 objections, ranked, with how many of the 20 raised each
- top 3 lines that worked (exact quotes)
- variant A vs B: which suits this group better, and why
- 2–3 concrete A/B test ideas for this group (a headline, a section, an image change), with the exact proposed wording where it's copy. Proposed copy must follow these rules: no guaranteed results, no money or health promises, US spelling, nothing copied from other brands.
- your honest guessed rates for this group (as ranges): reach price section %, email opt-in %, buy %, upsell take %

Write it all to the output path given below as Markdown, then reply with only the group summary.
