// タロット占いのページ（tarot/）
(function () {
  "use strict";
  var S = window.Site, CARDS = window.CARDS, R = window.Reading;
  var reduce = S.reduce, $ = S.$, cardImg = S.cardImg, esc = S.esc;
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
    drawBtn.textContent = "カードを混ぜる";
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
    hint.textContent = "カードを混ぜているよ…";
    order = shuffled(CARDS.length);
    await wait(1700);
    stage.className = "stage spread-" + mode + " is-fanned";
    var n = CARDS.length, html = "";
    for (var i = 0; i < n; i++) {
      var t = n === 1 ? 0 : i / (n - 1) - 0.5;
      html += '<button class="fan-card" style="--t:' + t.toFixed(3) + ";--d:" + (i * 0.025).toFixed(3) + 's" data-k="' + i +
        '" aria-label="' + (i + 1) + '枚目のカードを選ぶ"><img src="' + BACK + '" alt=""></button>';
    }
    fan.innerHTML = html;
    hint.textContent = mode === 1 ? "ピンときたカードを1枚えらんでね" : "ピンときたカードを3枚えらんでね（過去・現在・未来の順）";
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
      '<button class="card" data-p="' + p + '" aria-label="' + (mode === 3 ? SPREAD[p].label + "の" : "") + 'カードをめくる">' +
      '<div class="card-inner"><div class="card-face back"><img src="' + BACK + '" alt=""></div>' +
      '<div class="card-face front' + (d.rev ? " is-rev" : "") + '"><img src="' + cardImg(d.i) + '" alt="' +
      esc(CARDS[d.i].name + "のカード（" + CARDS[d.i].cat + "）") + '"></div></div></button>';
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
      hint.textContent = mode === 1 ? "カードをタップしてめくってね" : "過去から順に、カードをタップしてめくってね";
    } else {
      hint.textContent = "あと" + (mode - picks.length) + "枚えらんでね";
    }
  }

  function flip(p) {
    var d = picks[p];
    if (!d || d.open || picks.length < mode) return;
    d.open = true;
    var el = slots.querySelector('[data-p="' + p + '"]');
    el.classList.add("is-open");
    el.setAttribute("aria-label", CARDS[d.i].name + (d.rev ? "（逆位置）" : "（正位置）"));
    setTimeout(function () { el.classList.add("flash"); burst(el); }, reduce ? 0 : 380);
    setTimeout(function () { showReading(p); }, reduce ? 0 : 900);
    if (picks.every(function (x) { return x.open; })) {
      hint.textContent = "";
      drawBtn.textContent = "もう一度占う";
      setTimeout(function () {
        drawBtn.hidden = false;
        if (mode === 3) {   // 3枚引きの小さなまとめ（流れと四元素）
          readings.insertAdjacentHTML("beforeend", '<div class="mini-summary"><h3>3枚のまとめ</h3>' +
            R.flowSummary(picks[0], picks[2], "過去", "未来") + R.elementSummary(picks) + "</div>");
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
    function ori(d) { return d.rev ? "逆位置" : "正位置"; }
    if (mode === 1) {
      var d = picks[0], c = CARDS[d.i];
      return "今日の1枚は「" + c.name + "」（" + ori(d) + "）\n" + (d.rev ? c.rev.key : c.up.key) + "\n— " + c.cat + "より";
    }
    return "過去・現在・未来を占ったよ\n" + picks.map(function (d, k) {
      return SPREAD[k].label + "「" + CARDS[d.i].name + "」（" + ori(d) + "）";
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
      '<div><p class="r-no">' + c.no + " · " + c.en + "</p><h3>" + c.name +
      '<span class="badge' + (d.rev ? " rev" : "") + '">' + (d.rev ? "逆位置" : "正位置") + "</span></h3>" +
      '<p class="r-key">' + m.key + "</p></div></div>" +
      (mode === 3 ? R.posLine(SPREAD[p].type, c, d.rev) : "") +
      '<p class="r-text">' + m.text + "</p>" +
      '<p class="r-cat">— ' + c.cat + "より</p>" +
      R.detailHTML(d.i, d.rev, mode === 1);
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

  reset();
})();
