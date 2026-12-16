// 12星座占い: 誕生日から星座を出し、日付から今日の運勢とランキングを決める（サーバーなし。同じ日はだれが見ても同じ）。
// 星座のデータ window.SIGNS はページの中（tools/web_horoscope.py が書く）。カードの文は window.CARDS。
(function () {
  "use strict";
  var S = window.Site, T = S.t, esc = S.esc, $ = S.$;
  var SIGNS = window.SIGNS, CARDS = window.CARDS;
  var NATAL = document.body.dataset.natal || "";   // ネイタルチャートのページ（あるときだけ案内する）

  // ---- 日付から決まる乱数 ------------------------------------------------------------
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {   // mulberry32
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var now = new Date();
  var DAY = now.getFullYear() + "-" + (now.getMonth() + 1) + "-" + now.getDate();

  // ---- 今日のことば（すべてこのサイトのために書いたもの） -------------------------------------
  var MSG = {
    top: [
      T("流れに乗れる日。思いついたことは、今日のうちに形にしてみて。", "The tide is with you. Whatever pops into your head, give it shape today."),
      T("うれしい知らせが届きそう。笑顔でいると、運がもっと寄ってきます。", "Good news may be on its way. Keep smiling, and even more luck will come running."),
      T("いつもより一歩先へ。迷っていたことに、思いきって手をのばして。", "Go one step further than usual. Reach out for the thing you've been hesitating over."),
      T("人との縁が光る日。久しぶりの相手に連絡すると、いい話につながるかも。", "A day when connections shine. Reach out to someone you haven't talked to in a while; it could lead somewhere good.")
    ],
    mid: [
      T("おだやかに過ごせる日。いつもの手順をていねいにこなすと、小さないいことが見つかります。", "A calm, easy day. Do your usual routine with care, and you'll find a little something good."),
      T("少しだけ寄り道を。新しいお店や道で、気分が明るくなりそう。", "Take a small detour. A new shop or street may brighten your mood."),
      T("人の話をよく聞くと吉。思わぬヒントがまじっています。", "Listen closely to others today. An unexpected hint is hiding in what they say."),
      T("やることをひとつにしぼると、すっきり進みます。", "Narrow it down to one task, and things will move along smoothly."),
      T("午後から調子が上がりそう。朝はゆっくり準備を。", "Things pick up in the afternoon. Take your time getting ready in the morning."),
      T("身のまわりを少し片づけると、頭の中も整います。", "Tidy up around you a little, and your thoughts will fall into place too.")
    ],
    low: [
      T("ひと休みの日。むりに動かず、早めに寝るのがいちばんの開運法。", "A day to rest. Don't push yourself; an early night is your best good-luck charm."),
      T("思いどおりにいかなくても、それは準備のための時間。あせらないで。", "If things don't go your way, think of it as time to prepare. No need to rush."),
      T("言葉は少しゆっくりめに。ひと呼吸おくと、すれちがいが防げます。", "Speak a little more slowly. One breath before you answer keeps misunderstandings away."),
      T("今日は小さな目標だけでOK。できたら自分をほめてあげて。", "Just one small goal is enough today. When you reach it, give yourself some praise.")
    ]
  };
  var COLORS = lst("金色|紺色|ミントグリーン|さくら色|白|ワインレッド|空色|からし色|ラベンダー|銀色|オレンジ|深緑",
    "Gold|Navy|Mint green|Cherry-blossom pink|White|Wine red|Sky blue|Mustard|Lavender|Silver|Orange|Forest green");
  var ITEMS = lst("鈴のついたキーホルダー|ふかふかのクッション|温かい飲みもの|手帳|毛糸の小物|月の模様のもの|小さな鏡|好きな香りのハンドクリーム|星の形のもの|古い本|金色のアクセサリー|猫の写真|ハーブティー|リボン|絵はがき|小さな植物",
    "A keychain with a little bell|A fluffy cushion|A warm drink|Your planner|Something knitted|Something with a moon on it|A small mirror|Hand cream in a scent you love|Something star-shaped|An old book|Gold jewelry|A photo of a cat|Herbal tea|A ribbon|A picture postcard|A small plant");
  var ACTS = lst("窓を開けて深呼吸|猫のようにゆっくり伸びをする|遠回りして帰る|好きな歌を口ずさむ|机の上を片づける|「ありがとう」を口に出す|早めに寝る|日なたぼっこ|だれかにメッセージを送る|知らない道を歩いてみる|甘いものをひとつ|空を見上げる",
    "Open a window and breathe deeply|Have a long, slow stretch like a cat|Take the long way home|Hum a favorite song|Clear off your desk|Say \"thank you\" out loud|Go to bed early|Sit in the sun|Send someone a message|Walk down a street you don't know|Enjoy one sweet treat|Look up at the sky");
  function lst(ja, en) { return T(ja, en).split("|"); }

  // ---- 今日のランキングと運勢 ----------------------------------------------------------
  var order = SIGNS.map(function (s, i) { return i; });
  (function () {
    var r = rng(hash("rank:" + DAY));
    for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
  })();
  function fortune(i) {
    var s = SIGNS[i], r = rng(hash("sign:" + DAY + ":" + s.id));
    var rank = order.indexOf(i) + 1;
    var tier = rank <= 3 ? "top" : rank <= 9 ? "mid" : "low";
    var pick = function (a) { return a[Math.floor(r() * a.length)]; };
    return {
      sign: s, rank: rank,
      stars: rank <= 2 ? 5 : rank <= 5 ? 4 : rank <= 9 ? 3 : 2,
      msg: pick(MSG[tier]), color: pick(COLORS), item: pick(ITEMS), act: pick(ACTS),
      card: Math.floor(r() * 22), rev: r() < 0.3
    };
  }
  function stars(n) { return "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n); }
  function rankText(n) { return T(n + "位", ordinal(n)); }
  function ordinal(n) { return n + (n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th"); }

  // 日付の見出し
  var dateText = T((now.getMonth() + 1) + "月" + now.getDate() + "日",
    ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][now.getMonth()] + " " + now.getDate());
  $("ranking").innerHTML = T(dateText + "の<wbr>星座ランキング", "Zodiac Ranking<wbr> for " + dateText);

  // ランキング表
  $("hRank").innerHTML = order.map(function (i) {
    var f = fortune(i), s = f.sign;
    return '<li><a href="#today-' + s.id + '" data-sign="' + s.id + '"><span class="hr-no">' + rankText(f.rank) + '</span>' +
      '<img src="' + S.cardImg(s.card) + '" alt="" width="300" height="514" loading="lazy">' +
      '<span class="hr-name"><span class="h-sym" aria-hidden="true">' + s.sym + "</span>" + esc(s.name) + "</span>" +
      '<span class="hr-stars" aria-label="' + T("運勢 5段階中 ", "Luck ") + f.stars + T("", " of 5") + '">' + stars(f.stars) + "</span></a></li>";
  }).join("");

  // ---- 結果を出す ----------------------------------------------------------------
  function show(id, scroll) {
    var i = SIGNS.findIndex(function (s) { return s.id === id; });
    if (i < 0) return;
    var f = fortune(i), s = f.sign, c = CARDS[f.card];
    var pos = f.rev ? T("逆位置", "reversed") : T("正位置", "upright"), m = f.rev ? c.rev : c.up;
    var box = $("hResult");
    box.innerHTML =
      '<article class="h-card">' +
      '<p class="h-date">' + esc(T(dateText + "の運勢", "Your fortune for " + dateText)) + "</p>" +
      '<h2><span class="h-sym" aria-hidden="true">' + s.sym + "</span>" + esc(s.name) + "</h2>" +
      '<p class="h-rankline"><b>' + rankText(f.rank) + '</b><span class="hr-stars">' + stars(f.stars) + "</span></p>" +
      '<div class="h-res-body"><img class="h-guard" src="' + S.cardImg(s.card) + '" alt="' + esc(T(CARDS[s.card].name + "のカード", CARDS[s.card].name + " card")) + '" width="300" height="514">' +
      '<div><p class="h-msg">' + esc(f.msg) + "</p>" +
      '<dl class="h-lucky"><dt>' + T("ラッキーカラー", "Lucky color") + "</dt><dd>" + esc(f.color) + "</dd>" +
      "<dt>" + T("ラッキーアイテム", "Lucky item") + "</dt><dd>" + esc(f.item) + "</dd>" +
      "<dt>" + T("おすすめの行動", "Try this") + "</dt><dd>" + esc(f.act) + "</dd></dl>" +
      '<p class="h-guard-say"><span>' + esc(T("守護猫の" + CARDS[s.card].name + "より", "From your guardian cat, " + CARDS[s.card].name)) + "</span>" + esc(s.voice) + "</p></div></div>" +
      '<div class="h-visit"><p class="h-visit-t">' + T("今日、きみに会いにきた猫", "The cat who came to see you today") + "</p>" +
      '<div class="h-visit-body"><img class="' + (f.rev ? "g-rev" : "") + '" src="' + S.cardImg(f.card) + '" alt="' + esc(c.name + " (" + pos + ")") + '" width="300" height="514" loading="lazy">' +
      "<div><p><b>" + esc(c.name) + "</b>" + T("（" + pos + "）", " (" + pos + ")") + "<br><small>" + esc(m.key) + "</small></p><p>" + esc(m.text) + "</p></div></div></div>" +
      S.shareBlock(T(dateText + "の" + s.name + "は" + f.rank + "位！ 会いにきた猫は「" + c.name + "」でした",
        s.name + " is ranked " + ordinal(f.rank) + " today (" + dateText + ")! The cat who came to see me: " + c.name)) +
      '<p class="h-links"><a href="#p-' + s.id + '">' + T(s.name + "の性格と相性を読む", "Read about " + s.name + ": personality and compatibility") + "</a>" +
        (NATAL ? '<br><a href="' + NATAL + '">' + T("太陽以外の星も見てみる（ネイタルチャート）", "See your other planets (natal chart)") + "</a>" : "") + "</p>" +
      S.stampPromo([s.card, f.card]) +
      "</article>";
    if (scroll) {
      box.scrollIntoView({ behavior: S.reduce ? "auto" : "smooth", block: "start" });
      box.focus({ preventScroll: true });
      S.burst(box.querySelector(".h-guard"), 70);
    }
  }

  // ---- 誕生日の入力 ----------------------------------------------------------------
  var mSel = $("hMonth"), dSel = $("hDay");
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  mSel.innerHTML = MONTHS.map(function (n, i) { return '<option value="' + (i + 1) + '">' + T((i + 1) + "月", n) + "</option>"; }).join("");
  function fillDays() {
    var keep = +dSel.value || 1, n = DAYS[mSel.value - 1];
    var h = "";
    for (var d = 1; d <= n; d++) h += '<option value="' + d + '">' + T(d + "日", d) + "</option>";
    dSel.innerHTML = h;
    dSel.value = Math.min(keep, n);
  }
  mSel.addEventListener("change", fillDays);
  fillDays();
  function signOf(m, d) {   // 始まりの日がいちばん近い過去の星座
    var v = m * 100 + d, best = null, bestV = -1;
    SIGNS.forEach(function (s) {
      var sv = s.start[0] * 100 + s.start[1];
      if (sv <= v && sv > bestV) { best = s; bestV = sv; }
    });
    return best || SIGNS.filter(function (s) { return s.id === "capricorn"; })[0];   // 1月1日〜19日
  }
  $("hForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var s = signOf(+mSel.value, +dSel.value);
    history.replaceState(null, "", "#today-" + s.id);
    show(s.id, true);
  });

  // ランキング・各星座の「今日の運勢」ボタン
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-sign]");
    if (!a) return;
    e.preventDefault();
    history.replaceState(null, "", "#today-" + a.dataset.sign);
    show(a.dataset.sign, true);
  });

  // #today-aries のような URL で開いたとき
  var m0 = /^#today-(\w+)$/.exec(location.hash);
  if (m0) show(m0[1], true);
})();
