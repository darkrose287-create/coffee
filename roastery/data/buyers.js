/* =====================================================================
   THE BUYERS: who orders coffee from you, what they want, and how they talk.

   Same rules as the bean file: it's JSON, so words in "double quotes",
   commas between things but not after the last one. If something's off,
   the game skips that buyer and pins a note saying what. Or run:
   node tools/check-data.js

   What each setting means:
   id         short nickname, different for every buyer (saves use it)
   name       the business name
   kind       what sort of buyer (shown small under the name)
   blurb      one line about them
   tier       1, 2, 3...: which rung of the ladder they're on. Tier 1 orders
              from day one.
   unlockAfter  how many good deliveries (happy or delighted) to buyers of the
              tier below you need before this buyer starts ordering.
              Use 0 for tier 1.
   pays       pounds for one bag they're happy with. Delighted pays more,
              meh pays less, refused pays nothing.
   patience   days they'll wait for an order before giving up
   crimes     what coffee crimes they'll put up with:
              0 = none, 1 = misdemeanours, 2 = anything (felonies too)
   tolerance  how much freshness trouble they'll accept, 0 (none) to 10 (any):
              "gassy" is too fresh, "stale" is too old
   lines      what they say back. A few per mood; the game picks one.
              Moods: delighted, happy, meh, refused, expired (you missed it)
              Optional: repeat (re-ordering a blend they loved) and
              discontinued (that repeat order never came). In those,
              {blend} is the blend's name and {since} the day they first
              loved it. In any line, {roastery} is your roastery's name.

   briefs     the orders they can place. Each one has:
     text      what the order says
     want      flavours they want, and how strong (0 to 10; 3 is clear, 5 is big).
               Flavours: floral, citrus, berry, stone, tropical, winey, honey,
               caramel, chocolate, nutty, spice, smoke, bitter.
               Groups: fruity (berry + stone + tropical), sweet (honey + caramel),
               roasty (chocolate + nutty + spice)
     min       cup bars that must be at least this (0 to 10):
               acidity, sweetness, body, bitterness
     max       cup bars that must be at most this
     minScore  the lowest cup score they'll be happy with
     blend     optional. true = it has to be a blend (from the Blend bench)
   want, min and max can be left out or left empty: { }
   ===================================================================== */

