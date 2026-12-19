// Grand Reading (en/reading/) data in English. Written for this site; the Japanese original is js/spreads.js.
// Positions are the card centers in % of the board's width and height; rot rotates the card. Keep them equal to js/spreads.js.

window.THEMES = [
  { id: "all", label: "Overall", lead: "The overall flow of your life right now" },
  { id: "love", label: "Love", lead: "Romance and the person you like" },
  { id: "work", label: "Work & Study", lead: "Work, study and goals" },
  { id: "people", label: "Relationships", lead: "Friends, family and the people around you" },
  { id: "money", label: "Money", lead: "Income, shopping and savings" }
];

window.SPREADS = [
  {
    id: "celtic", name: "Celtic Cross", count: 10, ar: "1 / .95", cw: 12,
    lead: "Ten cards for a deep look, from the root of a worry to where it leads",
    pos: [
      { label: "Present", note: "Your current situation", x: 32, y: 50, type: "present" },
      { label: "Obstacle", note: "What stands in your way", x: 32, y: 50, rot: 90, type: "obstacle" },
      { label: "Conscious mind", note: "What you're thinking · your goal", x: 32, y: 15, type: "mind" },
      { label: "Subconscious", note: "Your true feelings, deep inside", x: 32, y: 85, type: "heart" },
      { label: "Past", note: "How you got here", x: 10, y: 50, type: "past" },
      { label: "Near future", note: "What's likely to happen next", x: 54, y: 50, type: "future" },
      { label: "Yourself", note: "Your position and attitude", x: 84, y: 87, type: "present" },
      { label: "Surroundings", note: "The people and environment around you", x: 84, y: 62, type: "others" },
      { label: "Hopes & fears", note: "What you wish for · what you fear", x: 84, y: 37, type: "heart" },
      { label: "Final outcome", note: "Where this path leads", x: 84, y: 12, type: "outcome" }
    ]
  },
  {
    id: "hexagram", name: "Hexagram", count: 7, ar: "1 / 1.12", cw: 13,
    lead: "A six-pointed star for reading a relationship and where feelings are heading",
    pos: [
      { label: "Past", note: "The story so far (yours or the situation's)", x: 50, y: 10, type: "past" },
      { label: "Present", note: "How things stand now", x: 82, y: 66, type: "present" },
      { label: "Future", note: "The flow from here on", x: 18, y: 66, type: "future" },
      { label: "Advice", note: "What you can do", x: 50, y: 90, type: "advice" },
      { label: "Them & others", note: "How the other person and those around feel", x: 82, y: 34, type: "others" },
      { label: "Your feelings", note: "Your true feelings", x: 18, y: 34, type: "heart" },
      { label: "Final outcome", note: "Where this path leads", x: 50, y: 50, type: "outcome" }
    ]
  },
  {
    id: "horoscope", name: "Twelve Houses", count: 12, ar: "1 / 1", cw: 10.5,
    lead: "Twelve astrological houses, for reading each area of your life",
    pos: [
      { label: "1st House · Self", area: "Self", note: "Personality · first impressions · body" },
      { label: "2nd House · Money", area: "Money", note: "Income · belongings · values" },
      { label: "3rd House · Learning", area: "Learning", note: "Study · communication · people nearby" },
      { label: "4th House · Home", area: "Home", note: "Family · where you live · your emotional roots" },
      { label: "5th House · Love & Fun", area: "Love & Fun", note: "Romance · hobbies · play · creativity" },
      { label: "6th House · Duties & Health", area: "Duties & Health", note: "Daily work · health · habits" },
      { label: "7th House · Partners", area: "Partners", note: "Lovers · marriage · one-on-one bonds" },
      { label: "8th House · Bonds", area: "Bonds", note: "What you share · deep ties" },
      { label: "9th House · Horizons", area: "Horizons", note: "Travel · higher learning · outlook on life" },
      { label: "10th House · Career", area: "Career", note: "Your standing at work · ambitions" },
      { label: "11th House · Friends", area: "Friends", note: "Friends · dreams for the future" },
      { label: "12th House · Inner self", area: "Inner self", note: "Rest · hidden worries" }
    ]
  },
  {
    id: "choice", name: "Two Choices", count: 5, ar: "1 / .82", cw: 14, choice: true,
    lead: "When you're torn between A and B, compare where each one leads",
    pos: [
      { label: "Present", note: "You right now", x: 50, y: 80, type: "present" },
      { label: "A: near future", note: "The flow if you choose A", x: 22, y: 50, type: "future" },
      { label: "B: near future", note: "The flow if you choose B", x: 78, y: 50, type: "future" },
      { label: "A: outcome", note: "Where A leads", x: 22, y: 18, type: "outcome" },
      { label: "B: outcome", note: "Where B leads", x: 78, y: 18, type: "outcome" }
    ]
  }
];

