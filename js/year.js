// 2027年の運勢（2027/）。1枚引いて、年のテーマを読む。文章はページ下の一覧（.y-item）から読む。
// 結果の画像はこの端末の中で canvas に描くだけで、どこにも送らない。
(function () {
  "use strict";
  var S = window.Site, CARDS = window.CARDS, $ = S.$, T = S.t, esc = S.esc, reduce = S.reduce, BACK = S.BACK;
  var stage = $("stage"), slots = $("slots"), deckEl = $("deck"), fan = $("fan"), readings = $("readings"), hint = $("hint"), drawBtn = $("drawBtn");
  var order = [], busy = false, picked = -1, open = false, run = 0;

  function text(i) {
    var o = {};
    document.querySelectorAll('.y-item[data-i="' + i + '"] [data-f]').forEach(function (el) { o[el.dataset.f] = el.textContent; });
    return o;
  }

  function idle() {
    stage.className = "stage spread-1 is-idle";
    deckEl.innerHTML = "";
    for (var i = 0; i < 7; i++) deckEl.insertAdjacentHTML("beforeend", '<img src="' + BACK + '" alt="" style="--i:' + i + '">');
  }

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
    hint.textContent = T("2027年の1枚をえらんでね", "Pick your card for 2027");
    busy = false;
  }

  function pick(btn) {
    if (busy || picked >= 0) return;
    picked = order[Number(btn.dataset.k)];
    var c = CARDS[picked], from = btn.getBoundingClientRect();
    btn.classList.add("is-picked");
    var place = slots.querySelector(".slot-place");
    place.innerHTML = '<button class="card" aria-label="' + T("カードをめくる", "Turn over the card") + '"><div class="card-inner">' +
      '<div class="card-face back"><img src="' + BACK + '" alt=""></div><div class="card-face front"><img src="' + S.cardImg(picked) + '" alt="' +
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
    var i = picked, my = run;
    el.classList.add("is-open");
    el.setAttribute("aria-label", CARDS[i].name);
    hint.textContent = "";
    setTimeout(function () { el.classList.add("flash"); S.burst(el); }, reduce ? 0 : 380);
    setTimeout(function () { show(i, my); }, reduce ? 0 : 900);
  }

  function show(i, my) {
    var c = CARDS[i], t = text(i);
    var labels = T({ work: "仕事・学び", love: "人づきあい・恋", money: "お金・くらし", step: "はじめの一歩" },
      { work: "Work & study", love: "People & love", money: "Money & home", step: "First step" });
    readings.innerHTML = '<article class="reading y-reading"><p class="r-no">' + c.no + (c.en ? " · " + c.en : "") + " — " + c.name + "</p>" +
      "<h2>" + esc(t.theme) + "</h2>" +
      '<p class="r-text">' + esc(t.text) + "</p>" + '<p class="r-cat">— ' + T(c.cat + "より", "from " + c.cat) + "</p>" +
      '<dl class="r-detail">' + ["work", "love", "money", "step"].map(function (k) {
        return "<dt>" + esc(labels[k]) + "</dt><dd>" + esc(t[k]) + "</dd>";
      }).join("") + "</dl>" + S.cardLink(i) + "</article>" +
      '<div class="y-save" id="ySave"></div>' +
      S.shareBlock(T("2027年の運勢は「" + c.name + "」\n" + t.theme + "\n— " + c.cat + "より", "My card for 2027: " + c.name + "\n" + t.theme + "\n— from " + c.cat)) +
      S.stampPromo([i]);
    drawBtn.textContent = T("もう一度引く", "Draw again");
    drawBtn.hidden = false;
    readings.firstElementChild.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    makeImage(i, t).then(function (blob) { if (my === run) saveBox(i, t, blob); })
      .catch(function () { var b = $("ySave"); if (b && my === run) b.remove(); });   // 画像が作れなくても、占いはそのまま読める
  }

  // ---- 結果の画像（1080×1350、SNS の縦長に合う 4:5） ------------------------------------
  function loadImg(src) {
    return new Promise(function (ok, ng) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = ng; im.src = src; });
  }
  async function makeImage(i, t) {
    var c = CARDS[i], W = 1080, H = 1350, JP = '"Kaisei Decol", serif', LAT = '"Cinzel Decorative", "Kaisei Decol", serif';
    var head = T("2027年の運勢", "Your 2027"), stepLabel = T("はじめの一歩", "First step");
    await Promise.all([document.fonts.load("700 60px " + JP, head + t.theme + t.step + stepLabel + c.name), document.fonts.load("700 60px " + LAT, "Aa")]);
    var card = await loadImg(S.cardImg(i));
    var cv = document.createElement("canvas"), x = cv.getContext("2d");
    cv.width = W; cv.height = H;
    var g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#26335c"); g.addColorStop(.55, "#1b2542"); g.addColorStop(1, "#121a30");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    g = x.createRadialGradient(540, 540, 60, 540, 540, 620);
    g.addColorStop(0, "rgba(222,184,110,.30)"); g.addColorStop(1, "rgba(222,184,110,0)");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (var n = 0; n < 190; n++) {
      x.globalAlpha = .25 + Math.random() * .7;
      x.fillStyle = Math.random() < .35 ? "#ffe3a0" : "#dfe6ff";
      x.beginPath(); x.arc(Math.random() * W, Math.random() * H, .7 + Math.random() * 1.7, 0, 6.283); x.fill();
    }
    x.globalAlpha = 1;
    // 枠: 二重の金の線と、四すみのひし形
    x.strokeStyle = "#deb86e"; x.lineWidth = 3; x.strokeRect(30, 30, W - 60, H - 60);
    x.lineWidth = 1; x.strokeRect(42, 42, W - 84, H - 84);
    [[36, 36], [W - 36, 36], [36, H - 36], [W - 36, H - 36]].forEach(function (p) { diamond(p[0], p[1], 13); });
    function diamond(cx, cy, r) {
      x.fillStyle = "#deb86e"; x.beginPath(); x.moveTo(cx, cy - r); x.lineTo(cx + r, cy); x.lineTo(cx, cy + r); x.lineTo(cx - r, cy); x.fill();
    }
    function line(s, y, size, color, fam) {   // 幅 920 に収まるまで小さくする
      x.textAlign = "center"; x.textBaseline = "alphabetic";
      do { x.font = "700 " + size + "px " + fam; size -= 2; } while (x.measureText(s).width > 920 && size > 18);
      x.fillStyle = color; x.fillText(s, W / 2, y);
    }
    g = x.createLinearGradient(0, 80, 0, 150); g.addColorStop(0, "#ffecb2"); g.addColorStop(1, "#cfa050");
    line(head, 138, 66, g, T(JP, LAT));
    var ch = 730, cw = ch * 70 / 120, cx = (W - cw) / 2, cy = 180;
    x.save(); x.shadowColor = "rgba(0,0,0,.6)"; x.shadowBlur = 40; x.shadowOffsetY = 16; x.drawImage(card, cx, cy, cw, ch); x.restore();
    line(T(c.name + "  ―  " + c.cat, c.name + "  —  " + c.cat), 968, 30, "#f3e9d2", JP);
    g = x.createLinearGradient(0, 985, 0, 1060); g.addColorStop(0, "#ffecb2"); g.addColorStop(1, "#deb86e");
    line(t.theme, 1050, 64, g, T(JP, LAT));
    x.strokeStyle = "rgba(222,184,110,.7)"; x.lineWidth = 1.5;
    x.beginPath(); x.moveTo(300, 1092); x.lineTo(515, 1092); x.moveTo(565, 1092); x.lineTo(780, 1092); x.stroke();
    diamond(540, 1092, 9);
    line(stepLabel, 1146, 25, "#8fcabf", JP);
    line(t.step, 1194, 36, "#f3e9d2", JP);
    line(T("猫タロット", "Cat Tarot") + "   smbgames.net/cat-tarot", 1280, 25, "#deb86e", JP);
    return new Promise(function (ok, ng) { cv.toBlob(function (b) { if (b) ok(b); else ng(); }, "image/jpeg", .92); });
  }

  function saveBox(i, t, blob) {
    var box = $("ySave"), name = "cat-tarot-2027-" + String(i).padStart(2, "0") + ".jpg";
    if (!box) return;
    var fr = new FileReader();   // アプリ内のブラウザでも長押しで保存しやすいように、data: の画像で見せる
    fr.onload = function () {
      box.innerHTML = '<p class="share-lead">' + T("結果の画像", "Your result as an image") + '</p><img src="' + fr.result + '" width="1080" height="1350" alt="' +
        esc(T("2027年の運勢「" + CARDS[i].name + "」", "2027: " + CARDS[i].name) + " " + t.theme) + '">' +
        '<div class="share-btns"><a class="share-btn y-dl" download="' + name + '" href="' + fr.result + '">' + T("画像を保存", "Save image") + "</a></div>" +
        '<p class="note">' + T("ボタンで保存できないときは、画像を長押ししてね。", "If the button doesn't work, press and hold the image.") + "</p>";
      var file = window.File ? new File([blob], name, { type: "image/jpeg" }) : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "share-btn"; b.textContent = T("画像をシェア", "Share image");
        b.addEventListener("click", function () { navigator.share({ files: [file], text: T("#猫タロット ", "#CatTarot ") + document.querySelector('link[rel="canonical"]').href }).catch(function () {}); });
        box.querySelector(".share-btns").appendChild(b);
      }
    };
    fr.readAsDataURL(blob);
  }

  drawBtn.addEventListener("click", shuffle);
  deckEl.addEventListener("click", function () { if (stage.classList.contains("is-idle")) shuffle(); });
  fan.addEventListener("click", function (e) { var b = e.target.closest(".fan-card"); if (b) pick(b); });
  slots.addEventListener("click", function (e) { var b = e.target.closest(".card"); if (b) flip(b); });
  // #star のような住所で来たら、そのカードの文章を開く
  function openHash() { var d = location.hash.length > 1 && $(location.hash.slice(1)); if (d && d.tagName === "DETAILS") { d.open = true; d.scrollIntoView(); } }
  addEventListener("hashchange", openHash); openHash();
  idle();
})();
