"""Builds every product PDF from the content below, in each product's palette.
Run: python3 scripts/make_pdfs.py   (writes into products/<slug>/)"""
import json, pathlib
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.platypus import Paragraph, Frame
from reportlab.lib.styles import ParagraphStyle

ROOT = pathlib.Path(__file__).resolve().parents[1]
W, H = A4

CONTENT = {
 "manifestation-mindset": {
  "free": [("The 3-Minute Gratitude Reset", "A free morning practice from Manifestation Mindset", [
     ("Why gratitude first", "Noticing what is already going well trains your attention to spot opportunities and progress. It is the quickest way to start the day focused on what you want more of, instead of what is missing."),
     ("Minute 1 — Three good things", "Write down three things that went well in the last 24 hours, however small. Add one line on why each happened."),
     ("Minute 2 — Feel one of them", "Pick one and replay it in your mind for thirty seconds. Notice where you feel it in your body."),
     ("Minute 3 — Carry it forward", "Finish the sentence: 'Today I'm looking for more…' and keep that phrase with you."),
     ("Tip", "Do it at the same time each day, attached to something you already do, like boiling the kettle. That is habit stacking, and it is what makes the practice stick.")])],
  "main": [("Manifestation Mindset", "The One-Page Daily Ritual — about five minutes, every morning", [
     ("1. Clarify — write your intention (1 min)", "Write one specific goal in the present tense, as if it is already happening: 'I am…', 'I have…'. Specific goals give your attention a target, and the present tense helps you act as the person who has it."),
     ("2. See it — the open-eyes visualization (1 min)", "Picture the moment the goal is real: where you are, who is there, what you hear. Then picture yourself doing the next step that leads there. Seeing the steps, not just the outcome, is what keeps you moving."),
     ("3. Feel it — three good things (1 min)", "List three things you are grateful for today. Gratitude builds an abundance mindset, the sense that there is enough to go round, and it keeps you open to opportunities."),
     ("4. Act — one aligned action (2 min)", "Choose one small action that moves you toward the goal today and write when you will do it: 'At 12:30 I will…'. Manifestation works best when belief is paired with effort."),
     ("Evening check (optional)", "Before bed, note one sign of progress. Tracking evidence strengthens your belief that you can reach the goal — and that belief keeps you going."),
     ("Remember", "Your mindset shapes your thoughts, and your thoughts shape what you do. Results vary and depend on the actions you take.")])],
  "upsell": [
    ("The 30-Day Scripting Journal", "Page 1 — Days 1 to 15", [
     ("How to script", "Each morning, write a short paragraph about the day as if your goal is already true. Use the present tense, include feelings and details, and finish with one action for today."),
     ("Week 1 — Clarity", "Day 1: Describe your ideal ordinary day.  Day 2: What do you see when you wake up?  Day 3: Who do you talk to first?  Day 4: What are you proud of this week?  Day 5: What has become easy?  Day 6: What do you no longer worry about?  Day 7: Weekly evidence log."),
     ("Week 2 — Belief", "Day 8: Write as the version of you who already has it.  Day 9: What does that person do before 9am?  Day 10: What would they say no to?  Day 11: Describe a compliment you receive.  Day 12: What did you learn this year?  Day 13: Who did you help today?  Day 14: Weekly evidence log."),
     ("Day 15 — Halfway letter", "Write a short thank-you letter from your future self to today's you, naming three things you did that made the difference.")]),
    ("The 30-Day Scripting Journal", "Page 2 — Days 16 to 30", [
     ("Week 3 — Action", "Day 16: Script the hardest step as already done.  Day 17: What did you ask for?  Day 18: What did you finish?  Day 19: Describe a door that opened.  Day 20: What habit runs on autopilot?  Day 21: Weekly evidence log."),
     ("Week 4 — Receiving", "Day 22: What are you celebrating?  Day 23: Describe your space now.  Day 24: What feels normal that once felt impossible?  Day 25: Who do you share it with?  Day 26: What's next?  Day 27: Gratitude letter to someone who helped.  Day 28: Weekly evidence log."),
     ("Days 29–30 — Review", "Read your 28 scripts. Circle the lines that felt most true. Rewrite them into one paragraph — your new intention for next month."),
     ("Weekly evidence log", "Each week, list: 3 signs of progress · 1 thing that surprised you · 1 action you're most proud of · what to keep doing next week.")])]
 },
"shaolin-kung-fu-30-days": {
  "free": [("The 5-Minute Horse Stance Starter", "A free page from Shaolin Kung Fu In 30 Days", [
     ("Why the horse stance first", "Ma Bu, the horse stance, is where many Shaolin students begin. Punches, kicks and forms all come out of stances, and the horse stance builds the leg strength and stability they need. Some traditional schools asked students to hold it for around five minutes before learning forms."),
     ("How to stand", "Feet about two shoulder-widths apart, toes pointing forward. Bend your knees as if sitting on a horse, knees pushed out over your toes. Back straight, chin level, shoulders relaxed. Fists at your hips, palms up."),
     ("Check this", "Knees out, not caving in. Back upright, not leaning forward. Weight even on both feet. Beginners: stay higher with good form rather than low with bad form."),
     ("Your 5-minute session", "1 minute: march on the spot and roll shoulders, hips and ankles.  2 minutes: hold the stance for 20 seconds, rest 20 seconds, three times.  1 minute: time one longer hold and write it down.  1 minute: stand tall, breathe slowly, shake out your legs."),
     ("Safety", "Not medical advice. Stop if you feel pain, especially in the knees. Check with a doctor before starting a new exercise routine.")])],
  "main": [("Shaolin Kung Fu In 30 Days", "The One-Page Plan — about 15–20 minutes a day", [
     ("Every session", "Warm up for 3 minutes (marching, joint circles). Do the week's practice. Finish with 3 minutes of Baduanjin-style 'holding up the sky': lift your hands overhead on the in-breath, lower them on the out-breath, slowly, ten times."),
     ("Week 1 — The five stances (days 1–7)", "Horse (Ma Bu): wide, knees out. Bow (Gong Bu): front knee bent over the ankle, back leg straight. Empty (Xu Bu): weight on the back leg, front toes lightly touching. Drop (Pu Bu): one leg bent, the other straight along the floor; go only as low as is comfortable. Rest (Xie Bu): legs crossed, sitting down onto the back leg. Hold each for 3 x 20 seconds."),
     ("Week 2 — Punch and kick (days 8–14)", "Straight punch from horse stance: fist from hip, turning palm-down as the arm extends; alternate 20 per side. Front kick: lift the knee, extend the foot, bring it back under control; 10 per leg, slow first. Keep the stances from Week 1 as your warm-up."),
     ("Week 3 — Link them (days 15–21)", "Practise the Five Stances sequence (Wu Bu Quan): move from bow to kick to horse to drop to rest to empty, with a punch where it feels natural. Go slowly; smooth beats fast. Repeat 3–5 times."),
     ("Week 4 — Build and flow (days 22–30)", "Add 10 seconds a day to one timed horse stance. Run the sequence 5 times, then one run at your own pace focusing on breathing. On Day 30, compare your horse stance time with Day 1."),
     ("Important", "A beginner foundation, not mastery or self-defence training. Not medical advice: warm up, stop on pain, and check with a doctor before starting. Results vary.")])],
  "upsell": [
    ("The 30-Day Training Cards", "Page 1 — Days 1 to 15", [
     ("How to use the cards", "Each day: 3-minute warm-up, the card for that day, then the cool-down from page 2. Tick the day when done. Missed one? Do that day's card tomorrow; don't double up."),
     ("Days 1–7 — Stances", "Day 1: time your horse stance (baseline).  Day 2: horse + bow, 3 x 20s each.  Day 3: add empty stance.  Day 4: add drop stance (high).  Day 5: add rest stance.  Day 6: all five, 2 x 20s each.  Day 7: all five, 3 x 20s + weekly self-check."),
     ("Days 8–14 — Strikes", "Day 8: straight punch from horse, 2 x 10 per side.  Day 9: front kick, knee-lift only, 10 per leg.  Day 10: full front kick, slow, 10 per leg.  Day 11: punch from bow stance, 20 per side.  Day 12: kick then step into bow + punch, x10.  Day 13: punches 3 x 20, kicks 2 x 10.  Day 14: free practice + weekly self-check."),
     ("Day 15 — Halfway", "Re-time your horse stance. Write both numbers down. Then walk through the Five Stances sequence slowly, twice, just to learn the order.")]),
    ("The 30-Day Training Cards", "Page 2 — Days 16 to 30, cool-down and self-check", [
     ("Days 16–22 — The sequence", "Days 16–18: sequence slowly, 3 runs, one stance at a time.  Days 19–20: 4 runs, add the punches.  Day 21: 5 runs + weekly self-check.  Day 22: 5 runs + horse stance +10s."),
     ("Days 23–30 — Build and flow", "Days 23–26: 5 runs, horse stance +10s each day.  Days 27–28: 3 slow runs focusing on breathing, 2 at your own pace.  Day 29: rest day, cool-down only.  Day 30: time your horse stance and compare with Day 1, then run the sequence once for yourself."),
     ("Cool-down — four Baduanjin-style movements (5 min)", "1. Holding up the sky: hands rise overhead on the in-breath, lower on the out-breath, x6.  2. Drawing the bow: step into a high horse stance and draw an imaginary bow each side, x3.  3. Separating heaven and earth: one palm up, one down, switch, x6.  4. Bouncing on the heels: rise onto the toes and drop gently, x7."),
     ("Weekly self-check", "Horse stance time: ___ s.  Most stable stance: ___.  Wobbliest stance: ___.  One thing to fix next week: ___.  Not medical advice; stop on pain and check with a doctor before starting. Results vary.")])]
 },
 "weight-loss-mindset": {
  "free": [("The Setback Script", "A free page from Weight Loss Mindset", [
     ("Why setbacks matter most", "Plans rarely fail on day one. They fail the day after a slip, when 'I've blown it' turns one meal into a lost week. Research on self-compassion suggests that treating yourself kindly after a lapse helps people get back on track faster."),
     ("Say this (out loud or written)", "1. 'That was a hard moment, and hard moments are part of this.'  2. 'Everyone working on their health has days like this — I'm not alone.'  3. 'What would I say to a friend right now? I'll say that to myself.'"),
     ("Then do this", "Choose your very next healthy choice — the next meal, glass of water or walk. Not Monday. The next one."),
     ("Note", "This is a mindset tool, not medical advice. Talk to a doctor before making changes to your diet or exercise.")])],
  "main": [("Weight Loss Mindset", "The One-Page Reset — mindset and habits, not a diet", [
     ("1. Swap 'never' for 'not yet'", "A fixed mindset says 'I always fail at this'. A growth mindset says 'I haven't got there yet'. Setbacks are temporary and part of learning. When you catch the fixed voice, finish its sentence with 'yet'."),
     ("2. Be kind after a slip", "Self-compassion isn't letting yourself off the hook — it's what gets you back on track sooner. Use the three-line script: name the moment, remember everyone struggles, talk to yourself like a friend."),
     ("3. Plan your hardest moments (if-then)", "Write 2–3 plans in the form 'If ___ happens, then I will ___'. Example: 'If I'm hungry at 4pm, then I'll have the snack I packed.' Deciding in advance takes the decision away from a tired brain."),
     ("4. The two-minute daily check-in", "Each evening, answer: What went well? What was hard? What's my one focus tomorrow? Self-monitoring and simple goals help habits stick."),
     ("5. Change your environment, not just your willpower", "Our food environment makes overeating easy, so make the healthy choice the easy one: water within reach, fruit on the counter, treats out of sight."),
     ("Important", "This is a mindset and habits guide, not medical advice or a diet plan. Weight is also affected by things outside your control, like genetics and metabolism. Talk to a doctor before changing how you eat or exercise. Results vary.")])],
  "upsell": [
    ("The 2-Page Habit Planner", "Page 1 — Plan your week", [
     ("Pick 3 small habits", "Choose habits you can do even on a bad day, e.g. 'drink a glass of water with every meal', '10-minute walk after lunch', 'vegetables at dinner'. Small and repeatable beats big and occasional."),
     ("Write your if-then plans", "Habit 1: If ___, then I will ___.   Habit 2: If ___, then I will ___.   Habit 3: If ___, then I will ___.  Put each plan where the moment happens — on the fridge, your desk, your phone lock screen."),
     ("Spot your tricky moments", "List the 3 times or places that usually derail you (late afternoon, the commute, weekend evenings) and write one plan for each."),
     ("Your 'why'", "One sentence about how you want to feel — not a number on the scale. Read it every morning.")]),
    ("The 2-Page Habit Planner", "Page 2 — Track and check in", [
     ("Weekly tracker", "Draw 7 boxes for each habit, Monday to Sunday. Tick a box when you do it. Miss one? Leave it blank and use the Setback Script — never miss twice."),
     ("Sunday check-in (10 minutes)", "1. How many ticks did I get? (Count, don't judge.)  2. What helped?  3. What got in the way?  4. Keep, change, or swap each habit?  5. One kind thing to say to myself about this week."),
     ("Level up slowly", "When a habit gets 6 or 7 ticks for two weeks in a row, it's yours. Keep it and add one new small habit."),
     ("Reminder", "Mindset and habits only — not medical advice. Check with a doctor before major changes to diet or activity. Results vary.")])]
 }
}

