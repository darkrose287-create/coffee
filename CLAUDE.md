# Roastery: a cosy coffee roasting game

Jess's coffee roastery sim, designed with Nox and built with Claude. Think Brewmaster, but coffee: click the machine, slide the sliders, get cosy feedback. No 3D, no combat.

## Working with Jess
- She has **zero coding experience**. Explain in plain language, say what you changed in terms of behaviour ("the drum now lags the slider more"), and never assume she'll read code.
- She likes things playful, warm and a bit chaotic. The game's voice is cosy and cheeky ("It was not invited.").
- She tests by trying to break things on purpose. That is useful: when she finds a hole, fix the engine, don't patch the symptom.
- Before big changes, say what you plan in a few lines. Keep a short list of what's next.
- Save a copy before big refactors (git is fine: `git init` and commit often).

## What is here
- `roastery/index.html` is the roaster game. `roastery/engine.js` is the flavour engine (pure logic, no UI). Open `index.html` in a browser, no build step.
- `board/index.html` is the standalone decorating board (rosettes, magnets, notes, cork/fridge/chalk). Single file, state in localStorage.
- `tools/` has Node scripts that run the engine headless to check balance: `node tools/test-strategies.js` and `node tools/search-best.js`.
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

## Beans in v0
Colombia Huila (washed, forgiving), Ethiopia Guji (natural, fast heating, scorches), Brazil Cerrado (dense, sweet, low acid), Colombia Anaerobic (high ferment and tropical, funk risk). A new process should be a new starting ingredient list, not new rules.

## Balance reference (keep when tuning)
Steady heat 6.6 on any bean should give a clean light roast, roughly 70 to 82. Heat 4.8 for the whole roast should never crack and should be a disaster. Heat 8.5 from the start should scorch. Hard beans scorch at lower drum temperatures and stall sooner than easy beans. Re-run `tools/test-strategies.js` after any engine change.

## Roadmap (Jess's own priorities first)
1. **Merge the board into the roaster as a tab**, so rosettes unlock from real roasts. Rosettes defined: First Crack, Dialed In, Clean Cup, Customer Favourite, Robusta Defender, Single Origin Snob, Spectacular Failure (a 5-ish score with every flaw), Systems Goblin. Unlock rules are placeholders.
2. Degassing and staleness: each roast has a best-between-days window, orders are filled from batches, too early is "gassy", too late is "stale, cardboard".
3. Airflow slider; robusta yes/no blend lever; blends (1 to 3 roasted batches with percentages).
4. Buyers: local cafes, online specialty nerds, grocery/bulk, subscription club. Each has bitterness and acidity tolerance. Contract roasting briefs ("chocolatey, low acid, for milk drinks").
5. Magazine (reviews with scores, sometimes misunderstanding your intent), discontinued-blend events ("I've been buying Morning Mist for five years, what happened?"), supplier relationships and harvest events, label designer with tasting-note generator, farm DLC.
6. Bigger idea parked for later: a "weirder" version that would need a real engine. This 2D clicky version is the test bed.

## Known small things
- The roast card "hallucination" line only appears if some pleasant tag survives; a fully raw roast has none, so the joke never fires.
- The two pages do not share data yet (separate artifacts, separate storage). Merging fixes this.
- Sound is WebAudio noise bursts (first crack lower and rounder, second crack higher and crisper). Needs a click first to start audio.

## Git workflow
- `main` is always playable. Never commit straight to it.
- One branch per idea (`feat/rosette-tab`, `fix/ror-wrap`), then a pull request. CI runs the engine checks.
- Small commits with plain-English messages. Squash-merge, then delete the branch.
- Roadmap items live as GitHub issues; reference them in PRs ("Closes #3").
