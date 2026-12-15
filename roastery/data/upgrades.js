/* =====================================================================
   KIT UPGRADES: things you can buy at the Merchant to make the roaster better.

   Everyone starts with a second-hand roaster. Its settings are:
     wobble 1.6   the gas breathes in and out a lot
     lag 1.5      the drum is slow to follow the heat slider
     probe 4      the temperature readout jitters by a few degrees
     cooling 0.6  the cooling tray is slow, so the beans keep roasting
                  for a while after you drop them
     stale 1      plain paper bags
     batches 3    one gas bottle: three roasts a day, then you have to end the day
   Each upgrade replaces some of those numbers with better ones.

   Same JSON rules as the other files. Check with: node tools/check-data.js

   What each setting means:
   id      short nickname, different for every upgrade (saves use it)
   name    what it's called in the shop
   blurb   the shop description
   price   pounds
   effect  which kit settings it changes, and to what:
           wobble   0.3 to 3   (lower = steadier flame)
           lag      0.5 to 3   (lower = drum answers the slider faster)
           probe    0 to 10    (0 = the readout tells the truth)
           cooling  0 to 20    (degrees per second the tray cools; higher = beans stop roasting sooner)
           stale    0.3 to 2   (lower = bags stay fresh for longer)
           batches  1 to 10    (roasts you can do in one day)
   ===================================================================== */

var ROASTERY_DATA = ROASTERY_DATA || {};
ROASTERY_DATA.upgrades = [
  {
    "id": "probe",
    "name": "A proper bean probe",
    "blurb": "Your current probe came free with a magazine. This one tells the truth, which is rarer than it sounds.",
    "price": 40,
    "effect": { "probe": 0 }
  },
  {
    "id": "bags",
    "name": "One-way valve bags",
    "blurb": "Gas gets out, oxygen stays out. Bags stay fresh for noticeably longer.",
    "price": 50,
    "effect": { "stale": 0.65 }
  },
  {
    "id": "regulator",
    "name": "Gas pressure regulator",
    "blurb": "Stops the flame breathing in and out like it's nervous about something.",
    "price": 70,
    "effect": { "wobble": 1.0 }
  },
  {
    "id": "fan",
    "name": "Cooling tray fan",
    "blurb": "The beans stop roasting when you say so, not half a minute later.",
    "price": 90,
    "effect": { "cooling": 4 }
  },
  {
    "id": "burner",
    "name": "Responsive burner",
    "blurb": "The drum answers the slider in seconds rather than what feels like a fortnight.",
    "price": 120,
    "effect": { "lag": 1.0 }
  },
  {
    "id": "bottle",
    "name": "A second gas bottle",
    "blurb": "Swap bottles mid-afternoon and squeeze in a fourth batch before the neighbours notice.",
    "price": 110,
    "effect": { "batches": 4 }
  }
];
