// 1枚引きの共通の動き（混ぜる → 扇から選ぶ → めくる）。2027/ と yes-no/ が使う。
// OneCard({ pickHint, again, rev: 逆位置も出すか, onShow(カード番号, 逆位置か, まだこの回か()) })
window.OneCard = function (opt) {
  "use strict";
  var S = window.Site, CARDS = window.CARDS, $ = S.$, T = S.t, esc = S.esc, reduce = S.reduce, BACK = S.BACK;
  var stage = $("stage"), slots = $("slots"), deckEl = $("deck"), fan = $("fan"), readings = $("readings"), hint = $("hint"), drawBtn = $("drawBtn");
  var order = [], busy = false, picked = -1, rev = false, open = false, run = 0;

  stage.className = "stage spread-1 is-idle";
  for (var n = 0; n < 7; n++) deckEl.insertAdjacentHTML("beforeend", '<img src="' + BACK + '" alt="" style="--i:' + n + '">');

  async function shuffle() {
    if (busy) return;
    busy = true; picked = -1; open = false; run++;
    drawBtn.hidden = true;
    readings.innerHTML = ""; fan.innerHTML = "";
    slots.innerHTML = '<div class="slot"><div class="slot-place"></div></div>';
    stage.className = "stage spread-1 is-shuffling";
    hint.textContent = T("カードを混ぜているよ…", "Shuffling the cards…");
    order = CARDS.map(function (_, i) { return i; });
    for (var j = order.length - 1; j > 0; j--) {
      var k = Math.floor(Math.random() * (j + 1)), t = order[j]; order[j] = order[k]; order[k] = t;
    }
    await S.wait(1700);
    stage.className = "stage spread-1 is-fanned";
    fan.innerHTML = order.map(function (_, i) {
      return '<button class="fan-card" style="--t:' + (i / (order.length - 1) - 0.5).toFixed(3) + ";--d:" + (i * 0.025).toFixed(3) + 's" data-k="' + i +
        '" aria-label="' + T((i + 1) + "枚目のカードを選ぶ", "Choose card " + (i + 1)) + '"><img src="' + BACK + '" alt=""></button>';
    }).join("");
    hint.textContent = opt.pickHint;
    busy = false;
  }

  function pick(btn) {
    if (busy || picked >= 0) return;
    picked = order[Number(btn.dataset.k)];
    rev = !!opt.rev && Math.random() < 0.5;
    var c = CARDS[picked], from = btn.getBoundingClientRect();
    btn.classList.add("is-picked");
    var place = slots.querySelector(".slot-place");
    place.innerHTML = '<button class="card" aria-label="' + T("カードをめくる", "Turn over the card") + '"><div class="card-inner">' +
      '<div class="card-face back"><img src="' + BACK + '" alt=""></div><div class="card-face front' + (rev ? " is-rev" : "") + '"><img src="' + S.cardImg(picked) + '" alt="' +
      esc(T(c.name + "のカード（" + c.cat + "）", c.name + " card (" + c.cat + ")")) + '"></div></div></button>';
    var card = place.firstChild, to = card.getBoundingClientRect();
    if (!reduce) {
      var dx = from.left + from.width / 2 - (to.left + to.width / 2), dy = from.top + from.height / 2 - (to.top + to.height / 2);
      card.animate([{ transform: "translate(" + dx + "px," + dy + "px) scale(" + (from.width / to.width) + ")" }, { transform: "none" }],
        { duration: 650, easing: "cubic-bezier(.2,.8,.3,1)" });
    }
    stage.classList.add("is-chosen");
    hint.textContent = T("カードをタップしてめくってね", "Tap the card to turn it over");
  }

  function flip(el) {
    if (open) return;
    open = true;
    var i = picked, r = rev, my = run;
    el.classList.add("is-open");
    el.setAttribute("aria-label", CARDS[i].name + (opt.rev ? (r ? T("（逆位置）", " (reversed)") : T("（正位置）", " (upright)")) : ""));
    hint.textContent = "";
    setTimeout(function () { el.classList.add("flash"); S.burst(el); }, reduce ? 0 : 380);
    setTimeout(function () {
      stage.classList.add("is-done");   // 扇が縮む動きを終わらせてから、結果の位置を決める
      opt.onShow(i, r, function () { return my === run; });
      drawBtn.textContent = opt.again;
      drawBtn.hidden = false;
      readings.firstElementChild.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }, reduce ? 0 : 900);
  }

  drawBtn.addEventListener("click", shuffle);
  deckEl.addEventListener("click", function () { if (stage.classList.contains("is-idle")) shuffle(); });
  fan.addEventListener("click", function (e) { var b = e.target.closest(".fan-card"); if (b) pick(b); });
  slots.addEventListener("click", function (e) { var b = e.target.closest(".card"); if (b) flip(b); });
};
