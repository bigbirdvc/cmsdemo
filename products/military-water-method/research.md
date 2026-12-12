# Water From Air: The Home Water Station — research notes (Dec 2026)

The product spec and the research brief are also in the Claude project ("Affiliate CMS"): `water-from-air-spec.md`, `water-from-air-research-brief.md` and `product-content-rules.md`.

## The market leader we're competing with
- **Water Freedom System** (ClickBank, about $39.69 "down from $149", 60-day refund). A PDF and video guide to a DIY condensation water generator: a fan pulls humid air over a cold coil, the drips go to a tank, then sediment, carbon and UV. It claims **up to 60 gallons a day**. Affiliate reviews put parts at about $270 and say it's built around a dehumidifier in a 55-gallon drum. Its own terms say the "Chris Burns" farmer story is a pen name.
  - https://www.consumerhealthdigest.com/health-products/water-freedom-system-review.html
  - https://www.newswire.com/news/water-freedom-system-review-2026-dont-buy-diy-atmospheric-water-generator-guide
  - https://permies.com/t/169815/Water-air (forum: "a standard electric dehumidifier hooked to a small pump and filter")
  - Uploaded: `WATERfreedomsalespage.pdf` (third-party page). Its own table: 30–60 gal/day humid, 10–30 moderate, 5–15 dry; parts $150–$310.
- **Weak spots we turn into strengths:** the 60-gallon number (physically out of reach for one home build), "military-grade" vagueness, drinking straight from condensate, no word on power in a blackout, and a made-up founder. Our angle: honest numbers, a family needs about 4 gallons a day, not 60, and a three-layer plan (store, catch, make).