def page(c, pal, title, sub, sections, footer, small=False):
    c.setFillColor(HexColor("#fffaf3")); c.rect(0, 0, W, H, fill=1, stroke=0)
    c.setStrokeColor(HexColor(pal["accent"])); c.setLineWidth(3); c.roundRect(18, 18, W-36, H-36, 18)
    c.setLineWidth(1); c.roundRect(26, 26, W-52, H-52, 14)
    c.setFillColor(HexColor(pal["bg"])); c.roundRect(40, H-150, W-80, 108, 12, fill=1, stroke=0)
    c.setFillColor(HexColor(pal["accent2"])); c.setFont("Times-Bold", 26); c.drawCentredString(W/2, H-95, title)
    c.setFillColor(HexColor(pal["ink"])); c.setFont("Helvetica", 11); c.drawCentredString(W/2, H-120, sub)
    hs = ParagraphStyle("h", fontName="Helvetica-Bold", fontSize=12.5 if not small else 12, leading=15, textColor=HexColor(pal["accent"]), spaceBefore=9, spaceAfter=3)
    bs = ParagraphStyle("b", fontName="Helvetica", fontSize=10.5 if not small else 10, leading=14.5, textColor=HexColor("#2a2a2a"))
    story = []
    for h, b in sections: story += [Paragraph(h, hs), Paragraph(b, bs)]
    f = Frame(58, 60, W-116, H-225, showBoundary=0); f.addFromList(story, c)
    if story: print("  WARNING: content overflowed:", title)
    c.setFillColor(HexColor("#777")); c.setFont("Helvetica", 8); c.drawCentredString(W/2, 38, footer)
    c.showPage()

def build():
    products = json.loads((ROOT/"data/products.json").read_text())
    for p in products:
        out = ROOT/"products"/p["slug"]; out.mkdir(parents=True, exist_ok=True)
        if p["slug"] not in CONTENT: print("  skip (no PDFs yet):", p["slug"]); continue
        for kind, pages in CONTENT[p["slug"]].items():
            meta = p["pdfs"][kind]; path = out/meta["file"]
            c = canvas.Canvas(str(path), pagesize=A4); c.setTitle(meta["title"]); c.setAuthor(p["name"])
            for i, (t, s, secs) in enumerate(pages):
                page(c, p["theme"]["palette"], t, s, secs, f"{p['name']} · page {i+1} of {len(pages)}", small=len(pages) > 1)
            c.save(); print("wrote", path.relative_to(ROOT), f"({len(pages)}p)")

if __name__ == "__main__": build()
