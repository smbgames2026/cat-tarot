// Detailed readings in English (shared by the Tarot and Grand Reading pages). Written for this site; the Japanese original is js/details.js.
// 1) DETAILS: for each card, "right now · advice · be careful · lucky action" (up = upright / rev = reversed)
// 2) POS_TEXT: how to read each kind of position (the card's keyword goes into it)
// 3) ELEMENT: the four elements from the astrological correspondences, used in the summary
// The functions at the bottom do the same as in js/details.js; change both together.
(function () {
  "use strict";

  var DETAILS = {
    0: {  // The Fool
      up: {
        now: "You're itching to start something new. Even if it hasn't taken shape yet, the tide is turning toward the place your heart says \"let's go.\"",
        advice: "Don't wait for perfect preparation; take one small step. Learning as you go is plenty. When in doubt, pick the option that excites you.",
        caution: "Don't pile on too many promises in the rush. Take one quick look at your schedule and your wallet before you head out.",
        action: "Take a different route home / walk into a shop you've never been to"
      },
      rev: {
        now: "Your feelings may be running ahead while your footing gets a little careless. If small slip-ups keep happening, that's your signal to take a break.",
        advice: "Before you dash off, check your things, your plans and your messages one by one. Slow and steady ends up being the fastest way.",
        caution: "Don't skip important checks with \"it'll be fine.\" Watch out for forgotten items and mixed-up times.",
        action: "Pack tomorrow's bag before you go to bed"
      }
    },
    1: {  // The Magician
      up: {
        now: "Everything you need, tools and strength alike, is actually already at hand. You're standing at the starting line of turning an idea into something real.",
        advice: "Move your hands before you overthink. Make something small, show it, fix it. Repeating that is the fastest way to grow your talent.",
        caution: "Don't rely on your cleverness to start everything at once. First, see one thing through to the end.",
        action: "Write down something you want to do, and spend just the first five minutes on it"
      },
      rev: {
        now: "You're fired up, yet somehow spinning your wheels. Maybe the preparation and appearances have gotten ahead of the substance.",
        advice: "Pause for a moment and ask yourself what you really want to do. Once the purpose is clear, the same effort will carry you much further.",
        caution: "Don't make it look like you can do what you can't. Promises made on tiptoe will weigh on you later.",
        action: "Cross one item off your to-do list"
      }
    },
    2: {  // The High Priestess
      up: {
        now: "A time when you can hear your inner voice more clearly than the voices outside. By thinking and learning quietly, you'll see things as they truly are.",
        advice: "Don't rush to a conclusion; wait and watch a little. Jot down any hunch that pops up. It may become an important clue later.",
        caution: "Don't get so lost in thought that you forget to lean on others. Some things become clear the moment you ask.",
        action: "Read ten pages of a book you've started"
      },
      rev: {
        now: "You may be overthinking, going around in circles. Is something you haven't said, or something you're hiding, weighing on your heart?",
        advice: "Don't try to find the answer only in your head. Tell one thing to someone you trust. Putting it into words often sorts it out surprisingly well.",
        caution: "Don't refuse to move until you have the perfect answer. Go at seventy percent and fix it later. That's fine.",
        action: "Write every bit of the fog in your head into a notebook"
      }
    },
    3: {  // The Empress
      up: {
        now: "What you've been nurturing is slowly starting to bear fruit. Kindness flows naturally, toward others and toward yourself.",
        advice: "Treasure what feels good. Surround yourself with things you love, eat well and rest well. That leads straight to your next harvest.",
        caution: "Don't let the fun turn every day into a treat day. Cherish the feeling of being satisfied with \"just enough.\"",
        action: "Buy one seasonal fruit or a few flowers"
      },
      rev: {
        now: "Things may be so comfortable that you've come to a standstill. Are you looking after others so much that you keep putting yourself last?",
        advice: "Spoiling and cherishing are different things. Set a small \"to-do\" for yourself and for others, and things will start moving again.",
        caution: "Don't take on everything and carry it all. Watching over someone is a fine kind of kindness too.",
        action: "Make thirty minutes just for yourself"
      }
    },
    4: {  // The Emperor
      up: {
        now: "A time when you can give things a solid shape. Your decisions and sense of responsibility put the people around you at ease.",
        advice: "Set clear goals and an order of steps, and follow the plan. If someone is lost, showing them the way will be greatly appreciated.",
        caution: "Don't force your idea of what's right on others. Even if the decision is yours, listen carefully to how people feel.",
        action: "Finish one of this week's tasks ahead of schedule"
      },
      rev: {
        now: "Feeling responsible, you may be carrying everything on your own. Have you grown stubborn and turned down offers of help?",
        advice: "Handing things over is a fine decision too. Pick one thing you can let go of and ask someone to take it.",
        caution: "Don't speak harshly just because things aren't going your way. Take a breath before you talk.",
        action: "Say the words \"Could you help me?\""
      }
    },
    5: {  // The Hierophant
      up: {
        now: "A time when advice from people you trust, and time-tested ways, give you strength. Calm trust is growing between you and others.",
        advice: "When in doubt, talk to someone experienced. Going back to basics may look like a detour, but it reveals a sure path.",
        caution: "Don't swallow everything people say whole. In the end, the one who decides is your own heart.",
        action: "Send a short thank-you to someone who has helped you"
      },
      rev: {
        now: "Rules and \"how things should be\" may be boxing you in. Are you worn out from trying too hard to meet everyone's expectations?",
        advice: "Ask whether that rule is really something you need right now. Mixing in a little of your own way will ease your mind.",
        caution: "Don't rebel by throwing everything away. Keep the good parts and change only what doesn't fit.",
        action: "Change one of your usual habits to suit yourself"
      }
    },
    6: {  // The Lovers
      up: {
        now: "A time of heart-fluttering meetings and important choices. Your connections with others light you up.",
        advice: "Rather than weighing pros and cons, choose what feels like love and fun. Honest feelings attract the best connections.",
        caution: "Don't put your true feelings last just to fit in. When you're torn, that's exactly when to listen to your heart.",
        action: "Send someone dear to you a message about nothing in particular"
      },
      rev: {
        now: "Your feelings may be swaying, unable to settle on either side. Is a small misunderstanding with someone bothering you?",
        advice: "When you can't choose, decide on just one thing you want to cherish. Once you know that, the answer will appear on its own.",
        caution: "Don't leave a misunderstanding as it is. Instead of judging by assumptions, ask directly.",
        action: "Write down the good points and the worries of what you're torn about"
      }
    },
    7: {  // The Chariot
      up: {
        now: "A time to ride the momentum and head straight for your goal. Even with a few obstacles, your drive will carry you over them.",
        advice: "Once you've set the goal, step on the gas without hesitation. The more small wins you stack up, the stronger your momentum grows.",
        caution: "Don't go so fast that you leave others behind. Keep an eye on the pace of those traveling with you.",
        action: "Start today on something you've been putting off"
      },
      rev: {
        now: "Your feelings may be racing ahead so fast that you've lost track of where you're going. Busy, yet not getting anywhere?",
        advice: "Stop for a moment and check your destination. Once it's clear, the same strength will carry you straight ahead.",
        caution: "Don't force your way through in a hurry. If you hit a wall, looking for another road takes courage too.",
        action: "Write your goal in one sentence and stick it somewhere you'll see it"
      }
    },
    8: {  // Strength
      up: {
        now: "A time when kindness and patience count for more than force. Facing things calmly, even tough people and problems will slowly come undone.",
        advice: "Don't try to overpower anything; stay close to how others feel. Keeping at it with a smile is the quickest way.",
        caution: "Don't bottle up your frustrations. Share small complaints while they're still small.",
        action: "Take three deep breaths before facing something you find hard"
      },
      rev: {
        now: "You may have lost confidence and be underestimating your own strength. Or have you been pushing so hard that your heart is tired?",
        advice: "Count what you did, not what you didn't. Resting is one kind of real strength too.",
        caution: "Don't push yourself past your limits. When you're tired, it's okay to say so.",
        action: "Write down three things you did today"
      }
    },
    9: {  // The Hermit
      up: {
        now: "A time to step away from the bustle and face yourself. In time alone, what truly matters comes into view.",
        advice: "Don't rush to an answer; take your time to look into things and think. Even a small light is enough to light your way.",
        caution: "Don't get so absorbed that you stop keeping in touch. Let the people who matter know you're doing fine.",
        action: "Put your phone down and enjoy fifteen quiet minutes"
      },
      rev: {
        now: "Your time alone may have gone on too long, and you're a little shut in. Do you feel lonely, as if there's no one to turn to?",
        advice: "Take a small step to connect with the outside. Even a short hello opens a window in your heart.",
        caution: "Don't decide that \"no one understands me.\" People who would understand if you talked are often closer than you think.",
        action: "Be the first to say hello to someone nearby"
      }
    },
    10: {  // Wheel of Fortune
      up: {
        now: "A time when the tide moves in a big way and chances come around. Chance meetings and events will open the next door.",
        advice: "If something catches your interest, hop on without hesitation. Timing is on your side right now.",
        caution: "Especially when things are going well, don't forget to thank those around you. What goes around comes around.",
        action: "When you're invited, start by saying \"I'll come\""
      },
      rev: {
        now: "A time when the timing is off and things don't go as planned. Have plans kept changing, or have you kept missing each other?",
        advice: "Don't fight the current; use this time to prepare. As long as you're ready to ride the next wave, you'll be fine.",
        caution: "Don't blame everything on luck. There are things you can change, too.",
        action: "Leave one gap of free time in your schedule"
      }
    },
    11: {  // Justice
      up: {
        now: "A time when things settle into a fair and proper balance. What you've faced with sincerity will bring back the results it deserves.",
        advice: "Don't decide on emotion alone; lay out the facts and judge calmly. Hearing both sides will lead you to the best answer.",
        caution: "Don't blame others too much in your wish to make things black and white. Pair what's right with kindness.",
        action: "Check one promise or document you've left vague"
      },
      rev: {
        now: "Your judgment may be a little biased. Are you making excuses, or seeing things in the way that suits you?",
        advice: "Try putting yourself in the other person's shoes. Honestly admitting your own part will untangle even a knotted relationship.",
        caution: "Don't leave loans or promises vague. Keeping a record will give you peace of mind.",
        action: "Listen to one opinion that's the opposite of yours"
      }
    },
    12: {  // The Hanged Man
      up: {
        now: "Even if you can't move as you'd like, there's meaning in it. Precisely because you've stopped, a new view can open up.",
        advice: "Instead of forcing the situation to change, change how you look at it. Seen upside down, a problem can turn into an answer.",
        caution: "Don't let impatience with waiting make you give up. Your patience now is leading somewhere.",
        action: "Think about something from the opposite point of view"
      },
      rev: {
        now: "You may be dragging on with patience that never pays off. Are you thinking, \"If only I put up with it, everything will be fine\"?",
        advice: "Ask whether that patience is really serving anything. If it's pointless, it's time to let it go.",
        caution: "Don't silently endure until you reach your limit. The harder something is to say, the sooner you should say it.",
        action: "Tell someone about one thing you've been putting up with"
      }
    },
    13: {  // Death
      up: {
        now: "A time when one chapter closes and you move on to the next. Endings can be sad, but new buds are waiting beyond them.",
        advice: "Say \"thank you\" to what has passed, and let it go. Something that suits who you are now will fill the space.",
        caution: "Don't cling to what has ended. Keep the wish to go back safely stored away as a memory.",
        action: "Sort out things you no longer use, or old files"
      },
      rev: {
        now: "Even knowing something should end, you may be unable to let go and keep dragging it on. Are you afraid of change?",
        advice: "You don't have to change everything at once. Just drawing one small line will make your heart much lighter.",
        caution: "Don't keep putting it off until \"someday.\" Today's small step is enough to begin.",
        action: "Skip a habit you want to quit, just for today"
      }
    },
    14: {  // Temperance
      up: {
        now: "A time when mind and body come into balance and you gently recover. Different things are blending together just right.",
        advice: "Work hard and rest, both in moderation. Keeping a sustainable pace brings the best results.",
        caution: "Don't fit in so much that your own opinion disappears. A spoonful of honesty makes relationships even better.",
        action: "Drink water often and go to bed early"
      },
      rev: {
        now: "Your daily balance may have slipped a little, and tiredness is building up. Are you leaning too far toward work, or toward play?",
        advice: "Don't cram your schedule; set aside time to rest first. Once your body is in order, your emotional balance will return too.",
        caution: "Don't make important decisions while you're tired. Put recovery first.",
        action: "Drop one plan from today and take it easy"
      }
    },
    15: {  // The Devil
      up: {
        now: "A time when your heart is easily drawn to fun things and things you want. There may be something you know you should stop, but can't.",
        advice: "Desire itself isn't bad. Turned into motivation for your goals, it becomes a great force. Just decide where to draw the line.",
        caution: "Don't let \"just a little more\" keep going. Watch out for spending too much money or time, and staying up too late.",
        action: "Decide on a limit for your treats in advance"
      },
      rev: {
        now: "A time when you can break free from what has held you. A chance to let go of bad habits and tangled ties has arrived.",
        advice: "If there's something you want to quit, now is the perfect time. Draw a small line and you'll feel surprisingly light.",
        caution: "Don't bounce right back to the old ways after breaking free. Have something else fun ready to take its place.",
        action: "Write down one thing you want to quit and declare it"
      }
    },
    16: {  // The Tower
      up: {
        now: "A time when unexpected events shake up your plans and assumptions. It may be a big surprise, but an old foundation crumbling isn't all bad.",
        advice: "Don't force things back the way they were; ask what really mattered. On cleared ground, you can build something sturdier than before.",
        caution: "Don't make big decisions in a panic. Wait a night until your feelings settle before you act.",
        action: "Let go of one thing in your room you don't need"
      },
      rev: {
        now: "You may avoid a big upheaval, but small cracks and worries may be piling up. Is something you've been ignoring starting to bother you?",
        advice: "A chance to act while the problem is still small. The more awkward the talk or tiresome the repair, the lighter you'll feel once it's done.",
        caution: "Don't put it off with \"it's still fine.\" Endure too long, and things tend to collapse all at once later.",
        action: "Send just one message you've been putting off"
      }
    },
    17: {  // The Star
      up: {
        now: "A time when, after a long night, a light of hope finally comes into view. Even without quick results, your wish is surely moving forward.",
        advice: "Put what you want to achieve into words and write it down. Share your dream honestly, and supporters and happy coincidences will gather.",
        caution: "Don't set your ideals so high that you overlook the good things you already have. Count the small steps forward too.",
        action: "Look up at the night sky and make one wish"
      },
      rev: {
        now: "Your confidence may be shaken, and you're tired even of having wishes. But beyond the clouds, the stars are still shining.",
        advice: "Set the big goal aside for now and do just one small thing you can do today. Light comes back when you start by praising yourself for doing it.",
        caution: "Don't compare yourself with others and feel down. The \"I can't do it anyway\" you feel when tired isn't your true voice.",
        action: "Make yourself a warm drink and go to bed early"
      }
    },
    18: {  // The Moon
      up: {
        now: "A time when you can't see clearly ahead, and worries and doubts grow easily. Your imagination may be making things seem bigger than they are.",
        advice: "Rather than fearing what you can't see, check what you can. Dreams and intuition can be important clues too.",
        caution: "Don't judge by rumors or assumptions. Read important contracts and promises once more, carefully.",
        action: "Write down your worries, and next to each, a way to check it"
      },
      rev: {
        now: "A time when the fog slowly lifts. What lies behind your worries, and how others truly feel, are coming into view.",
        advice: "Face what comes into view, one thing at a time. Misunderstandings will unravel cleanly if you talk honestly.",
        caution: "Don't rush just because the sky has cleared. Move forward while checking your footing.",
        action: "Soak up the morning light and take a short walk"
      }
    },
    19: {  // The Sun
      up: {
        now: "A time full of bright energy. Your hard work is recognized, and more and more things make you smile.",
        advice: "Don't hold back your happiness; show it. Your smile lights up everyone around you. Joy grows the more it's shared.",
        caution: "Especially when things go well, don't overpack your schedule. While you're full of energy, set aside time to rest too.",
        action: "Do something you love in a sunny spot"
      },
      rev: {
        now: "A time, like a cloudy day, when it's hard to feel lively. You may have pushed so hard that your energy is running low.",
        advice: "The sun is still shining beyond the clouds. Decide today is a rest day and recharge fully.",
        caution: "Don't force yourself to act cheerful. Until you're back to yourself, taking it slow is fine.",
        action: "Spend a lazy time listening to music you love"
      }
    },
    20: {  // Judgement
      up: {
        now: "A time when something you'd given up on starts moving again. A happy call may come from an old connection or an old dream.",
        advice: "Don't think \"it's too late\"; try once more. Everything you've experienced becomes strength for your next step.",
        caution: "Don't dwell on past failures more than you need to. What matters is what comes next.",
        action: "Send an update to someone you haven't been in touch with for a while"
      },
      rev: {
        now: "You may be pretending not to notice an important call. Are you putting off a decision you need to make?",
        advice: "Listen for the voice you can hear somewhere in your heart. Even a small reply gets frozen time moving again.",
        caution: "Don't let past regrets hold you too tightly. Treasure how you feel now, above all.",
        action: "Settle one decision you've been putting off"
      }
    },
    21: {  // The World
      up: {
        now: "A time when one story comes to a beautiful close. A goal comes true, or something happens that leaves you feeling fulfilled.",
        advice: "Give yourself real praise for all your hard work. Once you've savored the achievement, start imagining where your next journey will take you.",
        caution: "Don't be so satisfied that you forget to be grateful. Share your joy with those who supported you.",
        action: "Hold a small celebration for how far you've come"
      },
      rev: {
        now: "A time when you're just a little way from the goal. Are the finishing touches, or things left undone, on your mind?",
        advice: "Don't rush; finish what's left one by one. Finish carefully to the end, and the joy of completing it will be all the greater.",
        caution: "Don't let your guard down right before the goal. Remember to review and double-check.",
        action: "Make a list of loose ends and finish one"
      }
    }
  };

  // How to read each kind of position. {key} is the card's keyword, {area} the horoscope area
  var POS_TEXT = {
    past:     ["Until now, the power of \"{key}\" seems to have supported you. That experience has become your foundation.",
               "Until now, you may have been carrying feelings of \"{key}.\" It's about time you could let some of them go."],
    present:  ["Right at your center now is \"{key}.\" Making honest use of it is the best way forward.",
               "Right now you're prone to \"{key}.\" Simply noticing it is the first step."],
    future:   ["Ahead, a flow of \"{key}\" seems to be on its way. Get ready to receive it.",
               "Ahead, if you watch out for \"{key},\" you can change the flow yourself."],
    obstacle: ["What stands in your way is \"{key}.\" Even good things can hold you back if taken too far.",
               "What blocks your path is \"{key}.\" Face it head-on and the way will open."],
    mind:     ["In your head, you seem to be aiming for \"{key}.\" Your goal is clear.",
               "In your head, \"{key}\" may be on your mind. If you're overthinking, take a break."],
    heart:    ["Deep in your heart lies a feeling of \"{key}.\" Treasure that feeling.",
               "Deep in your heart, you may be sensing \"{key}.\" Be gentle with yourself."],
    others:   ["The people and the mood around you carry \"{key}.\" They're likely to be on your side.",
               "There's a hint of \"{key}\" around you. Keep a little distance and watch how things go."],
    advice:   ["Keeping \"{key}\" in mind is recommended. That's your best shortcut.",
               "Taking care not to fall into \"{key}\" is your best shortcut."],
    outcome:  ["If you keep going, you're likely to arrive at \"{key}.\"",
               "As things stand, \"{key}\" is likely. But you can still change the flow, starting now."],
    house:    ["In the area of {area}, a tailwind of \"{key}\" is blowing.",
               "In the area of {area}, take care with \"{key}.\""]
  };

  // The four elements (from the astrology: signs take their element; planets Mercury = Air, Moon = Water, Venus = Earth,
  // Jupiter = Fire, Mars = Fire, Sun = Fire, Saturn = Earth). The same order as js/details.js
  var ELEMENT = ["Air", "Air", "Water", "Earth", "Fire", "Earth", "Air", "Water", "Fire", "Earth", "Fire", "Air",
    "Water", "Water", "Fire", "Earth", "Fire", "Air", "Water", "Fire", "Fire", "Earth"];
  var ELEMENT_TEXT = {
    "Fire": "Lots of Fire cards. A time of passion and action. When in doubt, start by moving.",
    "Water": "Lots of Water cards. Feelings and connections with others are the theme. Treasure your heart's voice.",
    "Air": "Lots of Air cards. Thoughts, words and information are the key. Talking things over and looking things up are lucky.",
    "Earth": "Lots of Earth cards. A time to tend the foundations: money, body and daily life. Steady your footing."
  };

  function fill(t, key, area) { return t.replace("{key}", key).replace("{area}", area || ""); }

  window.Reading = {
    has: function (i) { return !!DETAILS[i]; },
    element: function (i) { return ELEMENT[i]; },

    // How to read the position (empty if the type is missing or unknown)
    posLine: function (type, card, rev, area) {
      var t = POS_TEXT[type];
      if (!t) return "";
      return '<p class="r-posline">' + fill(t[rev ? 1 : 0], rev ? card.rev.key : card.up.key, area) + "</p>";
    },

    // The detailed reading. open=false folds it under "Read more"
    detailHTML: function (i, rev, open) {
      var d = DETAILS[i];
      if (!d) return "";
      d = d[rev ? "rev" : "up"];
      var body = '<dl class="r-detail">' +
        "<dt>Right now</dt><dd>" + d.now + "</dd>" +
        "<dt>Advice</dt><dd>" + d.advice + "</dd>" +
        "<dt>Be careful</dt><dd>" + d.caution + "</dd>" +
        '<dt>Lucky action</dt><dd class="r-lucky">' + d.action + "</dd></dl>";
      return open ? body : '<details class="r-more"><summary>Read more</summary>' + body + "</details>";
    },

    // Summary: the balance of the four elements. picks = [{i, rev}, ...]
    elementSummary: function (picks) {
      var n = { "Fire": 0, "Water": 0, "Air": 0, "Earth": 0 };
      picks.forEach(function (d) { n[ELEMENT[d.i]]++; });
      var order = Object.keys(n).sort(function (a, b) { return n[b] - n[a]; });
      var counts = order.map(function (e) { return e + " " + n[e]; }).join(", ");
      var top = order[0];
      var text = (picks.length >= 3 && n[top] / picks.length >= 0.4 && n[top] > n[order[1]]) ? ELEMENT_TEXT[top] :
        "The four elements are nicely mixed: a well-balanced spread. You can move forward from many angles without leaning on just one.";
      var missing = order.filter(function (e) { return n[e] === 0; });
      if (picks.length >= 5 && missing.length === 1) {
        text += " " + { "Fire": "There's no Fire at all, so warm up your motivation little by little.", "Water": "There's no Water at all, so don't forget to give your feelings a rest.",
          "Air": "There's no Air at all, so don't keep things to yourself; put them into words.", "Earth": "There's no Earth at all, so check your plans and budget once." }[missing[0]];
      }
      return "<p><b>Four elements</b> (" + counts + ")  " + text + "</p>";
    },

    // Summary: the flow (compares the orientation of the cards in an earlier position a and a later position b)
    flowSummary: function (a, b, labelA, labelB) {
      var t = !a.rev && !b.rev ? "The wind stays at your back. Keep nurturing this good flow just as it is." :
        a.rev && !b.rev ? "Things are turning for the better. Your efforts now are likely to bear fruit." :
        !a.rev && b.rev ? "A bit of a headwind may rise. While things are going well, steady your footing." :
        "Things call for care for a while. Don't rush; take things one at a time and you'll be fine.";
      return "<p><b>The flow</b>  From " + labelA + " to " + labelB + ": " + t + "</p>";
    }
  };
})();
