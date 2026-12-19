// 本格占いのページ（reading/）: テーマと並べ方を選ぶ → 混ぜる → 扇から必要な枚数を選ぶ → 盤の上でめくる → 1枚ずつの読み＋全体のまとめ
(function () {
  "use strict";
  var S = window.Site, R = window.Reading, CARDS = window.CARDS, THEMES = window.THEMES, SPREADS = window.SPREADS;
  var ASTRO = window.ASTRO, LINES = window.THEME_LINES;
  var reduce = S.reduce, $ = S.$, cardImg = S.cardImg, esc = S.esc, wait = S.wait, burst = S.burst, BACK = S.BACK, T = S.t;

  var setup = $("setup"), stage = $("stage"), board = $("board"), deckEl = $("deck"), fan = $("fan");
  var hint = $("hint"), drawBtn = $("drawBtn"), autoBtn = $("autoBtn"), openAllBtn = $("openAllBtn");
  var againBtn = $("againBtn"), readings = $("readings"), summary = $("summary");
  var theme = THEMES[0], spread = SPREADS[0], order = [], picks = [], busy = false;
  var nameA = "A", nameB = "B";

  // ---- 選ぶところ ---------------------------------------------------------------
  $("themes").innerHTML = THEMES.map(function (t, i) {
    return '<button class="chip' + (i ? "" : " is-active") + '" data-i="' + i + '" aria-pressed="' + (i ? "false" : "true") + '">' +
      t.label + "</button>";
  }).join("");
  $("spreads").innerHTML = SPREADS.map(function (s, i) {
    return '<button class="mode' + (i ? "" : " is-active") + '" data-i="' + i + '" aria-pressed="' + (i ? "false" : "true") + '">' +
      "<b>" + s.name + "<em>" + T(s.count + "枚", s.count + " cards") + "</em></b><small>" + s.lead + "</small></button>";
  }).join("");
  function choose(listId, i) {
    $(listId).querySelectorAll("button").forEach(function (b) {
      var on = Number(b.dataset.i) === i;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  $("themes").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b || busy) return;
    theme = THEMES[Number(b.dataset.i)];
    choose("themes", Number(b.dataset.i));
    $("themeLead").textContent = theme.lead;
  });
  $("spreads").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b || busy) return;
    setSpread(Number(b.dataset.i));
  });
  function setSpread(i) {
    spread = SPREADS[i];
    choose("spreads", i);
    $("choiceNames").hidden = !spread.choice;
    drawBoard();
  }
  // reading/#celtic のような住所で来たら、その並べ方を選んでおく（トップの一覧から）
  function fromHash() {
    var i = SPREADS.findIndex(function (s) { return "#" + s.id === location.hash; });
    if (i >= 0 && !busy && !picks.length) setSpread(i);
  }
  addEventListener("hashchange", fromHash);

  // ---- 盤（並べ方の形） -----------------------------------------------------------
  function posLabel(k) {
    var l = spread.pos[k].label;
    return spread.choice ? l.replace(/^A/, nameA).replace(/^B/, nameB) : l;
  }
  function drawBoard() {
    board.className = "board board-" + spread.id;
    board.style.setProperty("--ar", spread.ar);
    board.style.setProperty("--cw", spread.cw + "%");
    board.innerHTML = spread.pos.map(function (p, k) {
      return '<div class="pos" data-k="' + k + '" style="left:' + p.x.toFixed(2) + "%;top:" + p.y.toFixed(2) + "%;" +
        (p.rot ? "--rot:" + p.rot + "deg;" : "") + '"><div class="pos-place"><span class="pos-no">' + (k + 1) + "</span></div></div>";
    }).join("");
    $("legend").innerHTML = spread.pos.map(function (p, k) {
      return "<li><b>" + (k + 1) + "</b>" + esc(posLabel(k)) + "</li>";
    }).join("");
  }

  // ---- 混ぜる・選ぶ ----------------------------------------------------------------
  function shuffled(n) {
    var a = [];
    for (var i = 0; i < n; i++) a.push(i);
    for (var j = a.length - 1; j > 0; j--) {
      var k = Math.floor(Math.random() * (j + 1)), t = a[j]; a[j] = a[k]; a[k] = t;
    }
    return a;
  }

  function reset() {
    picks = []; order = [];
    readings.innerHTML = ""; summary.innerHTML = ""; summary.hidden = true;
    fan.innerHTML = "";
    stage.className = "stage is-idle";
    setup.hidden = false;
    deckEl.innerHTML = "";
    for (var i = 0; i < 7; i++) deckEl.insertAdjacentHTML("beforeend", '<img src="' + BACK + '" alt="" style="--i:' + i + '">');
    hint.textContent = "";
    drawBtn.hidden = false; autoBtn.hidden = true; openAllBtn.hidden = true; againBtn.hidden = true;
    drawBoard();
  }

  async function shuffle() {
    if (busy) return;
    busy = true;
    var a = $("nameA").value.trim(), b = $("nameB").value.trim();
    nameA = a ? T("「" + a + "」", "“" + a + "”") : "A";   // 名前があるときは「」で囲む（「転職する」の近い未来）
    nameB = b ? T("「" + b + "」", "“" + b + "”") : "B";
    setup.hidden = true;
    drawBtn.hidden = true;
    drawBoard();
    $("chosen").textContent = T(theme.label + "　／　" + spread.name + "（" + spread.count + "枚）" + (spread.choice ? "　" + nameA + "と" + nameB : ""),
      theme.label + "  /  " + spread.name + " (" + spread.count + " cards)" + (spread.choice ? "  " + nameA + " or " + nameB : ""));
    stage.className = "stage is-shuffling";
    hint.textContent = T("カードを混ぜているよ…", "Shuffling the cards…");
    stage.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    order = shuffled(CARDS.length);
    await wait(1700);
    stage.className = "stage is-fanned";
    var n = CARDS.length, html = "";
    for (var i = 0; i < n; i++) {
      var t = i / (n - 1) - 0.5;
      html += '<button class="fan-card" style="--t:' + t.toFixed(3) + ";--d:" + (i * 0.025).toFixed(3) + 's" data-k="' + i +
        '" aria-label="' + T((i + 1) + "枚目のカードを選ぶ", "Choose card " + (i + 1)) + '"><img src="' + BACK + '" alt=""></button>';
    }
    fan.innerHTML = html;
    autoBtn.hidden = false;
    pickHint();
    busy = false;
  }

  function pickHint() {
    var left = spread.count - picks.length;
    hint.textContent = picks.length === 0 ?
      T("ピンときたカードを" + spread.count + "枚えらんでね（1番から順に並ぶよ）", "Pick " + spread.count + " cards that call to you (they are laid out from No. 1)") :
      T("あと" + left + "枚（次は " + (picks.length + 1) + "番「" + posLabel(picks.length) + "」）",
        left + " more (next: No. " + (picks.length + 1) + " “" + posLabel(picks.length) + "”)");
  }

  function pick(btn, quick) {
    if (picks.length >= spread.count || btn.classList.contains("is-picked")) return;
    var k = picks.length;
    var d = { i: order[Number(btn.dataset.k)], rev: Math.random() < 0.5, open: false };
    picks.push(d);
    var from = btn.getBoundingClientRect();
    btn.classList.add("is-picked");
    var place = board.querySelector('.pos[data-k="' + k + '"] .pos-place');
    place.insertAdjacentHTML("beforeend",
      '<button class="card" data-p="' + k + '" aria-label="' + esc(T((k + 1) + "番「" + posLabel(k) + "」のカードをめくる", "Turn over card " + (k + 1) + " (" + posLabel(k) + ")")) + '">' +
      '<div class="card-inner"><div class="card-face back"><img src="' + BACK + '" alt=""></div>' +
      '<div class="card-face front' + (d.rev ? " is-rev" : "") + '"><img src="' + cardImg(d.i) + '" alt="' +
      esc(T(CARDS[d.i].name + "のカード（" + CARDS[d.i].cat + "）", CARDS[d.i].name + " card (" + CARDS[d.i].cat + ")")) + '"></div></div></button>');
    var card = place.querySelector(".card"), to = card.getBoundingClientRect();
    if (!reduce && !quick) {
      var dx = from.left + from.width / 2 - (to.left + to.width / 2), dy = from.top + from.height / 2 - (to.top + to.height / 2);
      card.animate([
        { transform: "translate(" + dx + "px," + dy + "px) scale(" + (from.width / to.width) + ")" },
        { transform: "translate(0,0) scale(1)" }
      ], { duration: 600, easing: "cubic-bezier(.2,.8,.3,1)" });
    }
    if (picks.length === spread.count) {
      stage.classList.add("is-chosen");
      autoBtn.hidden = true;
      openAllBtn.hidden = false;
      hint.textContent = T("好きな順にタップしてめくってね", "Tap the cards to turn them over, in any order");
    } else {
      pickHint();
    }
  }

  async function autoPick() {
    if (busy) return;
    busy = true;
    var rest = [].slice.call(fan.querySelectorAll(".fan-card:not(.is-picked)"));
    while (picks.length < spread.count && rest.length) {
      var b = rest.splice(Math.floor(Math.random() * rest.length), 1)[0];
      pick(b, false);
      await wait(160);
    }
    busy = false;
  }

  // ---- めくる・読む ----------------------------------------------------------------
  function flip(k) {
    var d = picks[k];
    if (!d || d.open || picks.length < spread.count) return;
    d.open = true;
    var el = board.querySelector('.card[data-p="' + k + '"]');
    el.classList.add("is-open");
    el.setAttribute("aria-label", T((k + 1) + "番 ", "No. " + (k + 1) + " ") + CARDS[d.i].name + (d.rev ? T("（逆位置）", " (reversed)") : T("（正位置）", " (upright)")));
    setTimeout(function () { el.classList.add("flash"); burst(el, 36); }, reduce ? 0 : 380);
    setTimeout(function () { showReading(k); }, reduce ? 0 : 900);
    if (picks.every(function (x) { return x.open; })) {
      openAllBtn.hidden = true;
      hint.textContent = "";
      setTimeout(showSummary, reduce ? 0 : 1300);
    }
  }

  async function openAll() {
    openAllBtn.hidden = true;
    for (var k = 0; k < picks.length; k++) {
      if (!picks[k].open) { flip(k); await wait(260); }
    }
  }

  function themeLine(d) {
    if (theme.id === "all") return "";
    return '<p class="r-theme"><b>' + T(theme.label + "では", "For " + theme.label.toLowerCase() + ": ") + "</b>" + LINES[d.i][theme.id][d.rev ? 1 : 0] + "</p>";
  }

  function showReading(k) {
    var d = picks[k], c = CARDS[d.i], m = d.rev ? c.rev : c.up, p = spread.pos[k];
    var el = document.createElement("article");
    el.className = "reading";
    el.style.order = k;
    el.innerHTML =
      '<p class="r-pos"><span class="r-num">' + (k + 1) + "</span>" + esc(posLabel(k)) + "<small>" + p.note + "</small></p>" +
      '<div class="r-head"><img src="' + cardImg(d.i) + '" alt="" class="r-thumb' + (d.rev ? " is-rev" : "") + '">' +
      '<div><p class="r-no">' + c.no + (c.en ? " · " + c.en : "") + "</p><h3>" + c.name +
      '<span class="badge' + (d.rev ? " rev" : "") + '">' + (d.rev ? T("逆位置", "Reversed") : T("正位置", "Upright")) + "</span></h3>" +
      '<p class="r-key">' + m.key + "</p></div></div>" +
      R.posLine(p.type, c, d.rev, p.area) +
      themeLine(d) +
      '<p class="r-text">' + m.text + "</p>" +
      '<p class="r-cat">— ' + T(c.cat + "より", "from " + c.cat) + "</p>" +
      R.detailHTML(d.i, d.rev, false) +
      '<p class="r-astro">' + T("対応する星：" + ASTRO[d.i] + "（" + R.element(d.i) + "）", "Astrology: " + ASTRO[d.i] + " (" + R.element(d.i) + ")") + "</p>" +
      S.cardLink(d.i);
    readings.appendChild(el);
  }

  // ---- 全体のまとめ --------------------------------------------------------------------
  function keyOf(k) {
    var d = picks[k], c = CARDS[d.i], key = d.rev ? c.rev.key : c.up.key;
    return T("「" + c.name + "」（" + key + "）", c.name + " (" + key + ")");
  }
  function area(k) { return spread.pos[k].area || spread.pos[k].label; }   // ホロスコープの分野名
  function score(k) { return picks[k].rev ? -1 : 1; }

  function showSummary() {
    var n = picks.length, rev = picks.filter(function (d) { return d.rev; }).length, out = [];
    var mood = rev / n <= 0.25 ? T("流れはおおむね追い風。思いきって進んでよさそう。", "The wind is mostly at your back. Feel free to step forward boldly.") :
      rev / n <= 0.5 ? T("追い風と向かい風がまじる時期。進むところと整えるところを分けていこう。", "Tailwinds and headwinds are mixed. Decide where to push ahead and where to tidy up.") :
        T("今は立ち止まって足もとを整えるとき。急がなくてだいじょうぶ。", "Now is a time to pause and steady your footing. There's no need to hurry.");
    out.push("<p>" + T(n + "枚のうち、逆位置は" + rev + "枚。", rev + " of your " + n + " cards " + (rev === 1 ? "is" : "are") + " reversed. ") + mood + "</p>");

    var last;
    if (spread.id === "celtic") {
      out.push("<p>" + T("いまは" + keyOf(0) + "。立ちはだかっているのは" + keyOf(1) + "。",
        "Right now: " + keyOf(0) + ". Standing in your way: " + keyOf(1) + ".") + "</p>");
      out.push("<p>" + T("心の奥には" + keyOf(3) + "があり、このまま進むと" + keyOf(9) + "へ向かうよ。",
        "Deep in your heart lies " + keyOf(3) + ", and if you keep going, you'll arrive at " + keyOf(9) + ".") + "</p>");
      last = 9;
    } else if (spread.id === "hexagram") {
      out.push("<p>" + T("きみの気持ちは" + keyOf(5) + "、相手やまわりは" + keyOf(4) + "。",
        "Your feelings: " + keyOf(5) + ". The other person and those around you: " + keyOf(4) + ".") + "</p>");
      out.push("<p>" + T("鍵になるのは" + keyOf(3) + "。その先に" + keyOf(6) + "が待っているよ。",
        "The key is " + keyOf(3) + ". Beyond it, " + keyOf(6) + " is waiting.") + "</p>");
      last = 6;
    } else if (spread.id === "horoscope") {
      var good = [], care = [];
      picks.forEach(function (d, k) { (d.rev ? care : good).push(area(k)); });
      var sep = T("・", ", "), more = T(" など", " and more");
      if (good.length) out.push("<p>" + T("追い風の分野：", "Areas with a tailwind: ") + "<b>" + good.slice(0, 4).join(sep) + "</b>" + (good.length > 4 ? more : "") + "</p>");
      if (care.length) out.push("<p>" + T("ていねいに過ごしたい分野：", "Areas to handle with care: ") + "<b>" + care.slice(0, 4).join(sep) + "</b>" + (care.length > 4 ? more : "") + "</p>");
      out.push("<p>" + T("きみ自身を表す第1ハウスは" + keyOf(0) + "。", "Your 1st House, which stands for you yourself, shows " + keyOf(0) + ".") + "</p>");
      last = 0;
    } else {
      var a = score(1) + score(3), b = score(2) + score(4);
      out.push("<p>" + T(esc(nameA) + "の先は" + keyOf(3) + "、" + esc(nameB) + "の先は" + keyOf(4) + "。",
        "Beyond " + esc(nameA) + " lies " + keyOf(3) + "; beyond " + esc(nameB) + " lies " + keyOf(4) + ".") + "</p>");
      out.push("<p>" + (a > b ? T(esc(nameA) + "のほうが、流れはなめらかそう。", "The path looks smoother with " + esc(nameA) + ".") :
        b > a ? T(esc(nameB) + "のほうが、流れはなめらかそう。", "The path looks smoother with " + esc(nameB) + ".") :
        T("どちらも一長一短。最後はきみが「楽しそう」と思えるほうを選んで。", "Each has its pros and cons. In the end, choose the one that feels more fun to you.")) + "</p>");
      last = a >= b ? 3 : 4;
    }
    if (spread.id === "celtic") out.push(R.flowSummary(picks[4], picks[9], spread.pos[4].label, spread.pos[9].label));
    if (spread.id === "hexagram") out.push(R.flowSummary(picks[0], picks[6], spread.pos[0].label, spread.pos[6].label));
    out.push(R.elementSummary(picks));
    var heroes = picks.filter(function (d) { return CARDS[d.i].hero; });
    if (heroes.length) {
      var start = heroes.some(function (d) { return d.i === 0; });
      out.push("<p>" + T("主役の猫が顔を出したよ。旅の" + (start ? "はじまり" : "ひと区切り") + "が近いのかも。",
        "The hero cat has appeared! " + (start ? "A new journey" : "The end of one journey") + " may be near.") + "</p>");
    }
    if (theme.id !== "all") out.push("<p>" + T(theme.label + "については、", "As for " + theme.label.toLowerCase() + ": ") + LINES[picks[last].i][theme.id][picks[last].rev ? 1 : 0] + "</p>");
    var c = CARDS[picks[last].i];
    out.push('<p class="s-say">' + T("「" + c.say + "」", "“" + c.say + "”") + "<span>— " + T(c.cat + "より", "from " + c.cat) + "</span></p>");

    // 宣伝は、まとめの要のカードを先頭に、引いたカードの猫を見せる
    var promo = [picks[last].i].concat(picks.map(function (d) { return d.i; }));
    // シェアする文：テーマと並べ方、要のカード（二択の名前は入れない）
    var lc = CARDS[picks[last].i], lastLabel = spread.choice ? T("選んだ先", "Where my choice leads") : area(last);
    var ori = picks[last].rev ? T("逆位置", "reversed") : T("正位置", "upright");
    var share = T((theme.id === "all" ? "" : theme.label + "を") + spread.name + "で占ったよ\n" +
      lastLabel + "は「" + lc.name + "」（" + ori + "）\n「" + lc.say + "」— " + lc.cat + "より",
      "I did a " + spread.name + " reading" + (theme.id === "all" ? "" : " about " + theme.label.toLowerCase()) + "\n" +
      lastLabel + ": " + lc.name + " (" + ori + ")\n“" + lc.say + "” — from " + lc.cat);
    summary.innerHTML = '<h3><span class="h-en" aria-hidden="true">Summary</span>' + T("全体のまとめ", "The whole picture") + "</h3>" + out.join("") + S.shareBlock(share) + S.stampPromo(promo);
    summary.hidden = false;
    againBtn.hidden = false;
    setTimeout(function () { summary.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); }, 80);
  }

  drawBtn.addEventListener("click", shuffle);
  autoBtn.addEventListener("click", autoPick);
  openAllBtn.addEventListener("click", openAll);
  againBtn.addEventListener("click", function () { reset(); setup.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); });
  fan.addEventListener("click", function (e) {
    var b = e.target.closest(".fan-card");
    if (b && !busy) pick(b);
  });
  board.addEventListener("click", function (e) {
    var b = e.target.closest(".card");
    if (b) flip(Number(b.dataset.p));
  });
  deckEl.addEventListener("click", function () { if (stage.classList.contains("is-idle")) shuffle(); });

  reset();
  fromHash();
})();
