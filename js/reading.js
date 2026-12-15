// 本格占いのページ（reading/）: テーマと並べ方を選ぶ → 混ぜる → 扇から必要な枚数を選ぶ → 盤の上でめくる → 1枚ずつの読み＋全体のまとめ
(function () {
  "use strict";
  var S = window.Site, R = window.Reading, CARDS = window.CARDS, THEMES = window.THEMES, SPREADS = window.SPREADS;
  var ASTRO = window.ASTRO, LINES = window.THEME_LINES;
  var reduce = S.reduce, $ = S.$, cardImg = S.cardImg, esc = S.esc, wait = S.wait, burst = S.burst, BACK = S.BACK;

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
      "<b>" + s.name + "<em>" + s.count + "枚</em></b><small>" + s.lead + "</small></button>";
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
    spread = SPREADS[Number(b.dataset.i)];
    choose("spreads", Number(b.dataset.i));
    $("choiceNames").hidden = !spread.choice;
    drawBoard();
  });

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
    nameA = a ? "「" + a + "」" : "A";   // 名前があるときは「」で囲む（「転職する」の近い未来）
    nameB = b ? "「" + b + "」" : "B";
    setup.hidden = true;
    drawBtn.hidden = true;
    drawBoard();
    $("chosen").textContent = theme.label + "　／　" + spread.name + "（" + spread.count + "枚）" +
      (spread.choice ? "　" + nameA + "と" + nameB : "");
    stage.className = "stage is-shuffling";
    hint.textContent = "カードを混ぜているよ…";
    stage.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    order = shuffled(CARDS.length);
    await wait(1700);
    stage.className = "stage is-fanned";
    var n = CARDS.length, html = "";
    for (var i = 0; i < n; i++) {
      var t = i / (n - 1) - 0.5;
      html += '<button class="fan-card" style="--t:' + t.toFixed(3) + ";--d:" + (i * 0.025).toFixed(3) + 's" data-k="' + i +
        '" aria-label="' + (i + 1) + '枚目のカードを選ぶ"><img src="' + BACK + '" alt=""></button>';
    }
    fan.innerHTML = html;
    autoBtn.hidden = false;
    pickHint();
    busy = false;
  }

  function pickHint() {
    var left = spread.count - picks.length;
    hint.textContent = picks.length === 0 ? "ピンときたカードを" + spread.count + "枚えらんでね（1番から順に並ぶよ）" :
      "あと" + left + "枚（次は " + (picks.length + 1) + "番「" + posLabel(picks.length) + "」）";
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
      '<button class="card" data-p="' + k + '" aria-label="' + (k + 1) + "番「" + esc(posLabel(k)) + '」のカードをめくる">' +
      '<div class="card-inner"><div class="card-face back"><img src="' + BACK + '" alt=""></div>' +
      '<div class="card-face front' + (d.rev ? " is-rev" : "") + '"><img src="' + cardImg(d.i) + '" alt="' +
      esc(CARDS[d.i].name + "のカード（" + CARDS[d.i].cat + "）") + '"></div></div></button>');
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
      hint.textContent = "好きな順にタップしてめくってね";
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
    el.setAttribute("aria-label", (k + 1) + "番 " + CARDS[d.i].name + (d.rev ? "（逆位置）" : "（正位置）"));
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
    return '<p class="r-theme"><b>' + theme.label + "では</b>" + LINES[d.i][theme.id][d.rev ? 1 : 0] + "</p>";
  }

  function showReading(k) {
    var d = picks[k], c = CARDS[d.i], m = d.rev ? c.rev : c.up, p = spread.pos[k];
    var el = document.createElement("article");
    el.className = "reading";
    el.style.order = k;
    el.innerHTML =
      '<p class="r-pos"><span class="r-num">' + (k + 1) + "</span>" + esc(posLabel(k)) + "<small>" + p.note + "</small></p>" +
      '<div class="r-head"><img src="' + cardImg(d.i) + '" alt="" class="r-thumb' + (d.rev ? " is-rev" : "") + '">' +
      '<div><p class="r-no">' + c.no + " · " + c.en + "</p><h3>" + c.name +
      '<span class="badge' + (d.rev ? " rev" : "") + '">' + (d.rev ? "逆位置" : "正位置") + "</span></h3>" +
      '<p class="r-key">' + m.key + "</p></div></div>" +
      R.posLine(p.type, c, d.rev, p.area) +
      themeLine(d) +
      '<p class="r-text">' + m.text + "</p>" +
      '<p class="r-cat">— ' + c.cat + "より</p>" +
      R.detailHTML(d.i, d.rev, false) +
      '<p class="r-astro">対応する星：' + ASTRO[d.i] + "（" + R.element(d.i) + "）</p>";
    readings.appendChild(el);
  }

  // ---- 全体のまとめ --------------------------------------------------------------------
  function keyOf(k) { var d = picks[k], c = CARDS[d.i]; return "「" + c.name + "」（" + (d.rev ? c.rev.key : c.up.key) + "）"; }
  function score(k) { return picks[k].rev ? -1 : 1; }

  function showSummary() {
    var n = picks.length, rev = picks.filter(function (d) { return d.rev; }).length, out = [];
    var mood = rev / n <= 0.25 ? "流れはおおむね追い風。思いきって進んでよさそう。" :
      rev / n <= 0.5 ? "追い風と向かい風がまじる時期。進むところと整えるところを分けていこう。" :
        "今は立ち止まって足もとを整えるとき。急がなくてだいじょうぶ。";
    out.push("<p>" + n + "枚のうち、逆位置は" + rev + "枚。" + mood + "</p>");

    var last;
    if (spread.id === "celtic") {
      out.push("<p>いまは" + keyOf(0) + "。立ちはだかっているのは" + keyOf(1) + "。</p>");
      out.push("<p>心の奥には" + keyOf(3) + "があり、このまま進むと" + keyOf(9) + "へ向かうよ。</p>");
      last = 9;
    } else if (spread.id === "hexagram") {
      out.push("<p>きみの気持ちは" + keyOf(5) + "、相手やまわりは" + keyOf(4) + "。</p>");
      out.push("<p>鍵になるのは" + keyOf(3) + "。その先に" + keyOf(6) + "が待っているよ。</p>");
      last = 6;
    } else if (spread.id === "horoscope") {
      var good = [], care = [];
      picks.forEach(function (d, k) { (d.rev ? care : good).push(spread.pos[k].label.replace(/^第\d+ハウス /, "")); });
      if (good.length) out.push("<p>追い風の分野：<b>" + good.slice(0, 4).join("・") + "</b>" + (good.length > 4 ? " など" : "") + "</p>");
      if (care.length) out.push("<p>ていねいに過ごしたい分野：<b>" + care.slice(0, 4).join("・") + "</b>" + (care.length > 4 ? " など" : "") + "</p>");
      out.push("<p>きみ自身を表す第1ハウスは" + keyOf(0) + "。</p>");
      last = 0;
    } else {
      var a = score(1) + score(3), b = score(2) + score(4);
      out.push("<p>" + esc(nameA) + "の先は" + keyOf(3) + "、" + esc(nameB) + "の先は" + keyOf(4) + "。</p>");
      out.push("<p>" + (a > b ? esc(nameA) + "のほうが、流れはなめらかそう。" : b > a ? esc(nameB) + "のほうが、流れはなめらかそう。" :
        "どちらも一長一短。最後はきみが「楽しそう」と思えるほうを選んで。") + "</p>");
      last = a >= b ? 3 : 4;
    }
    if (spread.id === "celtic") out.push(R.flowSummary(picks[4], picks[9], "過去", "最終結果"));
    if (spread.id === "hexagram") out.push(R.flowSummary(picks[0], picks[6], "過去", "最終結果"));
    out.push(R.elementSummary(picks));
    var heroes = picks.filter(function (d) { return CARDS[d.i].hero; });
    if (heroes.length) out.push("<p>主役の猫が顔を出したよ。旅の" + (heroes.some(function (d) { return d.i === 0; }) ? "はじまり" : "ひと区切り") + "が近いのかも。</p>");
    if (theme.id !== "all") out.push("<p>" + theme.label + "については、" + LINES[picks[last].i][theme.id][picks[last].rev ? 1 : 0] + "</p>");
    var c = CARDS[picks[last].i];
    out.push('<p class="s-say">「' + c.say + "」<span>— " + c.cat + "より</span></p>");

    // 宣伝は、まとめの要のカードを先頭に、引いたカードの猫を見せる
    var promo = [picks[last].i].concat(picks.map(function (d) { return d.i; }));
    // シェアする文：テーマと並べ方、要のカード（二択の名前は入れない）
    var lc = CARDS[picks[last].i], lastLabel = spread.choice ? "選んだ先" : spread.pos[last].label.replace(/^第\d+ハウス /, "");
    var share = (theme.id === "all" ? "" : theme.label + "を") + spread.name + "で占ったよ\n" +
      lastLabel + "は「" + lc.name + "」（" + (picks[last].rev ? "逆位置" : "正位置") + "）\n「" + lc.say + "」— " + lc.cat + "より";
    summary.innerHTML = '<h3><span class="h-en" aria-hidden="true">Summary</span>全体のまとめ</h3>' + out.join("") + S.shareBlock(share) + S.stampPromo(promo);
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
})();