// Horoscope: the 1st House sits on the left (just below 9 o'clock), and the rest go counterclockwise
(function () {
  var h = window.SPREADS[2];
  h.pos.forEach(function (p, k) {
    var a = (195 + 30 * k) * Math.PI / 180;
    p.type = "house";
    p.x = 50 + 40 * Math.cos(a);
    p.y = 50 - 40 * Math.sin(a);
  });
})();

// Major Arcana and astrology (the widely used correspondences set out by a 19th-century British occult order)
window.ASTRO = ["Air (Uranus)", "Mercury", "Moon", "Venus", "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Jupiter", "Libra", "Water (Neptune)", "Scorpio", "Sagittarius", "Capricorn", "Mars", "Aquarius", "Pisces", "Sun", "Fire (Pluto)", "Saturn"];

// One line per theme [upright, reversed]. "Overall" uses the card text alone
window.THEME_LINES = [
  { // 0 The Fool
    love: ["Say hello without overthinking it. A new encounter is in the air.", "Rushing in on impulse may backfire. Match the other person's pace."],
    work: ["Raise your hand for something new. Curiosity beats experience here.", "Jumping in without a plan gets you lost. Try a small test first."],
    people: ["Relax your shoulders and your circle will widen naturally.", "A careless word may be misunderstood. Choose your phrasing a little more carefully."],
    money: ["Spending on a small adventure brings back a good experience.", "Watch out for impulse buys. Leave it in the cart overnight."]
  },
  { // 1 The Magician
    love: ["Take the first step and things will move. Put your feelings into words.", "Don't lean too hard on games and tactics. Honesty is the best magic."],
    work: ["You have what you need. Shape something with the tools at hand.", "Being good at many things, you may spread yourself thin. Focus on one."],
    people: ["A day to brighten the room and bring people together. You can lead the conversation.", "Smooth talk falls flat today. Things go better when you listen."],
    money: ["With a little ingenuity, ideas for earning or saving take shape.", "If it sounds too good to be true, it may be. Check the numbers."]
  },
  { // 2 The High Priestess
    love: ["Don't rush; really look at the other person. Quiet trust is growing.", "Overthinking may close your heart. Show a little of how you really feel."],
    work: ["Good for studying or working toward a qualification. Deepen your knowledge.", "Chasing perfection may freeze you. Hand it in at seventy percent."],
    people: ["Good listening earns trust. Keep secrets safe.", "Keeping too much distance may seem cold. Offer a smile."],
    money: ["Keeping records reveals waste. Calm judgment pays off.", "Anxiety may make you too tight-fisted. Spend properly on what you need."]
  },
  { // 3 The Empress
    love: ["Your lovable side is shining. Enjoy dressing up.", "Careful of giving too much or spoiling too much. Cherish yourself too."],
    work: ["Ideas bear fruit easily. A comfortable workspace also pays off.", "It's easy to settle into comfort. Set a deadline."],
    people: ["Your hospitality is appreciated. Helping others grow suits you.", "Fussing too much may smother people. Watching over them is love too."],
    money: ["Abundance comes your way. Spend in ways that nourish your heart.", "Watch out for too many rewards. Rethink what \"enough\" means."]
  },
  { // 4 The Emperor
    love: ["Your reliability is your charm. Time to make the relationship clear.", "You may want to control the other person. Don't force things."],
    work: ["A leadership role comes your way. Proceed step by step, with clear logic.", "Pushing too hard may cause pushback. Listen to those around you."],
    people: ["More people rely on you. Keeping promises builds trust.", "Waving your rightness around may isolate you. Soften how you say things."],
    money: ["Careful planning pays off. Set long-term goals.", "Beware of spending to show off. Set a budget you'll stick to."]
  },
  { // 5 The Hierophant
    love: ["Your sincerity comes across. Introductions through friends are lucky.", "Don't let convention or what people think bind you. Your own way as a couple is fine."],
    work: ["Advice from seniors or teachers helps. Stick to the basics.", "Clinging to old methods. Try a new approach as well."],
    people: ["You're trusted as an advisor. Good manners create good ties.", "You may sound preachy. Listen to the other person first."],
    money: ["Sensible choices bring peace of mind. Find someone you can trust to consult.", "Easily swayed by others' opinions. Do your own research too."]
  },
  { // 6 The Lovers
    love: ["A heart-fluttering meeting or step forward. Trust your intuition when choosing.", "Your feelings waver and you can't decide. What truly matters to you?"],
    work: ["The choice that feels fun is the right one. Your team clicks.", "Indecision keeps you putting it off. Set a deadline and choose."],
    people: ["You're blessed with like-minded friends. Conversations flow.", "Trying to please everyone wears you out. You don't need everyone to like you."],
    money: ["Spending on things you love brings happiness.", "Easily tempted. Separate what you want from what you need."]
  },
  { // 7 The Chariot
    love: ["Make your move without hesitation. Momentum moves romance.", "Your feelings race ahead and leave them behind. Match your pace."],
    work: ["Time to charge toward your goal. Go for it.", "You're spinning your wheels and tiring out. Recheck your direction."],
    people: ["You can lead others forward. Show it through action.", "Too much rivalry may cause clashes. Choose cooperation over winning."],
    money: ["Set a target amount and you'll reach it. Effort brings results.", "Beware of big purchases made in a rush. Slow down and compare."]
  },
  { // 8 Strength
    love: ["Kindness and patience open hearts. Stay close without rushing.", "Holding back too much may lead to an outburst. Share small complaints early."],
    work: ["Perseverance pays off. Even difficult people come around.", "You may lose confidence. Count what you've accomplished."],
    people: ["Your big heart earns trust. Meet things with a smile.", "Emotions run high. Take a breath before you speak."],
    money: ["Steady saving, little by little, becomes your strength.", "Watch out for stress shopping. Find another way to unwind."]
  },
  { // 9 The Hermit
    love: ["Sort out your feelings in time alone. You'll see what you truly want.", "You may retreat into your shell. Take one small step outside."],
    work: ["Time to deepen your expertise. Good for research and investigation.", "You're carrying too much alone. Ask for advice early."],
    people: ["A few close, deep friendships feel best.", "It's easy to become isolated. Send a casual message to someone."],
    money: ["You can tell what you truly need. Simplicity brings luck.", "Being too frugal may cost you opportunities. Know when to spend."]
  },
  { // 10 Wheel of Fortune
    love: ["The tide is turning. Watch for chance reunions or meetings.", "Timing tends to be off. Waiting is a strategy for now."],
    work: ["Opportunity comes around. Grab it without hesitation.", "Plans keep changing. Stay flexible and wait for the tide."],
    people: ["A time when connections link up. Enjoy the twists of fate.", "Miscommunication is likely. Check in often."],
    money: ["A sign of unexpected income or luck. Go with the flow.", "Avoid leaving spending to luck. Be careful until the waves calm down."]
  },
  { // 11 Justice
    love: ["You can build an equal relationship. Honest talks are lucky.", "Asking too much makes things unfair. Look at yourself too."],
    work: ["You'll be judged fairly. Make decisions that are well reasoned.", "Your judgment may be biased. Hear both sides."],
    people: ["You can be a calm mediator. Value promises and rules.", "Insisting on black and white creates friction. Accept some gray."],
    money: ["Income and spending balance out. Handle contracts with care.", "Beware of trouble over loans. Put things in writing."]
  },
  { // 12 The Hanged Man
    love: ["Now is a time to wait. Imagine their side and you'll see something new.", "Are you enduring something that never pays off? Time to rethink."],
    work: ["Even without quick results, your effort now isn't wasted.", "Frustrated by stagnation. Try looking at it from a new angle."],
    people: ["Stepping back improves the relationship.", "Feeling like you always get the short end? Talk honestly."],
    money: ["Spend with the future in mind rather than short-term gain.", "Expenses that tie you down may continue. Review your fixed costs."]
  },
  { // 13 Death
    love: ["One relationship reaches a turning point and changes into a new form.", "Clinging to what's over. Letting go will lighten you."],
    work: ["Time for a big change in how you work. Clear out the old.", "Fear of change makes you procrastinate. Start small."],
    people: ["Ties that don't fit drift apart, and new ones come in.", "Tired of relationships kept out of habit. It's okay to keep some distance."],
    money: ["Sorting out unneeded subscriptions and habits changes the flow.", "Old expenses you haven't reviewed. Cancel one today."]
  },
  { // 14 Temperance
    love: ["Hearts meet gently. Meeting halfway is the key.", "Your emotional balance may slip. Time alone matters too."],
    work: ["You shine as a coordinator. Keep a sustainable pace.", "Work and rest are out of balance. Get some rest."],
    people: ["You can bring different opinions together.", "Forcing yourself to fit in is tiring. Add a spoonful of your own opinion."],
    money: ["Income and spending come into balance.", "Watch for scattered spending. Divide your budget and manage it."]
  },
  { // 15 The Devil
    love: ["A strong mutual attraction. Just don't get too carried away.", "A chance to break free of attachment. Get yourself back."],
    work: ["Desire can fuel your effort. Just don't overdo it.", "A chance to break a bad habit. Draw a line."],
    people: ["Lots of sweet invitations. Have the courage to say no.", "Old obligations loosen, and relationships feel easy again."],
    money: ["Fun spending tends to pile up. Keep moderation in mind.", "A chance to break the habit of overspending. Try tracking where it goes."]
  },
  { // 16 The Tower
    love: ["An unexpected turn of events. Even if surprised, stay true to your feelings.", "A hint of small trouble. Talk early and it won't become a big deal."],
    work: ["Unplanned events are likely. A chance to rethink your foundation.", "You can spot problems early. Don't ignore them; act now."],
    people: ["Honest feelings collide and the relationship changes. After the rain, the ground hardens.", "Careful not to say too much. If things get awkward, apologize early."],
    money: ["A sudden expense may come up. Keep some savings on hand.", "Pass on risky purchases or investments."]
  },
  { // 17 The Star
    love: ["Hope is in sight. Picture your ideal relationship.", "Ideals set too high may make you miss the happiness in front of you."],
    work: ["You can move positively toward your dream. Write down your goals.", "Your confidence may waver. Build up small successes."],
    people: ["Your honest goodwill comes across. A new connection is in the air.", "Expecting too much leads to disappointment. Others have their reasons too."],
    money: ["Saving for the future or spending on learning is lucky.", "Check what your dream costs. Fit your plan to reality."]
  },
  { // 18 The Moon
    love: ["Your feelings sway. Wait a little before seeking answers.", "The haze is lifting. You'll start to see how they really feel."],
    work: ["Information is unclear. Double-check and proceed with care.", "The source of your worry becomes clear. Tackle it one piece at a time."],
    people: ["Beware of rumors and assumptions. Asking directly is best.", "Signs that a misunderstanding will clear up. Talk frankly."],
    money: ["Read contracts and terms carefully. Don't decide on gut feeling alone.", "Hidden expenses come to light. Sort them out now."]
  },
  { // 19 The Sun
    love: ["Bright, joyful luck in love. Say how you feel, straight out.", "There's fun, but things spin a little. Relax your shoulders."],
    work: ["Your results are recognized and praised. Stand tall.", "Overeager and a bit worn out. Rest is part of the job."],
    people: ["Your smile draws people in. Happy gatherings are lucky.", "Getting too carried away may make you stand out. Read the room."],
    money: ["Happy income or a good deal is coming. Sharing brings even more luck.", "Feeling generous may lead to overspending."]
  },
  { // 20 Judgement
    love: ["A chance to get back together, or to face each other once more.", "Old regrets may hold you back. Treasure how you feel now."],
    work: ["News that your hard work has paid off.", "You may miss the moment to decide. Listen for the call."],
    people: ["Reuniting with an old friend gives you strength.", "Still holding a grudge. Forgiving will set you free."],
    money: ["Money or things you'd forgotten come in handy. Take another look.", "Look back so you don't repeat the same mistake."]
  },
  { // 21 The World
    love: ["A fulfilling relationship. Set a new goal together.", "One more step and it will take shape. Don't give up now."],
    work: ["A project reaches completion. Savor the sense of achievement.", "The finishing touches may get sloppy. Check carefully at the end."],
    people: ["Your world widens through new connections. Ties with faraway people are lucky.", "Things feel a bit stale. Bring up a new topic."],
    money: ["Goal reached. Plan for your next treat.", "You're almost at your goal. Don't let your guard down now."]
  }
];