var ROASTERY_DATA = ROASTERY_DATA || {};
ROASTERY_DATA.buyers = [
  {
    "id": "bulk",
    "name": "Bulk Barn Supermarkets",
    "kind": "Grocery chain",
    "blurb": "Buys by the pallet. Has never once asked how anything tastes.",
    "tier": 1,
    "unlockAfter": 0,
    "pays": 6,
    "patience": 3,
    "crimes": 1,
    "tolerance": { "gassy": 7, "stale": 7 },
    "lines": {
      "delighted": [
        "Our buyer said 'that's nice'. In nine years he has never said that.",
        "Shelf it! Put a gold sticker on it! We don't have gold stickers! Order some! With {roastery} on them!"
      ],
      "happy": [
        "Brown, bagged, on time. Perfect.",
        "It'll sell. Everything sells eventually."
      ],
      "meh": [
        "We'll put it on the bottom shelf.",
        "Our tasting panel shrugged. That's a pass."
      ],
      "refused": [
        "Even we have standards. Not many. But some.",
        "Legal said no."
      ],
      "expired": [
        "The pallet slot went to someone else.",
        "Our system auto-cancelled you. Nobody here noticed."
      ],
      "repeat": [
        "Reorder: {blend}. Same again. Our customers fear change.",
        "The system says {blend} is selling. Send more {blend}."
      ],
      "discontinued": [
        "We've stocked {blend} since day {since}. Customers are writing in. One of them wrote in crayon.",
        "No {blend}? Head office wants to know what happened. So do we."
      ]
    },
    "briefs": [
      { "text": "Anything brown and legal.", "minScore": 40 },
      {
        "text": "Something for the 'Bold' range. They mean bitter.",
        "min": { "bitterness": 2, "body": 4 },
        "minScore": 40
      },
      {
        "text": "Own-brand 'Smooth Breakfast'. No surprises.",
        "max": { "acidity": 6 },
        "minScore": 48
      },
      {
        "text": "Own-brand Breakfast Blend. It has to actually be a blend this time. Legal said.",
        "blend": true,
        "minScore": 55
      }
    ]
  },
  {
    "id": "forecourt",
    "name": "Fill-Up Forecourts",
    "kind": "Petrol station chain",
    "blurb": "A bean-to-cup machine next to the windscreen wash. Drivers are tired, not fussy. Mostly.",
    "tier": 1,
    "unlockAfter": 0,
    "pays": 7,
    "patience": 3,
    "crimes": 1,
    "tolerance": { "gassy": 6, "stale": 6 },
    "lines": {
      "delighted": [
        "A lorry driver asked what the beans were. We had to make something up. We said 'artisan'.",
        "Sales are up next to the pasties. That's the dream."
      ],
      "happy": [
        "Hot, brown, nobody complained. Job done.",
        "The machine liked it. The machine has never liked anything."
      ],
      "meh": [
        "It's coffee. At a petrol station. Nobody's writing home.",
        "One review: 'it was there'."
      ],
      "refused": [
        "The machine spat it out. Literally.",
        "Even at 2am on the M6, no."
      ],
      "expired": [
        "We filled the hopper with something from a cash-and-carry. Sorry.",
        "The machine sat empty and judged us all."
      ],
      "repeat": [
        "The night shift wants {blend} again. They were very specific. And very tired.",
        "More {blend}, please. The machine's been humming."
      ],
      "discontinued": [
        "We've had {blend} since day {since}. Now the machine just sighs.",
        "A lorry driver asked for {blend} by name. We had nothing. He cried a bit."
      ]
    },
    "briefs": [
      {
        "text": "Something to keep drivers awake. Strong, please.",
        "min": { "body": 4, "bitterness": 2 },
        "minScore": 45
      },
      {
        "text": "A smooth one for the morning commuters.",
        "max": { "acidity": 5, "bitterness": 5 },
        "minScore": 50
      },
      { "text": "Cheap and cheerful for the vending machine.", "minScore": 42 },
      {
        "text": "The night-shift special. Proper crema, proper kick.",
        "min": { "body": 6, "bitterness": 3 },
        "minScore": 52
      }
    ]
  },
  {
    "id": "spoon",
    "name": "The Crooked Spoon",
    "kind": "Local cafe",
    "blurb": "Corner cafe, mostly flat whites, one regular who only drinks oat cortados and has opinions.",
    "tier": 2,
    "unlockAfter": 4,
    "pays": 12,
    "patience": 4,
    "crimes": 0,
    "tolerance": { "gassy": 2, "stale": 4 },
    "lines": {
      "delighted": [
        "Marta did a little dance behind the counter. We'll take this forever.",
        "The oat cortado man said nothing, which from him is a standing ovation."
      ],
      "happy": [
        "Lovely. Goes through milk like a dream.",
        "Customers keep asking who {roastery} is. We say 'a friend'."
      ],
      "meh": [
        "It's... fine? We'll use it. Next one better, yeah?",
        "Bit of a puzzle in milk, but we'll cope."
      ],
      "refused": [
        "Sending this back, love. Our regulars would riot.",
        "We can't put this through the machine. Sorry."
      ],
      "expired": [
        "We waited, then bought from the bloke down the road. He's worse, you know.",
        "Had to close the espresso bar early. Thanks for that."
      ],
      "repeat": [
        "{blend} again, please. Our oat cortado guy has opinions about it. Good ones.",
        "Can we get more {blend}? It's on the chalkboard now. In chalk. That's commitment."
      ],
      "discontinued": [
        "We've been pouring {blend} since day {since}. What happened? The chalkboard looks so sad.",
        "The regulars keep asking for {blend}. We've started pretending not to hear."
      ]
    },
    "briefs": [
      {
        "text": "Chocolatey and low acid, for flat whites.",
        "want": { "roasty": 4 },
        "min": { "body": 4 },
        "max": { "acidity": 5 },
        "minScore": 66
      },
      {
        "text": "A house espresso that doesn't bite back.",
        "want": { "sweet": 3 },
        "min": { "sweetness": 4 },
        "max": { "bitterness": 4 },
        "minScore": 70
      },
      {
        "text": "Something cosy and nutty for winter.",
        "want": { "nutty": 2 },
        "min": { "body": 4 },
        "max": { "acidity": 6 },
        "minScore": 64
      }
    ]
  },
  {
    "id": "hive",
    "name": "Hive Coworking",
    "kind": "Office kitchen",
    "blurb": "Forty startups, one espresso machine, a whiteboard rota nobody follows.",
    "tier": 2,
    "unlockAfter": 4,
    "pays": 11,
    "patience": 4,
    "crimes": 0,
    "tolerance": { "gassy": 3, "stale": 4 },
    "lines": {
      "delighted": [
        "Someone put your logo on a slide in an investor pitch. Unclear why. Very proud.",
        "The kitchen has a queue now. People are networking in it. Help."
      ],
      "happy": [
        "Productivity is up, allegedly. Thanks!",
        "Nobody's complained on Slack. That's a win."
      ],
      "meh": [
        "It's fine. Someone said it 'pivots a lot'.",
        "Bit flat. A bit like our Q3."
      ],
      "refused": [
        "The Slack channel is in uproar. We're switching vendors.",
        "A founder cried. Not the good kind."
      ],
      "expired": [
        "We ran out and had to drink the decaf. Morale is low.",
        "The kitchen sign now says 'coffee: pending'."
      ],
      "repeat": [
        "The office voted. {blend} again. It was the only thing they've ever agreed on.",
        "Please send {blend}. The kitchen rota depends on it."
      ],
      "discontinued": [
        "We've had {blend} since day {since}. Without it, someone microwaved fish. Things are bad.",
        "No {blend}. A Slack channel has been created about it. It has forty members."
      ]
    },
    "briefs": [
      {
        "text": "A crowd-pleaser for the big machine. Nothing weird.",
        "want": { "sweet": 3 },
        "max": { "acidity": 5, "bitterness": 4 },
        "minScore": 64
      },
      {
        "text": "Something chocolatey for the 3pm slump.",
        "want": { "chocolate": 3 },
        "min": { "body": 4 },
        "minScore": 62
      },
      {
        "text": "Bright and fruity for the cold brew tap.",
        "want": { "fruity": 3 },
        "max": { "bitterness": 3 },
        "minScore": 66
      },
      {
        "text": "An office blend. Something everyone can agree on.",
        "blend": true,
        "want": { "sweet": 3 },
        "max": { "acidity": 5, "bitterness": 5 },
        "minScore": 66
      }
    ]
  },
  {
    "id": "nerds",
    "name": "Bloom & Fuss",
    "kind": "Online specialty shop",
    "blurb": "Ships light roasts to people who own scales accurate to a tenth of a gram.",
    "tier": 3,
    "unlockAfter": 5,
    "pays": 22,
    "patience": 5,
    "crimes": 0,
    "tolerance": { "gassy": 4, "stale": 1 },
    "lines": {
      "delighted": [
        "Our forum has started a thread about this. Forty-two replies. Mostly crying.",
        "Stunning. We're putting it in the newsletter with a photo of a lemon."
      ],
      "happy": [
        "Clean and expressive. The subscribers will approve.",
        "Good cup. Someone measured the TDS and nodded."
      ],
      "meh": [
        "Competent. Unremarkable. We'll sell it as an 'everyday'.",
        "Someone on the forum called it 'fine'. Ouch."
      ],
      "refused": [
        "This would end our reputation. We'll be sending a strongly worded email.",
        "We cupped it blind and someone said 'supermarket'. No."
      ],
      "expired": [
        "The pre-orders have been refunded. Our reviewers are restless.",
        "We had a launch date. It has passed. Much like our patience."
      ],
      "repeat": [
        "We'd like {blend} again, exactly as it was. Exactly. We have notes.",
        "{blend}, please. We've been describing it to customers with our hands."
      ],
      "discontinued": [
        "We've stocked {blend} since day {since}. Its absence has been noted in our tasting journal. In red.",
        "What happened to {blend}? We had a whole display. With a little card."
      ]
    },
    "briefs": [
      {
        "text": "Something floral. We will know if it isn't.",
        "want": { "floral": 3 },
        "min": { "acidity": 4 },
        "max": { "bitterness": 3 },
        "minScore": 78
      },
      {
        "text": "A fruit bomb for the newsletter.",
        "want": { "fruity": 5 },
        "max": { "bitterness": 3 },
        "minScore": 76
      },
      {
        "text": "Bright and clean. Citrus, please, and nothing roasty.",
        "want": { "citrus": 3 },
        "min": { "acidity": 5 },
        "max": { "bitterness": 2 },
        "minScore": 74
      }
    ]
  },
  {
    "id": "club",
    "name": "The Monthly Bean Box",
    "kind": "Subscription club",
    "blurb": "Posts a bag a month to four thousand people who all read the tasting card out loud.",
    "tier": 3,
    "unlockAfter": 5,
    "pays": 16,
    "patience": 6,
    "crimes": 0,
    "tolerance": { "gassy": 3, "stale": 2 },
    "lines": {
      "delighted": [
        "Our inbox is full of photos of people's mugs. In a good way.",
        "Retention is up. Our accountant smiled. It was frightening."
      ],
      "happy": [
        "The members liked it. Two people wrote poems. Short ones.",
        "Lovely box this month. Members want a {roastery} tote bag now."
      ],
      "meh": [
        "A few cancellations, nothing dramatic. Let's do better.",
        "The comments said 'nice'. Just 'nice'."
      ],
      "refused": [
        "We can't post this to four thousand people. We'd have to move country.",
        "Returned, with a sticky note: 'no.'"
      ],
      "expired": [
        "The box went out with a biscuit instead. They noticed.",
        "We missed the post. Members got a sad apology card."
      ],
      "repeat": [
        "Subscribers keep asking for {blend}. Same recipe, please. They will check.",
        "{blend} is our most-requested box. Send more and change nothing."
      ],
      "discontinued": [
        "We've featured {blend} since day {since}. Now the comments are all caps.",
        "{blend} has been discontinued, apparently. Our subscribers have formed a support group."
      ]
    },
    "briefs": [
      {
        "text": "Something weird for the adventurous tier.",
        "want": { "winey": 3, "fruity": 4 },
        "max": { "bitterness": 3 },
        "minScore": 74
      },
      {
        "text": "A crowd-pleaser for the starter box.",
        "want": { "sweet": 4 },
        "max": { "acidity": 6, "bitterness": 4 },
        "minScore": 72
      },
      {
        "text": "Dessert in a mug for the holiday box.",
        "want": { "caramel": 3, "chocolate": 2 },
        "min": { "sweetness": 5 },
        "minScore": 70
      },
      {
        "text": "A house blend for the box. Fruit and chocolate in the same cup.",
        "blend": true,
        "want": { "fruity": 2.5, "roasty": 3 },
        "minScore": 72
      }
    ]
  }
];
