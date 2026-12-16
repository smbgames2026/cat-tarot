// Cat Tarot: the cards and their characters (English). Written for this site; the Japanese original is js/cards.js.
// Keep the same order and fields as js/cards.js. "en" is left empty (the English name is already "name").
window.CARDS = [
  {
    no: "0", name: "The Fool", en: "", cat: "the traveling hero cat", hero: true,
    look: "Pale silver-gray, almost without markings. A white stripe down the middle of the face, a white chest and belly, and gray-blue eyes.",
    nature: "Fearless and easygoing, and loves to travel. Getting lost is no big deal.",
    likes: "Roads never taken, the gold medal around the neck",
    say: "I'm off!",
    up: { key: "Beginnings · Freedom · Traveling light", text: "I'm the Fool. Let's set off down a road we've never seen, tail held high. Not fully prepared? That's fine. We can gather what we need along the way. Today, trust the part of you that says, \"I want to try.\"" },
    rev: { key: "Carelessness · Watch your step", text: "When I get excited and dash off, I often trip. Before you head out, check just one thing in your bag. That alone makes the journey so much more fun." }
  },
  {
    no: "I", name: "The Magician", en: "", cat: "the black cat",
    look: "Jet black from nose to tail, with golden eyes and a slender build.",
    nature: "Clever with paws and words. Answers every request with \"Leave it to me!\"",
    likes: "A golden wand, anything that sparkles",
    say: "Leave it to me!",
    up: { key: "Power to begin · Ingenuity · Talent", text: "I'm the Magician. Everything you need is already in your paws. All that's left is one wave of the wand. Start with something small, right now." },
    rev: { key: "Spinning your wheels · Mere show", text: "Some days, nothing comes out no matter how you wave the wand. Rather than trying to look impressive, polish one trick with care. The secret behind every magic trick is plain, steady practice." }
  },
  {
    no: "II", name: "The High Priestess", en: "", cat: "the Russian Blue",
    look: "Bluish-gray fur with a white chest and green eyes. Slim and delicate.",
    nature: "A quiet bookworm. Says little, but notices everything.",
    likes: "Scrolls, moonlight",
    say: "I see.",
    up: { key: "Intuition · Stillness · Learning", text: "I'm the High Priestess. The answer isn't out there; it's inside you. Step away from the noise for a while and listen quietly. Your heart already knows." },
    rev: { key: "Overthinking · Secrets", text: "Have you been reading so many scrolls that you've missed what's right in front of you? Don't settle everything inside your head. Sometimes, talk to someone. Putting it into words can untangle the knot." }
  },
  {
    no: "III", name: "The Empress", en: "", cat: "the white Persian",
    look: "Long creamy-white fur, blue-green eyes, a flat face and a fluffy tail.",
    nature: "Generous and caring. Wants to invite everyone onto her cushion.",
    likes: "A crown of roses, soft cushions",
    say: "Thank you!",
    up: { key: "Abundance · Kindness · Harvest", text: "I'm the Empress. Today is a day to spoil yourself. Eat something delicious and rest somewhere soft. Kindness grows best from a heart that feels full." },
    rev: { key: "Too much indulgence · Standing still", text: "Is the cushion so comfy that you can't get up? Rest is important. But if you move just a little, your rest will feel even better." }
  },
  {
    no: "IV", name: "The Emperor", en: "", cat: "the Maine Coon",
    look: "A big brown tabby with a long ruff on the chest, tufted ear tips, and green-gold eyes.",
    nature: "A steady, dependable boss. Keeps every promise he makes.",
    likes: "A small crown, a golden throne",
    say: "Understood.",
    up: { key: "Decision · Stability · Responsibility", text: "I am the Emperor. When in doubt, first strengthen your foundation. Make a plan and keep your decisions one by one. That steady effort becomes a throne that never wobbles." },
    rev: { key: "Stubbornness · Carrying it all alone", text: "Sit on the throne too long and your shoulders get stiff. You need not decide everything alone. Listen to those around you, and the crown will feel a little lighter." }
  },
  {
    no: "V", name: "The Hierophant", en: "", cat: "the Scottish Fold",
    look: "Solid cream fur, a round face and amber eyes.",
    nature: "A gentle advisor who greets everything with \"Sounds good!\"",
    likes: "A golden miter, a white stole",
    say: "Sounds good!",
    up: { key: "Teaching · Trust · Advice", text: "I'm the Hierophant. When you're stuck, ask someone with experience. Old ways often have good reasons behind them. An open mind that's willing to learn will clear your path." },
    rev: { key: "Bound by rules", text: "Are the \"shoulds\" squeezing you too tight? Teachings are signposts, not chains. It's fine to mix in a little of your own way of doing things." }
  },
  {
    no: "VI", name: "The Lovers", en: "", cat: "the two Ragdolls",
    look: "One is a seal point with a dark brown face, ears and paws; the other is creamy white. Both have long fur and blue eyes.",
    nature: "Inseparable best friends who say hello by touching noses.",
    likes: "Little hearts, each other",
    say: "Love you!",
    up: { key: "Connection · Choice · A fluttering heart", text: "We're the Lovers. It's a time when hearts meet. If you have to choose, choose the one you truly love. That feeling is the best signpost of all." },
    rev: { key: "Missed signals · Wavering", text: "Some days you want to touch noses, but you end up looking away. Feelings don't get across unless you say them. Try asking just one question: \"What do you think?\"" }
  },
  {
    no: "VII", name: "The Chariot", en: "", cat: "the Bengal",
    look: "Golden coat with black leopard spots and yellow-green eyes. Muscular and supple.",
    nature: "A competitive speedster who can't stand sitting still.",
    likes: "Running at full speed",
    say: "On my way!",
    up: { key: "Moving forward · Momentum · Victory", text: "I'm the Chariot! Once you see your goal, race straight for it! Leave your doubts behind and your feet will feel lighter and lighter. Today, momentum is on your side." },
    rev: { key: "Running wild · Losing direction", text: "Running so fast you've lost track of where you're going? Stop for a moment and check your destination. Stopping is part of the art of running, too." }
  },
  {
    no: "VIII", name: "Strength", en: "", cat: "the orange tabby",
    look: "Orange stripes with a cream belly. Round and chubby.",
    nature: "A gentle strongman whose favorite thing is a lion's mane.",
    likes: "A curly mane, naps",
    say: "I'll do my best!",
    up: { key: "Gentle strength · Patience", text: "I'm Strength. True strength isn't roaring. It's being able to wait. Keep going gently, without rushing. You have real strength inside you." },
    rev: { key: "Losing confidence · Pushing too hard", text: "Even wearing a mane, some days are scary. You don't have to act tough. Telling yourself \"that's enough for today\" is a fine kind of strength too." }
  },
  {
    no: "IX", name: "The Hermit", en: "", cat: "the Siamese",
    look: "A cream body with dark brown points on the face, ears and paws, and vivid blue eyes.",
    nature: "A thinker who loves time alone, but is kind to any cat who comes to visit.",
    likes: "A gray hooded cloak, a small lantern",
    say: "Staying in.",
    up: { key: "Reflection · Time alone · Seeking", text: "I'm the Hermit. Now and then, dim the lights and make time to think on your own. Some things can only be seen in a quiet place." },
    rev: { key: "Shutting yourself away", text: "Wrapped up in your cloak, are you starting to miss the outside world? Take your lantern and go for a short walk. Someone's light may be waiting for you." }
  },
  {
    no: "X", name: "Wheel of Fortune", en: "", cat: "the calico",
    look: "White with brown and black patches; one side of the face is black.",
    nature: "An optimist who laughs \"It'll work out!\" whatever happens.",
    likes: "Spinning the golden wheel round and round",
    say: "It'll work out!",
    up: { key: "Turning point · Good timing · Luck", text: "I'm the Wheel of Fortune. The wheel turns, and so does the tide. When a chance falls into your lap, hop on! Good timing will give you a push." },
    rev: { key: "Bad timing", text: "Looks like the wheel is a little stuck. If things aren't going well, it may be the timing, not you. Wait without fretting, and it will start turning again." }
  },
  {
    no: "XI", name: "Justice", en: "", cat: "the golden-eyed white cat",
    look: "Pure white all over without a single patch, and golden eyes.",
    nature: "Serious and fair. Always hears both sides.",
    likes: "A big golden scale",
    say: "Fair point.",
    up: { key: "Fairness · Balance · Honesty", text: "I am Justice. Calmly compare both sides of the scale. What you choose honestly will surely come back to you in kind." },
    rev: { key: "Bias · Excuses", text: "Is your scale tipping to one side? Be a little fairer, both to yourself and to others. Facing what you've been pretending not to see will lighten your heart." }
  },
  {
    no: "XII", name: "The Hanged Man", en: "", cat: "the Munchkin",
    look: "Creamy white with pale brown patches. Short legs.",
    nature: "Patient and laid-back. Enjoys the upside-down view.",
    likes: "A branch that's just right for hanging from",
    say: "I'll wait…",
    up: { key: "Waiting · A new point of view", text: "I'm the Hanged Man. When you can't move, it's a chance to see the world upside down. Look from a different angle, and an answer may fall right into your paws." },
    rev: { key: "Pointless endurance", text: "I've been hanging so long, all the blood went to my head. If there's no longer any point in waiting, it's okay to climb down. Letting go takes courage too." }
  },
  {
    no: "XIII", name: "Death", en: "", cat: "the Sphynx",
    look: "Hairless pink skin with wrinkles, big ears and blue eyes. Slender.",
    nature: "Looks scary, but is actually lonely and tender-hearted.",
    likes: "A black hooded cloak, a small silver scythe",
    say: "It's over…",
    up: { key: "Endings · Ending and beginning", text: "I'm Death. Don't be afraid. It's just one season coming to an end. Say \"thank you\" to the old, and new buds will sprout in its place." },
    rev: { key: "Can't let go · Dragging on", text: "Do you want to end it, but can't quite let go? You don't have to rush. But tidying up little by little will make room in your heart, and you'll feel lighter." }
  },
  {
    no: "XIV", name: "Temperance", en: "", cat: "the Somali",
    look: "White with reddish-brown patches and a bushy tail.",
    nature: "Thoughtful and attentive. Makes wonderful tea.",
    likes: "Two golden teacups",
    say: "You worked hard!",
    up: { key: "Harmony · Moderation · Recovery", text: "I'm Temperance. Let's pour the tea into two cups, just the right amount in each. Don't overdo it, don't slack off. A gentle balance sets both heart and body right." },
    rev: { key: "Imbalance · Fatigue", text: "Is only one cup overflowing? Too much work or too much play, either one wears you out. Today, take a breather with something warm to drink." }
  },
  {
    no: "XV", name: "The Devil", en: "", cat: "the Devon Rex",
    look: "A golden-brown tabby with very large ears and big brownish-amber eyes.",
    nature: "A mischievous sweet tooth who keeps a secret stash of treats.",
    likes: "Fish treats, tiny golden horns",
    say: "Just a little…",
    up: { key: "Temptation · Attachment · Desire", text: "I'm the Devil. Has \"just a little more\" turned into \"I can't stop\"? Having fun isn't bad. But check now and then that it isn't tying you down." },
    rev: { key: "Release · Time to quit", text: "Looks like it's time to quietly close the treat bag. Today you can simply walk away from what you couldn't stop. Give yourself some praise." }
  },
  {
    no: "XVI", name: "The Tower", en: "", cat: "the Norwegian Forest Cat",
    look: "Creamy white with pale brown stripes and very long fur. Dark brown eyes. Big and fluffy.",
    nature: "A big cat who startles easily, and looks even bigger when its fur stands on end.",
    likes: "Quiet places (not a fan of thunder)",
    say: "Wait, what!?",
    up: { key: "Sudden change · Awakening", text: "I'm the Tower. Even if something startling happens, don't panic. Old assumptions crumble so you can see what's really true. Even if your fur stands on end, it always settles back down." },
    rev: { key: "Small tremors · Early signs", text: "Not a big thunderclap, just a little rumbling in the distance. Fix whatever has been bothering you while you can. A little care early on keeps the tower standing tall." }
  },
  {
    no: "XVII", name: "The Star", en: "", cat: "the chubby blue-eyed white cat",
    look: "Creamy white fur and blue eyes. Round and chubby.",
    nature: "A dreamy expert at making wishes, who gazes at the night sky every evening.",
    likes: "Stars, nights spent waiting for a shooting star",
    say: "It'll be okay.",
    up: { key: "Hope · Wishes · Healing", text: "I'm the Star. Your wish has truly reached the sky. Even a small light will brighten your path, as long as you don't give up. It'll be okay." },
    rev: { key: "Almost giving up · Low confidence", text: "Some nights, clouds hide the stars. But even when you can't see them, the stars haven't disappeared. Go to bed early tonight, and look up at the sky again tomorrow." }
  },
  {
    no: "XVIII", name: "The Moon", en: "", cat: "the tortoiseshell",
    look: "Mottled black and brown. Often found fast asleep inside the crescent moon.",
    nature: "Good at strolling through dreams. A bit moody.",
    likes: "A crescent-moon bed",
    say: "Good night.",
    up: { key: "Unease · Uncertainty · Dreams", text: "I'm the Moon. It's a time when you can't see ahead and your heart feels restless. On a night road, there's no need to hurry. Decide the unclear things once it's light again." },
    rev: { key: "The fog lifts", text: "What felt hazy is slowly coming into view. The thing you feared often turns out to be just a shadow. Dawn is almost here." }
  },
  {
    no: "XIX", name: "The Sun", en: "", cat: "the Abyssinian",
    look: "Reddish-orange fur and big ears. Slender.",
    nature: "A cheerful soul who loves mornings and greets everyone.",
    likes: "Sunbathing, the golden sun",
    say: "Good morning!",
    up: { key: "Success · Joy · Energy", text: "I'm the Sun. Good morning! Today is your day to shine. Laugh out loud and share the fun with others. Warm light brightens everyone around you." },
    rev: { key: "A break · A cloudy day", text: "Looks a little cloudy today. When the light is weak, you don't have to force a smile. Above the clouds, the sun is always shining." }
  },
  {
    no: "XX", name: "Judgement", en: "", cat: "the brown tabby",
    look: "Brown stripes with a white muzzle.",
    nature: "The group's organizer and announcer, who calls everyone together with a trumpet.",
    likes: "A golden trumpet",
    say: "Everyone, gather round!",
    up: { key: "Revival · A calling · A fresh start", text: "I'm Judgement. When you hear the trumpet, it's time to rise once more. Reach out again, with fresh feelings, for something you once gave up on." },
    rev: { key: "Hesitation · Pretending not to hear", text: "The trumpet is sounding. Are you covering your ears? It's fine if you're not ready yet. Just answering the call will make your next step easier." }
  },
  {
    no: "XXI", name: "The World", en: "", cat: "the traveling hero cat", hero: true,
    look: "The hero cat, home from the journey, dancing inside a laurel wreath wrapped in a golden ribbon.",
    nature: "A little more grown-up after the journey, but just as curious as ever.",
    likes: "The 21 friends met along the way",
    say: "Congratulations!",
    up: { key: "Completion · Achievement · Happiness", text: "I'm the World. The long journey has come full circle. Congratulations on making it this far! Savor this feeling of fulfillment, then set out on your next journey." },
    rev: { key: "Almost there · Unfinished business", text: "The goal is right in front of you. But it seems one last finishing touch remains. Don't rush. Pick up what you left behind, then come into the circle." }
  }
];

// Three-card positions
window.SPREAD = [
  { label: "Past", note: "You until now", type: "past" },
  { label: "Present", note: "You right now", type: "present" },
  { label: "Future", note: "You from here on", type: "future" }
];