## The physics and the honest numbers
- An atmospheric water generator (AWG) is a dehumidifier aimed at drinking water: cool air below its dew point and collect the drips (Wikipedia; fypower.org explainer).
- Turning vapor into liquid releases about 0.63 kWh of heat per liter (latent heat; standard physics). That's the energy floor.
- Peer-reviewed AWGs: about 0.35 to over 1.1 kWh per liter depending on climate and design (greenprophet.com summary of the literature). Energy per liter rises sharply as humidity falls (fypower.org).
- NATO military AWG: improved to about 0.18 kWh/L nominal, from 0.36 (STO-MP-SAS-165-05).
- DARPA's Atmospheric Water Extraction (AWE) program funded small, low-power systems to make drinking water from air for troops (https://www.darpa.mil/research/programs/atmospheric-water-extraction). GE's AIR2WATER was part of it.
- Commercial: Tsunami 500 is about $30,000 for up to 204 gal/day (Hackaday 2021). Element Four's 300 W WaterMill made up to 12 L/day (IEEE Spectrum). Countertop home AWGs are rated about 10 L (2.6 gal) a day at 86°F and 80% humidity (2026 roundups; around $769 and up).
- DIY failure example: Calvin College senior design (2012): 72 mL per kWh vs 1,031 mL/kWh for a commercial unit; the students called it impractical.
- Thermoelectric (Peltier) builds: 0.32 L/kWh vs 1.25 L/kWh for a vapor-compression prototype in the same thesis (core.ac.uk/download/219382195.pdf). We tell readers to skip Peltier kits.
- Dehumidifier ratings: since June 2019 DOE tests portable units at **65°F and 60% RH** (was 80°F). An old 70-pint unit is now a 50-pint unit; old 50 → new 30 (Energy Star; TCL support). Efficiency metric: Integrated Energy Factor (IEF, liters per kWh). Current ENERGY STAR: ≥2.01 L/kWh for 25–50 pints, ≥3.30 for over 50 (energystar.gov key criteria).
- Real 50-pint units: about 5 A, IEF 1.8 (GE APHR50LB); 515 W, 8.5 A, IEF 1.9 (Frigidaire FFAP5034W1); auto restart after power loss on most. Prices about $222–$398 (GE, Lowe's, Best Buy, Staples, Dec 2026).
- Operating range: most units work from 41°F; coils can frost below about 60°F; some trip a protective cutout above about 90°F (GE, Haier, LG UD501KOJ5 manual). Ideal 60–85°F and 60–80% RH (Sylvane).
- Real-world dehumidifier output: most remove 2–5 gal/day; large ones up to about 13 gal at 85% RH and 86°F (permies quoting a dehumidifier site). A commercial 55-pint (AHAM) unit can remove up to 120 pints in near-saturated air (Lowe's listing).
- Our own estimates (labeled as estimates in the book): one 50-pint (2019 rating) unit fed fresh humid air ≈ 6–12 gal/day in hot, sticky air; 2–6 in mild; under 2 when cool or dry. Power about 0.5 kW, so about 12 kWh a day.
- Electricity: EIA forecasts the US residential average at 18.2¢/kWh in 2026 (STEO). A typical household uses about 900 kWh a month (EIA, via Fox Business).
- Our arithmetic: 60 gal = 227 L. At 0.25–0.5 kWh/L that's 57–114 kWh a day, two to four average homes' worth. A 725 W build running 24 hours (17.4 kWh) makes about 9–25 gal even at very good efficiency.
- The air in a 12×12×8 ft room at 85°F and 70% RH holds about 0.67 L (1.4 pints) of water (our psychrometric calculation), so a machine must keep fresh humid air flowing in.

## Water safety (what makes condensate drinkable)
- Condensate can carry mold, mildew, algae and metal residues from coils and pans; don't drink from the bucket (Stanford Magazine citing EPA; Deye; Live Science). Freshly condensed water is close to distilled, but bacteria grow if it sits (McGill OSS, Joe Schwarcz). Lab tests of some units found low metal levels (Quest Climate), so testing your own unit matters.
- CDC emergency disinfection: boil 1 minute (3 minutes above 6,500 ft); or 8 drops of 5–9% unscented bleach per gallon (16 for cloudy water), wait 30 minutes (https://www.cdc.gov/water-emergency/about/). EPA: 8 drops of 6% or 6 drops of 8.25% per gallon (https://www.epa.gov/ground-water-and-drinking-water/emergency-disinfection-drinking-water).
- Container sanitizing (CDC): wash, then 1 teaspoon unscented bleach in 1 quart of water, shake, wait 30 seconds, pour out, air-dry. Store 50–70°F, out of sun, labeled and dated; replace self-filled water every 6 months.
- Filters (CDC backcountry guide): ≤1 micron absolute (NSF 53/58 "cyst") removes parasites; ≤0.3 micron removes bacteria; filters don't remove viruses unless combined with disinfection. Reverse osmosis removes all three. NSF/ANSI 42 = taste/chlorine, 53 = health contaminants (lead, cysts), P231 = purifiers for bacteria, viruses and cysts, 55 Class A = UV at 40 mJ/cm² (NSF, UL, ANSI).
- Testing: state-certified labs; coliform tests about $20–$55 (EPA lab certification page; Washington DOH 2026; Clemson).
- SODIS: clear bottle in strong sun 6–8 hours, or 2 days if cloudy; doesn't remove chemicals (CDC household water treatment).

## Storage, hidden water, rain, power
- Store at least 1 gallon per person per day for 3 days; 2 weeks if possible; more for hot climates, pregnancy, illness and pets (CDC; Ready.gov). A normally active person needs about ¾ gallon of fluid a day (Ready.gov). Very hot weather can double needs (Alaska DEC). Water weighs about 8.3 lb a gallon (Oregon OEM).
- Hidden water: the water heater tank (power or gas off first), melted ice made before the emergency, the toilet tank (not the bowl, and not if treated with cleaner), liquid in canned fruit and vegetables (CDC; FEMA; Utah DEQ; King County).
- Rain: 1 inch on 1 sq ft = 0.623 gallons; 1,000 sq ft ≈ 600 gallons per inch (Valley Water; calculator.academy). First-flush diverter about 10 gallons per 1,000 sq ft (CSE magazine) or 1 gallon per 100 sq ft. Legal in all 50 states; Colorado limits homes to two barrels, 110 gallons, outdoor use (Colorado DWR; CSU Extension). CDC: rainwater isn't necessarily safe to drink without treatment; screen it and test it. Mosquito screen: 1/16-inch mesh on every opening (San Diego County; CDC).
- Generators: outdoors only, at least 20 feet from doors, windows and vents; never in a garage (CDC; CPSC).
- Refrigerant circuits: opening one requires EPA Section 608 certification, so the build never opens the machine (EPA).

## Real events for the story's afterword
- Texas, February 2021: water disruptions affected 14.6 million people across 1,180+ public systems (TCEQ via Texas Tribune); a week later 8.7 million were still under boil notices (NPR).
- Asheville, NC, after Helene (Sept 2024): drinking water came back almost two months later (NPR, Nov 21, 2024).

## Uploaded PDFs (ideas only, no wording)
- *The Lost Ways* (Claude Davis, 2017), chapter "How Sailors… Preserved Water": casks, canvas rain catch from the rigging, collecting dew on deck, charcoal and sand filters. Several of its water claims are unsafe or wrong (rum or silver coins to purify, gunpowder, a bleach dose that is far too strong, a backwards pH note), so we used the history only and took every number from CDC/EPA.
- *The Lost Book of Herbal Remedies*: moringa seed as a traditional clarifier and potassium permanganate. Not used: CDC methods are safer and simpler.
- *The Lost Book of Superfoods*: food only (zeer pot cooler aside). Not used.

## Compliance choices
No guaranteed gallons (ranges, "up to", "results vary", measure your own). No health claims beyond following CDC/EPA guidance. Electrical and water safety warnings throughout; the build never opens the refrigerant circuit. Story families are fictional and labeled; real events are cited with sources. No fake scarcity, no fake reviews. All text is original.

## Grid-Down Water ($27 upsell, added 2026-12-13)
Replaces the 30-day workbook (Dan: the workbook read like personal development, not water survival). Facts used:
- EPA, Emergency Disinfection of Drinking Water (epa.gov/ground-water-and-drinking-water/emergency-disinfection-drinking-water): bleach table (6% / 8.25%); granular calcium hypochlorite: one heaping teaspoon (about 1/4 oz) in 2 gallons of water makes a stock solution of about 500 mg/L; add 1 part stock to 100 parts water (about 1 pint per 12.5 gallons); ventilated area, eye protection.
- CDC, How to Find Clean Water in an Emergency: water heater tank, ice, toilet tank (not bowl, no chemical cleaners), canned liquids; outside sources need treatment. Ready.gov / FEMA (archived "Managing Water"): drain pipes from the lowest faucet after letting air in at the highest; water heater: power/gas off first, close the intake, open a hot tap; refill before turning on. Shut the main valve if contamination is reported.
- Honda EU2200i specifications (powerequipment.honda.com): 1,800 W rated, 0.95 gal tank, 3.2 h at rated load, 8.1 h at 1/4 load. Used as a published example only.
- Compressor starting surge: power-station makers (Jackery, ECOflow) and solar forums: compressors draw 2.5-3x running watts (sometimes more) at start; pure sine wave recommended. We state "at least 1,500 W surge for a 500 W machine; check the label".
- Peak sun hours: most of the continental US 4.2-5.5 (Palmetto, from NREL PVWatts); daily kWh = kW x PSH x derate 0.75-0.85 (Unbound Solar / NREL method).
- Generator backfeed: CDC worker-safety page and utility guides (Wisconsin DATCP, CMP): never connect to home wiring without a transfer switch/interlock by a licensed electrician. Well pumps: 1,400-2,100 starting watts (Snohomish PUD generator guide); many are 240 V.
- IBC totes: 275 gal; translucent bottles grow algae, use UV covers or black UV-stabilized totes (NTO Tank listing); water alone ~2,290 lb (275 x 8.34). Food-grade only.
- Asheville after Helene: nearly two months without drinkable tap water (already in Part 1 sources).
