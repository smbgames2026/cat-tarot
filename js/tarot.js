// タロット占いのページ（tarot/）
(function () {
  "use strict";
  var S = window.Site, CARDS = window.CARDS, R = window.Reading;
  var reduce = S.reduce, $ = S.$, cardImg = S.cardImg, esc = S.esc, T = S.t;
  var SPREAD = window.SPREAD, BACK = S.BACK, wait = S.wait, burst = S.burst;
  var stage = $("stage"), slots = $("slots"), deckEl = $("deck"), fan = $("fan");
  var readings = $("readings"), hint = $("hint"), drawBtn = $("drawBtn");
  var mode = 1, order = [], picks = [], busy = false;

  function shuffled(n) {
    var a = [];
    for (var i = 0; i < n; i++) a.push(i);
    for (var j = a.length - 1; j > 0; j--) {
      var k = Math.floor(Math.random() * (j + 1)), t = a[j]; a[j] = a[k]; a[k] = t;
    }
    return a;
  }

  function setMode(m) {
    if (busy) return;
    mode = m;
    document.querySelectorAll(".mode").forEach(function (b) {
      var on = Number(b.dataset.mode) === m;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    reset();
  }

  function slotHTML(p) {
    return '<div class="slot" data-slot="' + p + '">' +
      (mode === 3 ? '<div class="slot-label">' + SPREAD[p].label + "</div>" : "") +
      '<div class="slot-place"></div></div>';
  }

  function reset() {
    picks = []; order = [];
    readings.innerHTML = "";
    fan.innerHTML = "";
    stage.className = "stage spread-" + mode + " is-idle";
    var s = "";
    for (var p = 0; p < mode; p++) s += slotHTML(p);
    slots.innerHTML = s;
    deckEl.innerHTML = "";
    for (var i = 0; i < 7; i++) deckEl.insertAdjacentHTML("beforeend", '<img src="' + BACK + '" alt="" style="--i:' + i + '">');
    hint.textContent = "";
    drawBtn.textContent = T("カードを混ぜる", "Shuffle the cards");
    drawBtn.hidden = false;
  }

  async function shuffle() {
    if (busy) return;
    busy = true;
    drawBtn.hidden = true;
    readings.innerHTML = "";
    picks = [];
    var s = "";
    for (var p = 0; p < mode; p++) s += slotHTML(p);
    slots.innerHTML = s;
    fan.innerHTML = "";
    stage.className = "stage spread-" + mode + " is-shuffling";
    hint.textContent = T("カードを混ぜているよ…", "Shuffling the cards…");
    order = shuffled(CARDS.length);
    await wait(1700);
    stage.className = "stage spread-" + mode + " is-fanned";
    var n = CARDS.length, html = "";
    for (var i = 0; i < n; i++) {
      var t = n === 1 ? 0 : i / (n - 1) - 0.5;
      html += '<button class="fan-card" style="--t:' + t.toFixed(3) + ";--d:" + (i * 0.025).toFixed(3) + 's" data-k="' + i +
        '" aria-label="' + T((i + 1) + "枚目のカードを選ぶ", "Choose card " + (i + 1)) + '"><img src="' + BACK + '" alt=""></button>';
    }
    fan.innerHTML = html;
    hint.textContent = mode === 1 ? T("ピンときたカードを1枚えらんでね", "Pick the one card that calls to you") :
      T("ピンときたカードを3枚えらんでね（過去・現在・未来の順）", "Pick three cards that call to you (past, present, future)");
    busy = false;
  }

  function pick(btn) {
    if (busy || picks.length >= mode || btn.classList.contains("is-picked")) return;
    var p = picks.length;
    var d = { i: order[Number(btn.dataset.k)], rev: Math.random() < 0.5, open: false };
    picks.push(d);
    var from = btn.getBoundingClientRect();
    btn.classList.add("is-picked");
    var place = slots.querySelector('[data-slot="' + p + '"] .slot-place');
    place.innerHTML =
      '<button class="card" data-p="' + p + '" aria-label="' + T((mode === 3 ? SPREAD[p].label + "の" : "") + "カードをめくる", "Turn over the " + (mode === 3 ? SPREAD[p].label + " " : "") + "card") + '">' +
      '<div class="card-inner"><div class="card-face back"><img src="' + BACK + '" alt=""></div>' +
      '<div class="card-face front' + (d.rev ? " is-rev" : "") + '"><img src="' + cardImg(d.i) + '" alt="' +
      esc(T(CARDS[d.i].name + "のカード（" + CARDS[d.i].cat + "）", CARDS[d.i].name + " card (" + CARDS[d.i].cat + ")")) + '"></div></div></button>';
    var card = place.firstChild, to = card.getBoundingClientRect();
    if (!reduce) {  // 扇の位置から台の上へ飛ばす
      var dx = from.left + from.width / 2 - (to.left + to.width / 2), dy = from.top + from.height / 2 - (to.top + to.height / 2);
      card.animate([
        { transform: "translate(" + dx + "px," + dy + "px) scale(" + (from.width / to.width) + ") rotate(" + (Number(getComputedStyle(btn).getPropertyValue("--t")) * 80) + "deg)" },
        { transform: "translate(0,0) scale(1) rotate(0)" }
      ], { duration: 650, easing: "cubic-bezier(.2,.8,.3,1)" });
    }
    if (picks.length === mode) {
      stage.classList.add("is-chosen");
      hint.textContent = mode === 1 ? T("カードをタップしてめくってね", "Tap the card to turn it over") :
        T("過去から順に、カードをタップしてめくってね", "Tap the cards to turn them over, starting with the past");
    } else {
      hint.textContent = T("あと" + (mode - picks.length) + "枚えらんでね", (mode - picks.length) + " more to pick");
    }
  }

  function flip(p) {
    var d = picks[p];
    if (!d || d.open || picks.length < mode) return;
    d.open = true;
    var el = slots.querySelector('[data-p="' + p + '"]');
    el.classList.add("is-open");
    el.setAttribute("aria-label", CARDS[d.i].name + (d.rev ? T("（逆位置）", " (reversed)") : T("（正位置）", " (upright)")));
    setTimeout(function () { el.classList.add("flash"); burst(el); }, reduce ? 0 : 380);
    setTimeout(function () { showReading(p); }, reduce ? 0 : 900);
    if (picks.every(function (x) { return x.open; })) {
      hint.textContent = "";
      drawBtn.textContent = T("もう一度占う", "Read again");
      setTimeout(function () {
        drawBtn.hidden = false;
        if (mode === 3) {   // 3枚引きの小さなまとめ（流れと四元素）
          readings.insertAdjacentHTML("beforeend", '<div class="mini-summary"><h3>' + T("3枚のまとめ", "Your three cards together") + "</h3>" +
            R.flowSummary(picks[0], picks[2], SPREAD[0].label, SPREAD[2].label) + R.elementSummary(picks) + "</div>");
          readings.lastElementChild.style.order = 97;
        }
        readings.insertAdjacentHTML("beforeend", S.shareBlock(shareText()));
        readings.lastElementChild.style.order = 98;
        readings.insertAdjacentHTML("beforeend", S.stampPromo(picks.map(function (x) { return x.i; })));
        readings.lastElementChild.style.order = 99;
      }, reduce ? 0 : 1000);
    }
  }

  // シェアする文（猫タロットらしく、カード名・正逆・キーワード・猫）
  function shareText() {
    function ori(d) { return d.rev ? T("逆位置", "reversed") : T("正位置", "upright"); }
    if (mode === 1) {
      var d = picks[0], c = CARDS[d.i];
      return T("今日の1枚は「" + c.name + "」（" + ori(d) + "）\n" + (d.rev ? c.rev.key : c.up.key) + "\n— " + c.cat + "より",
        "My card of the day: " + c.name + " (" + ori(d) + ")\n" + (d.rev ? c.rev.key : c.up.key) + "\n— from " + c.cat);
    }
    return T("過去・現在・未来を占ったよ\n", "My past, present and future\n") + picks.map(function (d, k) {
      return T(SPREAD[k].label + "「" + CARDS[d.i].name + "」（" + ori(d) + "）", SPREAD[k].label + ": " + CARDS[d.i].name + " (" + ori(d) + ")");
    }).join("\n");
  }

  function showReading(p) {
    var d = picks[p], c = CARDS[d.i], m = d.rev ? c.rev : c.up;
    var el = document.createElement("article");
    el.className = "reading";
    el.style.order = p;
    el.innerHTML =
      (mode === 3 ? '<p class="r-pos">' + SPREAD[p].label + "<small>" + SPREAD[p].note + "</small></p>" : "") +
      '<div class="r-head"><img src="' + cardImg(d.i) + '" alt="" class="r-thumb' + (d.rev ? " is-rev" : "") + '">' +
      '<div><p class="r-no">' + c.no + (c.en ? " · " + c.en : "") + "</p><h3>" + c.name +
      '<span class="badge' + (d.rev ? " rev" : "") + '">' + (d.rev ? T("逆位置", "Reversed") : T("正位置", "Upright")) + "</span></h3>" +
      '<p class="r-key">' + m.key + "</p></div></div>" +
      (mode === 3 ? R.posLine(SPREAD[p].type, c, d.rev) : "") +
      '<p class="r-text">' + m.text + "</p>" +
      '<p class="r-cat">— ' + T(c.cat + "より", "from " + c.cat) + "</p>" +
      R.detailHTML(d.i, d.rev, mode === 1) +
      S.cardLink(d.i);
    readings.appendChild(el);
    if (mode === 1 || picks.every(function (x) { return x.open; })) {
      setTimeout(function () { el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" }); }, 60);
    }
  }

  document.querySelectorAll(".mode").forEach(function (b) {
    b.addEventListener("click", function () { setMode(Number(b.dataset.mode)); });
  });
  drawBtn.addEventListener("click", shuffle);
  fan.addEventListener("click", function (e) {
    var b = e.target.closest(".fan-card");
    if (b) pick(b);
  });
  slots.addEventListener("click", function (e) {
    var b = e.target.closest(".card");
    if (b) flip(Number(b.dataset.p));
  });
  deckEl.addEventListener("click", function () { if (stage.classList.contains("is-idle")) shuffle(); });

  // tarot/#three で来たら、3枚引きを選んでおく
  function fromHash() { setMode(location.hash === "#three" ? 3 : 1); }
  addEventListener("hashchange", fromHash);
  fromHash();
})();
