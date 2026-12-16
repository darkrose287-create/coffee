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
   country   where it grows. Owning beans from a country unlocks its flag
             magnet on the Board (if there is one).
   blurb     the little description on the bag
   price     pounds to buy it at the Merchant
   starter   true = it can be one of the 3 random beans you start a new game
             with; false = you always have to buy it. (No quotes: true / false)
   diff      temperament, 1 (forgiving) to 3 (fussy). Fussy beans wobble more,
             stall sooner, and can score higher.
   density   0 to 1. Low = heats fast and scorches easily. High = slow and sturdy.
   fcTemp    bean temperature (C) where first crack pops, about 190 to 200.
   robusta   optional. true = it's robusta, not arabica: huge body and crema,
             blunt bitterness, a rubbery edge. Leave it out for arabica.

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
    "country": "Colombia",
    "blurb": "Balanced and forgiving. Stone fruit, a little citrus, caramel waiting to happen.",
    "price": 30,
    "starter": true,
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
    "country": "Ethiopia",
    "blurb": "Blueberry jam and mischief. Low density, so it heats fast and scorches easily.",
    "price": 60,
    "starter": false,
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
    "country": "Brazil",
    "blurb": "A chocolate bear hug. Dense, sweet, low acid. Hard to ruin, hard to make sparkle.",
    "price": 30,
    "starter": true,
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
    "country": "Colombia",
    "blurb": "Weird on purpose. Tropical, boozy, one bad roast from vinegar. Handle with respect.",
    "price": 80,
    "starter": false,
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
  },
  {
    "id": "gua",
    "name": "Guatemala Huehuetenango",
    "proc": "Washed",
    "country": "Guatemala",
    "blurb": "Mountain chocolate with a pinch of spice. Steady, sturdy, quietly excellent.",
    "price": 35,
    "starter": true,
    "diff": 1,
    "density": 0.85,
    "fcTemp": 197,
    "sugar": 0.75,
    "acid": 0.55,
    "ester": 0.30,
    "floral": 0.10,
    "amino": 0.65,
    "lipid": 0.55,
    "ferm": 0.05,
    "citrusW": 0.45,
    "fruit": { "berry": 0.20, "stone": 0.60, "tropical": 0.20 },
    "mail":  { "nutty": 0.25, "choc": 0.55, "spice": 0.20 }
  },
  {
    "id": "cri",
    "name": "Costa Rica Tarrazu",
    "proc": "Honey",
    "country": "Costa Rica",
    "blurb": "Sticky honey and apricot. The sugar's still on the bean, so mind the heat.",
    "price": 45,
    "starter": true,
    "diff": 2,
    "density": 0.75,
    "fcTemp": 195,
    "sugar": 0.85,
    "acid": 0.60,
    "ester": 0.55,
    "floral": 0.20,
    "amino": 0.50,
    "lipid": 0.45,
    "ferm": 0.15,
    "citrusW": 0.35,
    "fruit": { "berry": 0.15, "stone": 0.70, "tropical": 0.15 },
    "mail":  { "nutty": 0.35, "choc": 0.40, "spice": 0.25 }
  },
  {
    "id": "ken",
    "name": "Kenya Nyeri",
    "proc": "Washed",
    "country": "Kenya",
    "blurb": "Blackcurrant and grapefruit, loud about it. Bright enough to read by.",
    "price": 55,
    "starter": true,
    "diff": 2,
    "density": 0.85,
    "fcTemp": 197,
    "sugar": 0.65,
    "acid": 0.90,
    "ester": 0.60,
    "floral": 0.25,
    "amino": 0.45,
    "lipid": 0.40,
    "ferm": 0.08,
    "citrusW": 0.65,
    "fruit": { "berry": 0.75, "stone": 0.15, "tropical": 0.10 },
    "mail":  { "nutty": 0.15, "choc": 0.35, "spice": 0.50 }
  },
  {
    "id": "sum",
    "name": "Sumatra Mandheling",
    "proc": "Wet-hulled",
    "country": "Indonesia",
    "blurb": "Earthy, heavy, low acid, smells faintly of a forest after rain. Divisive. Loved.",
    "price": 45,
    "starter": false,
    "diff": 2,
    "density": 0.70,
    "fcTemp": 196,
    "sugar": 0.65,
    "acid": 0.25,
    "ester": 0.15,
    "floral": 0.03,
    "amino": 0.75,
    "lipid": 0.80,
    "ferm": 0.20,
    "citrusW": 0.10,
    "fruit": { "berry": 0.30, "stone": 0.40, "tropical": 0.30 },
    "mail":  { "nutty": 0.20, "choc": 0.35, "spice": 0.45 }
  },
  {
    "id": "pan",
    "name": "Panama Gesha",
    "proc": "Washed",
    "country": "Panama",
    "blurb": "Jasmine, bergamot, a price tag that makes people sit down. Ruin it and it will haunt you.",
    "price": 150,
    "starter": false,
    "diff": 3,
    "density": 0.60,
    "fcTemp": 194,
    "sugar": 0.65,
    "acid": 0.75,
    "ester": 0.65,
    "floral": 0.90,
    "amino": 0.40,
    "lipid": 0.35,
    "ferm": 0.05,
    "citrusW": 0.70,
    "fruit": { "berry": 0.25, "stone": 0.55, "tropical": 0.20 },
    "mail":  { "nutty": 0.15, "choc": 0.25, "spice": 0.60 }
  },
  {
    "id": "rob",
    "name": "Uganda Robusta",
    "proc": "Natural, robusta",
    "country": "Uganda",
    "blurb": "The other species. Twice the caffeine, a tyre-shop edge, crema for days. Alone it's a dare. In a blend it's a spine.",
    "price": 15,
    "starter": false,
    "robusta": true,
    "diff": 1,
    "density": 0.95,
    "fcTemp": 200,
    "sugar": 0.35,
    "acid": 0.20,
    "ester": 0.05,
    "floral": 0.00,
    "amino": 0.75,
    "lipid": 0.35,
    "ferm": 0.05,
    "citrusW": 0.10,
    "fruit": { "berry": 0.20, "stone": 0.60, "tropical": 0.20 },
    "mail":  { "nutty": 0.40, "choc": 0.35, "spice": 0.25 }
  }
];
