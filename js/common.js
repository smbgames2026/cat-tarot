// 全ページ共通: 星空の背景・金の粒・小さな道具。各ページは <body data-root="../"> のようにサイトの根元への相対パスを書く。
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };
  var root = document.body.dataset.root || "";   // 画像・CSS・JS のある、サイトの根元への相対パス
  // 言語（2026-12-16 英語版を追加）。英語のページは /en/ の下にあり、<html lang="en">。T(日本語, 英語) で文を選ぶ
  var lang = document.documentElement.lang === "en" ? "en" : "ja";
  var T = function (ja, en) { return lang === "en" ? en : ja; };
  var home = root + (lang === "en" ? "en/" : "");   // その言語のトップ（ページへのリンクはこちらから）

  // ---- 星空の背景 -----------------------------------------------------------
  (function sky() {
    var c = $("sky");
    if (!c) return;
    var ctx = c.getContext("2d"), stars = [], shoot = null, dpr = 1, w = 0, h = 0, next = 3000;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = innerWidth; h = innerHeight;
      c.width = w * dpr; c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(w * h / 5200);
      stars = [];
      for (var i = 0; i < n; i++) {
        stars.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.2 + 0.3,
          p: Math.random() * Math.PI * 2, s: 0.4 + Math.random() * 1.4, gold: Math.random() < 0.25 });
      }
    }
    function frame(t) {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i], a = reduce ? 0.7 : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(s.p + t / 1000 * s.s));
        ctx.globalAlpha = a;
        ctx.fillStyle = s.gold ? "#ffe3a0" : "#dfe6ff";
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill();
        if (s.r > 1.25 && a > 0.85) {  // 明るい星には十字の光
          ctx.globalAlpha = (a - 0.85) * 3;
          ctx.fillRect(s.x - s.r * 4, s.y - 0.4, s.r * 8, 0.8);
          ctx.fillRect(s.x - 0.4, s.y - s.r * 4, 0.8, s.r * 8);
        }
      }
      if (!reduce) {
        if (!shoot && t > next) {
          shoot = { x: Math.random() * w * 0.8 + w * 0.2, y: Math.random() * h * 0.4, t: t };
          next = t + 5000 + Math.random() * 7000;
        }
        if (shoot) {
          var k = (t - shoot.t) / 900;
          if (k > 1) shoot = null;
          else {
            var x = shoot.x - k * 260, y = shoot.y + k * 130;
            var g = ctx.createLinearGradient(x, y, x + 120, y - 60);
            g.addColorStop(0, "rgba(255,236,178," + (1 - k) + ")");
            g.addColorStop(1, "rgba(255,236,178,0)");
            ctx.globalAlpha = 1; ctx.strokeStyle = g; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 120, y - 60); ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      if (!reduce) requestAnimationFrame(frame);
    }
    size();
    addEventListener("resize", size);
    requestAnimationFrame(frame);
  })();

  // ---- 金の粒（canvas#sparks があるページだけ） ---------------------------------
  var burst = (function () {
    var c = $("sparks");
    if (!c) return function () {};
    var ctx = c.getContext("2d"), ps = [], running = false, dpr = 1;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = innerWidth * dpr; c.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size(); addEventListener("resize", size);
    function step() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ps = ps.filter(function (p) { return p.life > 0; });
      ps.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.06; p.vx *= 0.985; p.life -= 1;
        var a = Math.min(1, p.life / 40);
        ctx.globalAlpha = a;
        ctx.fillStyle = p.c;
        if (p.star) {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.life / 10);
          ctx.fillRect(-p.r * 2, -0.6, p.r * 4, 1.2); ctx.fillRect(-0.6, -p.r * 2, 1.2, p.r * 4);
          ctx.restore();
        } else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); }
      });
      ctx.globalAlpha = 1;
      if (ps.length) requestAnimationFrame(step); else running = false;
    }
    return function (el, count) {
      if (reduce) return;
      var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var cols = ["#ffecb2", "#deb86e", "#fff7e0", "#c99a4a"];
      for (var i = 0; i < (count || 90); i++) {
        var ang = Math.random() * 6.283, sp = 1.5 + Math.random() * 5;
        ps.push({ x: cx + (Math.random() - 0.5) * r.width * 0.6, y: cy + (Math.random() - 0.5) * r.height * 0.6,
          vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 2, r: 0.8 + Math.random() * 2.2,
          life: 50 + Math.random() * 60, c: cols[i % 4], star: Math.random() < 0.35 });
      }
      if (!running) { running = true; requestAnimationFrame(step); }
    };
  })();

  // ---- 今いるページのメニューに印を付ける ------------------------------------------
  var here = document.body.dataset.page;
  document.querySelectorAll(".site-nav a").forEach(function (a) {
    if (a.dataset.page === here) a.setAttribute("aria-current", "page");
  });

  // ---- アクセス数の計測（Cloudflare Web Analytics） ------------------------------------
  // Cloudflare でサイトを登録したときにもらえる token をここ1か所に入れる。空のあいだは何も送らない。
  // 手もとの確認（localhost・127.0.0.1）では数えない
  var CF_TOKEN = "c56fb2d764ad4a008e352bc10e51dcc6";  // smbgames.net（2026-12-19 SMB Games 用アカウントで登録）
  if (CF_TOKEN && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) {
    var cf = document.createElement("script");
    cf.type = "module";  // Cloudflare が出したコードと同じ読み込み方（module は自動で後回しに実行される）
    cf.src = "https://static.cloudflareinsights.com/beacon.min.js";
    cf.setAttribute("data-cf-beacon", JSON.stringify({ token: CF_TOKEN }));
    document.head.appendChild(cf);
  }

  // ---- LINE スタンプの宣伝 ---------------------------------------------------------
  // 販売ページの URL はここ1か所だけ。空のあいだは、リンクの代わりに「LINE STORE で検索してね」と出す
  var STAMP_URL = "https://store.line.me/stickershop/product/38717497/ja";
  var STAMP_TITLE = "猫タロット アールヌーヴォー";   // ストアでの名前（日本語のまま）
  function stampImg(n) { return root + "img/stamps/" + String(n).padStart(2, "0") + ".webp"; }  // n: スタンプ番号 1〜24（カード i は i+1）
  function stampButton() {
    return STAMP_URL ?
      '<a class="btn stamp-buy" href="' + STAMP_URL + '" target="_blank" rel="noopener">' + T("LINE STORE で見る", "See on LINE STORE") + "</a>" :
      '<p class="stamp-search">' + T("LINE STORE で「" + STAMP_TITLE + "」を検索してね", "Search “" + STAMP_TITLE + "” on LINE STORE") + "</p>";
  }
  document.querySelectorAll("[data-stamp-buy]").forEach(function (el) { el.innerHTML = stampButton(); });
  // 占いのあとに出す宣伝。cards: 引いたカードの番号（重複なし、先頭から最大4枚を見せる）
  function stampPromo(cards) {
    var seen = [], list = [];
    cards.forEach(function (i) { if (seen.indexOf(i) < 0) { seen.push(i); list.push(i); } });
    list = list.slice(0, 4);
    return '<aside class="stamp-promo"><p class="sp-lead">' +
      T((list.length === 1 ? "この猫は" : "この猫たちは") + "、LINEスタンプにもなっているよ",
        (list.length === 1 ? "This cat is also a LINE sticker!" : "These cats are also LINE stickers!")) + "</p>" +
      '<div class="sp-imgs">' + list.map(function (i) {
        return '<img src="' + stampImg(i + 1) + '" alt="' + (window.CARDS ? T(window.CARDS[i].name + "のスタンプ", window.CARDS[i].name + " sticker") : "") + '" loading="lazy">';
      }).join("") + "</div>" +
      '<p class="sp-links"><a href="' + home + 'stamps/">' + T("スタンプを全部見る", "See all the stickers") + "</a></p>" + stampButton() + "</aside>";
  }

  // ---- 結果のシェア ---------------------------------------------------------------
  // X・LINE へは、押したときだけ移動する（ページから自動で送るものはない）。送る文に、二択で入力した名前などは入れない
  var HASHTAG = T("猫タロット", "CatTarot");
  function pageUrl() {
    var c = document.querySelector('link[rel="canonical"]');
    return c ? c.href : location.href.split("#")[0];
  }
  function shareBlock(text) {
    var url = pageUrl(), enc = encodeURIComponent;
    var x = "https://twitter.com/intent/tweet?text=" + enc(text) + "&url=" + enc(url) + "&hashtags=" + enc(HASHTAG);
    var line = "https://line.me/R/share?text=" + enc(text + "\n" + url);
    return '<div class="share" data-text="' + esc(text) + '"><p class="share-lead">' + T("結果をシェアする", "Share your reading") + '</p><div class="share-btns">' +
      '<a class="share-btn share-x" href="' + x + '" target="_blank" rel="noopener">' + T("X でポスト", "Post on X") + "</a>" +
      '<a class="share-btn share-line" href="' + line + '" target="_blank" rel="noopener">' + T("LINE で送る", "Send on LINE") + "</a>" +
      (navigator.share ? '<button class="share-btn share-more" type="button">' + T("ほかのアプリ", "Other apps") + "</button>" : "") +
      '<button class="share-btn share-copy" type="button">' + T("文をコピー", "Copy text") + "</button></div></div>";
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".share-more, .share-copy");
    if (!b) return;
    var box = b.closest(".share"), text = box.dataset.text, url = pageUrl();
    if (b.classList.contains("share-more")) {
      navigator.share({ title: T("猫タロット", "Cat Tarot"), text: text + " #" + HASHTAG, url: url }).catch(function () {});
    } else {
      (navigator.clipboard ? navigator.clipboard.writeText(text + " #" + HASHTAG + "\n" + url) : Promise.reject())
        .then(function () { b.textContent = T("コピーしました", "Copied"); })
        .catch(function () { b.textContent = T("コピーできませんでした", "Couldn't copy"); });
      setTimeout(function () { b.textContent = T("文をコピー", "Copy text"); }, 2500);
    }
  });
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  var CARD_SLUG = ["fool", "magician", "high-priestess", "empress", "emperor", "hierophant", "lovers", "chariot", "strength", "hermit", "wheel-of-fortune", "justice", "hanged-man", "death", "temperance", "devil", "tower", "star", "moon", "sun", "judgement", "world"];
  window.Site = {
    shareBlock: shareBlock,
    stampImg: stampImg,
    stampPromo: stampPromo,
    stampTitle: STAMP_TITLE,
    root: root,
    home: home,
    lang: lang,
    t: T,
    reduce: reduce,
    $: $,
    burst: burst,
    // 英語版のカードは名前の札が英語（img/cards/en/）
    cardImg: function (i) { return root + "img/cards/" + (lang === "en" ? "en/" : "") + String(i).padStart(2, "0") + ".webp?v=2"; },
    BACK: root + "img/cards/back.webp?v=7",
    // カードの意味のページ（cards/<slug>/。tools/web_card_pages.py の SLUG と同じ並び）
    cardUrl: function (i) { return home + "cards/" + CARD_SLUG[i] + "/"; },
    cardLink: function (i) { return '<p class="r-more"><a href="' + home + "cards/" + CARD_SLUG[i] + '/">' + T("このカードの意味をくわしく →", "More about this card →") + "</a></p>"; },
    esc: function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); },
    wait: function (ms) { return new Promise(function (r) { setTimeout(r, reduce ? 0 : ms); }); }
  };
})();
