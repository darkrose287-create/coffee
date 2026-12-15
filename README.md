# ☕ Roastery

A cosy coffee roasting game. Click the machine, slide the sliders, get cheeky feedback about your crimes against coffee.

- **Play the roaster:** open `roastery/index.html` in a browser.
- **Decorating board:** the Board tab in the same page. Rosettes are won by roasting, then hung wherever you like.
- **Blend bench:** on the shelf. Mix 2 or 3 rested bags by share; robusta is the cheap bean that gives a blend its spine.
- **Edit the beans, buyers and kit upgrades:** `roastery/data/beans.js`, `roastery/data/buyers.js` and `roastery/data/upgrades.js` (instructions at the top of each). Check it with `node tools/check-data.js`.
- **Balance checks:** `node tools/test-strategies.js`, `node tools/search-best.js` and `node tools/test-resting.js`, `node tools/test-buyers.js` and `node tools/test-blends.js`.

See `CLAUDE.md` for how the flavour engine works and what's next on the roadmap.
