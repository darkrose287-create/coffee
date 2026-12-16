# Roastery: a cosy coffee roasting game

Jess's coffee roastery sim, designed with Nox and built with Claude. Think Brewmaster, but coffee: click the machine, slide the sliders, get cosy feedback. No 3D, no combat.

## Working with Jess
- She has **zero coding experience**. Explain in plain language, say what you changed in terms of behaviour ("the drum now lags the slider more"), and never assume she'll read code.
- She likes things playful, warm and a bit chaotic. The game's voice is cosy and cheeky ("It was not invited.").
- She tests by trying to break things on purpose. That is useful: when she finds a hole, fix the engine, don't patch the symptom.
- Before big changes, say what you plan in a few lines. Keep a short list of what's next.
- Save a copy before big refactors (git is fine: `git init` and commit often).

## What is here
- `roastery/index.html` is the whole game: three tabs, **Roaster**, **Merchant** (buy beans and kit) and **Board** (rosettes, magnets, letters, notes on cork/fridge/chalk). `roastery/engine.js` is the flavour engine (pure logic, no UI). Open `index.html` in a browser, no build step. `#board` / `#shop` in the URL open those tabs.
- `roastery/data/` holds the **game data, separate from the logic**, so Jess can edit it without touching code. `data/beans.js` is the bean list (with price and starter flag), `data/buyers.js` the buyers and their briefs, `data/upgrades.js` the kit upgrades. Each data file is a JSON list behind one wrapper line (`ROASTERY_DATA.beans = [ ... ];`). Jess chose that over a bare `.json` so the game still opens by double-click (browsers block reading `.json` files from `file://`). Keep the inside strict JSON. The engine checks every entry (`checkBeans()` / `BEAN_SPEC` in `engine.js`). A broken bean is skipped and reported on a note at the top of the roaster; it is never guessed at. Shelf batches of a missing bean are kept but hidden, never deleted. `node tools/check-data.js` gives plain-English problems with line numbers. **Future data (customers/buyers, blends, events) follows the same pattern**: `data/<thing>.js` + a spec + a check + a line in `check-data.js`.
- `board/index.html` is only a signpost that redirects to the Board tab (the board used to be its own page).
- Storage (localStorage): `roastery-log-v1` (recent roast history, used for Dialed In), `roastery-shelf-v1` (today's day number, the batches resting on the shelf, each with a snapshot of its roast state, and `roasted` = roasts used today), `roastery-owned-v1` (beans and upgrades you own), `roastery-trade-v1` (wallet, open orders, reputation and delight counts per buyer, yesterday's news, `good` = good deliveries per tier, `met` = buyers who have started ordering, `loved` = the blend each buyer remembers; an order with `rb` is a repeat order), `roastery-name-v1` (your roastery's name, kept across New game), `roastery-recipes-v1` (the recipe book, kept across New game), `roastery-rosettes-v1` (won rosettes, beans roasted, not-yet-seen wins), `roastery-board-v1` (board layout).
- `tools/` has Node scripts that run the engine headless to check balance: `node tools/test-strategies.js [classic|starter|full]`, `node tools/search-best.js`, `node tools/test-resting.js` (cup score by days on the shelf), `node tools/test-buyers.js [classic|starter|full]` (can every buyer brief be met by a real roast?), `node tools/test-blends.js [classic|starter|full]` (do blends earn their place? what does robusta do?) and `node tools/check-data.js` (checks the data files).
- Both pages were first published as claude.ai artifacts (roaster and board), so they must stay **self-contained HTML**: no frameworks, no build, no external images. Google Fonts (Fraunces, Nunito) are the only outside dependency.

## The flavour engine (the heart of the game)
Beans carry **hidden precursors**; heat and time spend them; **flavour tags are read off what is left at drop**. Nothing is hand-assigned per roast.
- Precursors (0 to 1): sugar, acid, ester (fruit volatiles), floral, amino, ferment. Plus fixed traits per bean: density, lipid, fruit split (berry/stone/tropical), Maillard split (nutty/choc/spice), first-crack temp, difficulty (1 to 3).
- Products: caramel (C), Maillard (M), bitter (B), smoke (S). Trouble meters: bake (rate of rise stalls) and scorch (drum too hot while beans are wet).
- Each reaction runs in a temperature window (smoothstep in and out). See `step()` in `engine.js`.
- Bean temp is Newtonian toward drum air; drum air lags the heat slider and has a gas-pressure wobble. That lag and wobble are the "hold a temperature" tension, and they scale with bean difficulty.
- `profile()` turns the end state into tags, flaws, four bars (acidity, sweetness, body, bitterness), a cup score, and **coffee crimes**.
- Scoring is deliberately mean: base 60, bonuses for strong tags, flavour families, balance relative to the bean's character, clean development, sensible development ratio; penalties for flaws, smoke, bitterness, and crimes. Easy beans top out near 80, fussy beans can reach mid 80s or better. Floor is 5.
- Coffee crimes: any flaw past 50% of its bar is a misdemeanour (-4), past 75% a felony (-9), plus extra crimes for never cracking, barely heating, charcoal (238 C+) and fuel (246 C+).
- Raw beans have no aromatics: positive tags are damped until the roast approaches first crack heat.
- The tasting note is crime-led when there are crimes (a felony roast "tastes of" its crimes; pleasant tags become "a hallucination"). Otherwise it's tag-led. Sensible-to-wanky slider changes the register.
- Roast card hints are cause-based and never use timestamps (a human can't know "at 7:40"): they explain *why* in plain terms. Hover or tap any tag, stamp, bar or crime for a "where did this come from" note.

## Resting: degassing and staleness (v0.3)
Pure engine logic in `rest()`, `restWindow()`, `restState()`; `profile(s, age)` tastes a roast after `age` days (leave age out for "at its best", which is what the drop card shows).
- CO2 leaves exponentially (faster for darker roasts). While it's still high it mutes every pleasant tag and adds a **gassy** flaw (sharp, fizzy, hollow).
- Once the gas stops shielding the beans, oxidation builds day by day (faster for darker roasts). Past a threshold it fades tags, fragile ones first (florals, then fruit, citrus, honey, then caramel/chocolate), dulls sweetness, and adds a **stale** flaw that runs all the way to the "Cardboard, lightly brewed" felony.
- The best-between window is read off that model, not hand-set: light roasts roughly day 5 to 12 of rest, dark roasts roughly day 3 to 6. Cardboard arrives around day 25 to 30 for light, sooner for dark.
- Game side: every drop goes onto the **Shelf** (max 12 bags; the oldest goes to the staff kitchen). **End the day** moves time on. **Cup it** re-tastes a batch at its current age, with crimes, hints and why-notes. Each bag has a freshness bar (purple degassing, green best, orange stale) with a marker for today. End the day and the shelf buttons are disabled mid-roast.

## Buyers and the order book (v0.4)
Data in `data/buyers.js` (checked by `checkBuyers()`); judging in `judge(buyer, brief, p)` in `engine.js`, pure logic.
- A buyer has pays, patience (days), crimes tolerated (0 none, 1 misdemeanours, 2 anything), freshness tolerance (gassy, stale on the 0 to 10 flaw scale), mood lines, and briefs.
- A brief has `want` (flavour tags or the groups fruity/sweet/roasty, with strength 0 to 10), `min`/`max` on the four cup bars, and `minScore`.
- Judging tastes the bag **at its current age** (`profile(s, age)`) and checks each part of the brief in plain words. A crime worse than they tolerate is an instant refusal. Points become delighted (90%+ of possible), happy (65%+), meh (25%+) or refused (tightened in v0.6 from 85/50/10). Pay ×1.4 / ×1 / ×0.5 / 0. Reputation +2 / +1 / 0 / -1, and -1 for a missed deadline.
- Game side: the Order book sits above the Shelf. Orders arrive as days end (always at least 2 open, up to 4; buyers who like you order more often), expire after their patience runs out ("gave up waiting" news with their quote). Sending a bag uses it up. Customer Favourite rosette: delight the same buyer three times. Orders of a buyer missing from the file are kept, hidden.
- `node tools/test-buyers.js` roasts 432 variations across all beans and checks every brief can be made at least happy. Run it after editing buyers or the engine.

## The Merchant, owned beans and the kit (v0.5)
- **Beans:** a new game deals 3 random beans from those with `"starter": true`, always including one diff-1 bean if there is one. Everything else is bought once at the Merchant for its `price` and is yours forever. The roaster's sample bags only show owned beans. Starter deals shape which briefs you can meet (e.g. florals need Costa Rica, Kenya, Ethiopia, Anaerobic or Gesha), which is the reason to buy.
- **Kit** (engine knobs, `KIT_KNOBS` in `engine.js`): `wobble` (gas wobble multiplier), `lag` (drum response time multiplier), `probe` (readout noise in C, display only: HUD and graph jitter, the beans don't care), `cooling` (tray cooling in C/s: after the drop the beans keep reacting via `chem()` in `coast()` until below 150 C; 0 = instant), `stale` (shelf oxidation multiplier, stored per bag as `bagStale` when it's bagged), `batches` (roasts per day, i.e. gas).
- `STARTER_KIT` = wobble 1.6, lag 1.5, probe 4, cooling 0.6, stale 1, batches 3. Upgrades in `data/upgrades.js` replace values: probe → 0 (£40), valve bags stale 0.65 (£50), regulator wobble 1.0 (£70), tray fan cooling 4 (£90), second gas bottle batches 4 (£110), burner lag 1.0 (£120). `kitFor(ownedIds)` builds your kit; `FULL_KIT` = all bought. `CLASSIC_KIT` (instant cooling, no noise) reproduces the pre-kit game and is the default for the balance tools.
- The starter kit is harder for a human (slow corrections, drift, a lying probe, ~20 s of hidden tray development) but not for a bot holding the slider still: steady 6.6 still lands 72 to 82 on every kit, and every buyer brief is still reachable on the starter kit. The card explains the slow tray ("kept roasting for about 22 seconds").
- **New game** (Merchant footer) clears owned, trade, shelf and log; rosettes and the board are kept.

## Tiers, gas and passing (v0.6, from Jess's playtest: "too easy, fancy orders expired before I had the beans")
- Every buyer has `tier` (1 to 5) and `unlockAfter` (good deliveries, happy or delighted, to buyers of the tier below). Tier 1 is open from the start. Now: tier 1 Bulk Barn Supermarkets + Fill-Up Forecourts (open), tier 2 The Crooked Spoon + Hive Coworking (after 4 good tier-1 deliveries), tier 3 Bloom & Fuss + The Monthly Bean Box (after 5 good tier-2 deliveries). Tier 2/3 minScores were raised.
- Only open buyers order. When a tier unlocks (on delivery or at day end), each newcomer sends a first order straight away and a "Word gets around" box says so. A "Next rung" line above the tickets says how many good deliveries are left.
- Gas: `KIT.batches` roasts a day (3 on the starter kit, 4 with the second bottle). Out of gas: the Go button says so and is disabled; End the day refills. Counted in `SHELF.roasted`.
- Pass: every ticket has a two-click Pass button. Removes the order, no reputation change.
- Balance check: `test-buyers.js starter` still finds every brief at least happy; tier 1 is easy, tier 3 is hard (tier 3 florals are happy at best in the sweep).

## Blends and robusta (v0.7)
- Engine: `blendProfile(parts)` with parts `[{s, w, age}]` tastes each part with `profile(s, age)`, mixes tags, flaws and bars by share, and scores the mix with `scoreCup()`, the same scoring `profile()` uses (it was split out of `profile()`; a snapshot of 675 roasts was identical before and after). So a blend can beat its parts (balance, more flavour families) or dilute what made a part special. About 10% of pairs beat both parts, by up to ~5 points.
- Crimes: flaws are diluted by share. Structural crimes (never cracked, cold, charcoal, fuel) come along if that part is 20%+ (`BLEND.hide`). Below that they are "Smuggled in" as a misdemeanour.
- Freshness: every part keeps its own roast day. `blendWindow()` = the days when all parts are at their best (can be empty: "never at their best on the same day").
- Game side: **Blend bench** button on the shelf header (disabled mid-roast). Pick 2 or 3 single-origin bags (no blends of blends), set shares with sliders (live preview: score today, at its best, vs each part alone, tags, bars, crimes, window), name it. The picked bags are used up and come back as the same number of blend bags. Shelf bag format for a blend: `{blend:true, name, roastDay (day blended), parts:[{beanId, roastDay, s, w, col, level}], col, level:'Blend', score, top}`. UI helpers: `bagOK`, `bagName`, `bagTaste(x, day)`, `bagWindow`, `bagBase`, `blendRecipe`, `hasRobusta`. Cupping a blend opens `showBlendCard()` (what each part brings, why-notes per tag). Blend names are user text: always `esc2()` them.
- Robusta: optional bean field `"robusta": true` (Uganda Robusta, £15, buy-only). In `profile()`: +2.5 bitter tag, +4 body, +3.5 bitterness, sweetness ×0.75 and a **rubbery** flaw (4.6, less when darker). Alone it scores ~61 to 65 at steady heat, below the 70 to 82 reference, on purpose: it's a blending bean. Fill-Up Forecourts has a "night-shift special" brief (body 6+, bitterness 3+) it helps with.
- Robusta Defender rosette: delight a buyer with a blend that has robusta in it.

## Blend orders, repeat orders and the roastery name (v0.8)
- Briefs can say `"blend": true`: judge adds a "Wanted a blend" check (`p.blend` is set by `blendProfile`). Bulk Barn (Breakfast Blend), Hive (office blend) and the Bean Box (house blend) have one. `test-buyers.js` judges those briefs against ~1200 real blends instead of single roasts.
- Memory: when a buyer is happy or delighted with a blend (not on a repeat order), `TRADE.loved[buyerId]` = `blendMemory(p, name)` (every tag, the four bars, score) plus `since` (day first loved; kept if it's the same name again). The delivery card says "X will remember Y".
- Repeat orders: `spawnOrder()` can pick a buyer's loved blend (weight 0.6 of a buyer's share, one repeat order per buyer at a time). The order stores `rb = repeatBrief(mem, text)`; `briefOf()` returns it. Ticket chip REPEAT (teal), and BLEND (mustard) for blend briefs.
- Judging a repeat (`brief.like` in `judge()`): every remembered tag of 1.5+ must be within 0.9 (spot on) or 1.6 (close); each bar within 1 or 2; any tag that is now 2.5+ but was under 1.5 is "Something new crept in"; the label (`opts.label` = bag name) must match or it's -1 ("The bag says Kenya Nyeri, not Morning Mist. They noticed."). minScore = remembered score - 6. Headless check: same recipe (even re-roasted) delights; swapped shares mostly happy; one part alone refused.
- Discontinued: a repeat order that expires or is passed puts the buyer's `discontinued` line in the news ("We've stocked {blend} since day {since}...") and they forget that blend (`forget()`). Expiry still costs reputation; Pass doesn't.
- Buyer lines: optional moods `repeat` and `discontinued` (with `{blend}`, `{since}`), fallbacks in `LINE_FALLBACK`. Any line can use `{roastery}`. `pickLine(b, mood, vars)` fills them.
- Roastery name: click the title in the header (pencil) to name it; Enter saves, Escape cancels. Used in `{roastery}` lines, "Word gets around about X", "has heard about X", the ladder's "Everyone knows X now", and the tab title.

## Playtest fixes (v0.9)
- Probe: with a noisy probe (`KIT.probe` > 0) the HUD shows an averaged temperature (`avgBT`, ~4 s lag) and **???** for rate of rise (tooltip explains); the graph plots the averaged values. The proper probe upgrade shows the true numbers. Stall/scorch warnings still work: they're the roaster's senses, not the probe.
- Orders start on day 4 (`ORDERS_FROM`): days 1 to 3 are quiet ("Nobody knows you exist yet"); at the end of day 3 "The phone rings" with the first two orders. Saves that already have orders are unaffected.
- Tasting note grammar: phrases like "a bonfire two fields over" no longer go after "Any"; sensible notes use nouns (`TAG_WORDS`: "some smoke", "notes of florals").
- Flag magnets: 9 flags (Ethiopia, Colombia, Brazil, Guatemala, Costa Rica, Kenya, Indonesia, Panama, Uganda). A flag unlocks when you own a bean whose `country` (optional bean field; else the first word of its name) matches the magnet's `country`. `countriesOwned()` reads `roastery-owned-v1`. Buying a bean from a new country says so in the toast and dots the Board tab. The magnets drawer has the demo checkbox too. A new country needs a flag in `MAG` (board script) to get a magnet.

## The recipe book (v0.10, Jess: "I can't remember what I put in it")
- Every blend made on the bench is written to `BOOK` (`roastery-recipes-v1`): `{name, day, score, parts:[{beanId, level, w, dropBT, dev}]}`. Same name overwrites. Blends already on the shelf were backfilled on load.
- The bench shows the book at the top: recipe line ("40% light Kenya Nyeri + 60% medium-light Brazil Cerrado"), how each part was roasted (drop temperature, time after first crack), score. **Rebuild** (`rebuildPlan()` / `rebuild()`) picks, per part, an unused single bag of the same bean, same level first, then nearest drop temperature, sets the shares and the name, and says what's missing. **Forget** removes a recipe (two clicks).
- Repeat-order tickets show "Your recipe: ..." (or "No recipe in the book for this one. Good luck."). Blend bags and recipe lines now include each part's roast level. Bench bag rows show drop temperature and development time.

## Beans (edit them in `roastery/data/beans.js`)
Starters (random 3): Colombia Huila (washed, forgiving), Brazil Cerrado (dense, sweet, low acid), Guatemala Huehuetenango (chocolate, sturdy), Costa Rica Tarrazu (honey process, lots of sugar), Kenya Nyeri (blackcurrant, very bright). Buy-only: Ethiopia Guji (natural, fast heating, scorches), Colombia Anaerobic (high ferment and tropical, funk risk), Sumatra Mandheling (wet-hulled, earthy, heavy, low acid), Panama Gesha (floral, £150, fussy), Uganda Robusta (£15, the blending bean). A new process or origin should be a new entry in `data/beans.js`, not new rules.

## Balance reference (keep when tuning)
Steady heat 6.6 on any arabica bean, on any kit, should give a clean light roast, roughly 70 to 82 (robusta is the exception, about 61, with a rubbery flaw). Heat 4.8 for the whole roast should never crack and should be a disaster. Heat 8.5 from the start should scorch. Hard beans scorch at lower drum temperatures and stall sooner than easy beans. Re-run `tools/test-strategies.js` after any engine change.

## Rosettes (won in the Roaster, hung on the Board)
Checked in `checkRosettes()` after every drop; Systems Goblin is checked as you hover notes on the card. Rules are first drafts, easy to tune.
- First Crack: any roast that reaches first crack.
- Clean Cup: score 80+.
- Dialed In: the last three roasts were the same bean, all 78+ (75 was too easy: the default slider gives 76).
- Single Origin Snob: every bean the Merchant sells roasted at least once (so you have to buy them all).
- Spectacular Failure: score 10 or less with 4+ flaw stamps (a long cold roast at heat ~4.8 does it).
- Systems Goblin: hover or tap every "where did this come from" note on one roast card.
- Customer Favourite: delight the same buyer three times.
- Robusta Defender: delight a buyer with a blend that has robusta in it.
The Board tab is disabled mid-roast. A new win puts a dot on the Board tab and a toast in the drawer. The demo checkbox in the drawer still unlocks everything for play.

## Roadmap (Jess's own priorities first)
1. ~~Merge the board into the roaster as a tab~~ Done (v0.2). Next: real rules for Customer Favourite and Robusta Defender once buyers and blends exist; Dialed In could move to "nail a buyer's brief".
2. ~~Degassing and staleness~~ Done (v0.3): shelf, days, cupping at any age. Orders are now filled from shelf batches (v0.4).
3. Airflow slider. ~~Robusta lever; blends~~ Done (v0.7). Blend briefs, repeat orders by name and discontinued complaints done (v0.8). Recipe book with Rebuild done (v0.10). Ideas next: a magazine review of a named blend.
4. ~~Buyers~~ Done (v0.4): four buyers, briefs, order book, wallet, reputation. Spending the money: done in v0.5 (Merchant). Ideas next: reputation changing prices, buyers that remember a blend they loved, green beans costing something per batch.
5. Magazine (reviews with scores, sometimes misunderstanding your intent), discontinued-blend events ("I've been buying Morning Mist for five years, what happened?"), supplier relationships and harvest events, label designer with tasting-note generator, farm DLC.
6. Bigger idea parked for later: a "weirder" version that would need a real engine. This 2D clicky version is the test bed.

## Known small things
- The roast card "hallucination" line only appears if some pleasant tag survives; a fully raw roast has none, so the joke never fires.
- Old saves from the separate claude.ai artifacts don't carry over (different storage per site).
- Sound is WebAudio noise bursts (first crack lower and rounder, second crack higher and crisper). Needs a click first to start audio.
