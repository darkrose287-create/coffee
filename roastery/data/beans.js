/* =====================================================================
   THE GREEN BEANS: the sample bags on the roaster's shelf.

   This file is safe to play with. Change a number, save, refresh the game.
   Add a new bean by copying a whole { ... } block, pasting it after the last
   one (with a comma between blocks), and giving it a new "id".

   Rules for the list below (it's JSON, so it's fussy):
   - Words go in "double quotes". Numbers don't.
   - A comma between every setting and between every bean,
     but NOT after the last setting in a block or the last bean in the list.
   - If you break something, the game skips that bean and pins a note at the
     top of the roaster saying what's wrong. Or run: node tools/check-data.js

   What each setting means:
   id        short nickname, must be different for every bean (saves use it)
   name      what the bag says
   proc      processing method (Washed, Natural, Honey, 96h ferment...)
   blurb     the little description on the bag
   diff      temperament, 1 (forgiving) to 3 (fussy). Fussy beans wobble more,
             stall sooner, and can score higher.
   density   0 to 1. Low = heats fast and scorches easily. High = slow and sturdy.
   fcTemp    bean temperature (C) where first crack pops, about 190 to 200.

   Hidden stock (0 to 1). Heat spends these; the flavour is what's left:
   sugar     sweetness, and the fuel for caramel
   acid      brightness and citrus
   ester     fruit (which fruit is decided by "fruit" below)
   floral    jasmine, tea, flowers. The most fragile thing in the bean.
   amino     feeds the browning that makes chocolate, nuts and spice
   lipid     oils: more = more body
   ferm      boozy, winey ferment from the processing. Funk risk.
   citrusW   how much of the acid reads as citrus (0 to 1)

   fruit     how the fruit splits: berry + stone + tropical (should add up to 1)
   mail      how the browning splits: nutty + choc + spice (should add up to 1)
   ===================================================================== */

var ROASTERY_DATA = ROASTERY_DATA || {};
ROASTERY_DATA.beans = [
  {
    "id": "col",
    "name": "Colombia Huila",
    "proc": "Washed",
    "blurb": "Balanced and forgiving. Stone fruit, a little citrus, caramel waiting to happen.",
    "diff": 1,
    "density": 0.80,
    "fcTemp": 196,
    "sugar": 0.70,
    "acid": 0.70,
    "ester": 0.50,
    "floral": 0.15,
    "amino": 0.55,
    "lipid": 0.50,
    "ferm": 0.05,
    "citrusW": 0.55,
    "fruit": { "berry": 0.10, "stone": 0.70, "tropical": 0.20 },
    "mail":  { "nutty": 0.35, "choc": 0.45, "spice": 0.20 }
  },
  {
    "id": "eth",
    "name": "Ethiopia Guji",
    "proc": "Natural",
    "blurb": "Blueberry jam and mischief. Low density, so it heats fast and scorches easily.",
    "diff": 3,
    "density": 0.55,
    "fcTemp": 194,
    "sugar": 0.60,
    "acid": 0.75,
    "ester": 0.80,
    "floral": 0.60,
    "amino": 0.45,
    "lipid": 0.35,
    "ferm": 0.35,
    "citrusW": 0.40,
    "fruit": { "berry": 0.70, "stone": 0.20, "tropical": 0.10 },
    "mail":  { "nutty": 0.10, "choc": 0.30, "spice": 0.60 }
  },
  {
    "id": "bra",
    "name": "Brazil Cerrado",
    "proc": "Pulped natural",
    "blurb": "A chocolate bear hug. Dense, sweet, low acid. Hard to ruin, hard to make sparkle.",
    "diff": 1,
    "density": 0.90,
    "fcTemp": 198,
    "sugar": 0.85,
    "acid": 0.30,
    "ester": 0.10,
    "floral": 0.02,
    "amino": 0.70,
    "lipid": 0.65,
    "ferm": 0.08,
    "citrusW": 0.20,
    "fruit": { "berry": 0.20, "stone": 0.60, "tropical": 0.20 },
    "mail":  { "nutty": 0.50, "choc": 0.45, "spice": 0.05 }
  },
  {
    "id": "ana",
    "name": "Colombia Anaerobic",
    "proc": "96h ferment",
    "blurb": "Weird on purpose. Tropical, boozy, one bad roast from vinegar. Handle with respect.",
    "diff": 3,
    "density": 0.65,
    "fcTemp": 195,
    "sugar": 0.75,
    "acid": 0.60,
    "ester": 0.90,
    "floral": 0.30,
    "amino": 0.40,
    "lipid": 0.40,
    "ferm": 0.75,
    "citrusW": 0.20,
    "fruit": { "berry": 0.25, "stone": 0.15, "tropical": 0.60 },
    "mail":  { "nutty": 0.20, "choc": 0.30, "spice": 0.50 }
  }
];
