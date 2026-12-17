// ネイタルチャートの画面（2026-12-17。日本語と英語）。計算は js/astro.js、文章と場所は window.NATAL（tools/web_natal.py が書く）
(function () {
  "use strict";
  var S = window.Site, T = S.t, esc = S.esc, $ = S.$, A = window.Astro, D = window.NATAL;
  var SIGNS = D.signs, BODY = {};
  D.bodies.forEach(function (b) { BODY[b.id] = b; });
  var GLYPH = { sun: "☉", moon: "☽", mercury: "☿", venus: "♀", mars: "♂" };
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function pad(n) { return String(n).padStart(2, "0"); }
  function clock(h, mi) { return (h % 12 || 12) + ":" + pad(mi) + (h < 12 ? " AM" : " PM"); }   // 英語の時刻
  var EL = { fire: "#c0606f", earth: "#8f9a5a", air: "#5fa79b", water: "#5577b0" };

  // 解説ページ（見方）でも同じ円を描けるようにする。入力欄のないページでは、ここで終わり
  // tr: 今の星（今の運勢のページ）。あれば外側の輪に描く
  window.NatalWheel = function (c, tr) {
    return wheel(c, ["sun", "moon", "mercury", "venus", "mars"].map(function (id) { return { id: id, lon: c[id] }; }), tr);
  };
  var form = $("nForm");
  if (!form) return;

  // ---- 入力欄 ----------------------------------------------------------------------
  function opts(sel, from, to, label, def) {
    var h = "";
    for (var i = from; i <= to; i++) h += '<option value="' + i + '"' + (i === def ? " selected" : "") + ">" + label(i) + "</option>";
    sel.innerHTML = h;
  }
  var thisYear = new Date().getFullYear();
  opts($("nYear"), 1930, thisYear, function (i) { return T(i + "年", String(i)); }, 1995);
  opts($("nMonth"), 1, 12, function (i) { return T(i + "月", MONTHS[i - 1]); }, 1);
  opts($("nHour"), 0, 23, function (i) { return T(i + "時", (i % 12 || 12) + (i < 12 ? " AM" : " PM")); }, 12);
  opts($("nMin"), 0, 59, function (i) { return T(pad(i) + "分", ":" + pad(i)); }, 0);
  function fillDays() {
    var y = +$("nYear").value, m = +$("nMonth").value, n = new Date(y, m, 0).getDate(), keep = Math.min(+$("nDay").value || 1, n);
    opts($("nDay"), 1, n, function (i) { return T(i + "日", String(i)); }, keep);
  }
  $("nYear").addEventListener("change", fillDays);
  $("nMonth").addEventListener("change", fillDays);
  fillDays();
  $("nNoTime").addEventListener("change", function () {
    $("nHour").disabled = $("nMin").disabled = this.checked;
  });

  // 入力した生まれの情報は、ネイタルチャートと今の運勢のページで使い回せるよう、このタブを閉じるまでブラウザの中に残す
  // （sessionStorage。どこにも送らない。プライバシーのページに書いてある）。場所の番号は言語ごとにちがうので、キーを分ける
  var KEY = "catTarotBirth-" + S.lang;
  (function prefill() {
    try {
      var v = JSON.parse(sessionStorage.getItem(KEY));
      if (!v) return;
      $("nYear").value = v.y; $("nMonth").value = v.m; fillDays(); $("nDay").value = v.d;
      $("nHour").value = v.h; $("nMin").value = v.mi; $("nNoTime").checked = !!v.noTime;
      $("nHour").disabled = $("nMin").disabled = !!v.noTime;
      if (D.places[v.place]) $("nPlace").value = v.place;
    } catch (e) { /* 使えないブラウザでは何もしない */ }
  })();
  function readForm() {
    var y = +$("nYear").value, m = +$("nMonth").value, d = +$("nDay").value;
    var noTime = $("nNoTime").checked, pi = +$("nPlace").value, p = D.places[pi], tz = p[2];
    var h = noTime ? 12 : +$("nHour").value, mi = noTime ? 0 : +$("nMin").value;
    try { sessionStorage.setItem(KEY, JSON.stringify({ y: y, m: m, d: d, h: +$("nHour").value, mi: +$("nMin").value, noTime: noTime, place: pi })); } catch (e) { /* 残せなくても占いは続ける */ }
    var place = $("nPlace").selectedOptions[0].textContent;
    return {
      noTime: noTime,
      c: A.chart(A.toUTC(y, m, d, h, mi, tz), noTime ? undefined : p[0], p[1]),
      edge: noTime ? [A.chart(A.toUTC(y, m, d, 0, 0, tz)), A.chart(A.toUTC(y, m, d, 23, 59, tz))] : null,
      when: T(y + "年" + m + "月" + d + "日 " + (noTime ? "（時刻不明・正午で計算）" : h + "時" + pad(mi) + "分") + "　" + place,
        MONTHS[m - 1] + " " + d + ", " + y + ", " + (noTime ? "time unknown (calculated for noon)" : clock(h, mi)) + " · " + place)
    };
  }
  // 今の運勢のページ（form の data-mode="transit"）は、ここまでの部品を使って自分で結果を出す
  window.Natal = { readForm: readForm, signOf: signOf, deg: deg, BODY: BODY, GLYPH: GLYPH, houseName: houseName, MONTHS: MONTHS, pad: pad, wheel: wheel };
  if (form.dataset.mode === "transit") return;

  // ---- 計算 --------------------------------------------------------------------------
  function signOf(lon) { return SIGNS[Math.floor(A.norm(lon) / 30) % 12]; }
  function deg(lon) { return Math.floor(A.norm(lon) % 30); }

  $("nForm").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var f = readForm();
    render(f.c, f.edge, f.when);
  });

  // ---- 結果 --------------------------------------------------------------------------
  function render(c, edge, when) {
    var ids = ["sun", "moon", "asc", "mercury", "venus", "mars"].filter(function (id) { return typeof c[id] === "number"; });
    var rows = ids.map(function (id) {
      var lon = c[id], s = signOf(lon), note = "";
      if (edge && id !== "asc") {
        var a = signOf(edge[0][id]), b = signOf(edge[1][id]);
        if (a !== b) note = T("生まれた時刻によっては" + (a === s ? b : a).name + "のこともあります", "Depending on your birth time, this could be " + (a === s ? b : a).name);
      }
      var dg = A.norm(lon) % 30;
      if (!note && (dg < 0.2 || dg > 29.8)) note = T("星座の境目です。" + signOf(lon + (dg < 0.2 ? -1 : 1)).name + "の性質もあわせ持ちます", "Right on the cusp, so it also carries some of " + signOf(lon + (dg < 0.2 ? -1 : 1)).name + "'s nature");
      var house = c.houses && id !== "asc" ? A.houseOf(lon, c.houses) : 0;   // アセンダントは1ハウスの始まりそのもの
      return { id: id, lon: lon, sign: s, deg: deg(lon), note: note, house: house };
    });
    var get = function (id) { return rows.filter(function (r) { return r.id === id; })[0]; };
    var head = ["sun", "moon", "asc"].filter(get).map(function (id) { return BODY[id].name + T("：", ": ") + get(id).sign.name; });

    var box = $("nResult");
    box.innerHTML =
      '<article class="n-card">' +
      '<p class="h-date">' + esc(when) + "</p>" +
      '<h2 class="n-head">' + head.map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("") + "</h2>" +
      '<div class="n-top">' + wheel(c, rows) +
      '<table class="n-table">' + (c.houses ? "<thead><tr><th></th><th>" + T("星座", "Sign") + "</th><th></th><th>" + T("ハウス", "House") + "</th></tr></thead>" : "") +
      "<tbody>" + rows.map(function (r) {
        return "<tr><th><span class=\"n-gl\">" + (GLYPH[r.id] ? GLYPH[r.id] + "︎" : "AC") + "</span>" + esc(BODY[r.id].name) + "</th>" +
          '<td><span class="h-sym" aria-hidden="true">' + r.sign.sym + "</span>" + esc(r.sign.name) + "</td><td>" + r.deg + "°</td>" +
          (c.houses ? '<td class="n-hcol">' + (r.house || "") + "</td>" : "") + "</tr>";
      }).join("") + "</tbody></table></div>" +
      '<p class="n-howto"><a href="guide/">' + T("このチャートの見方は？", "How do I read this chart?") + '</a>' +
      ' ・ <a href="../transit/">' + T("今の星との関係（今の運勢）を見る →", "See today's transits for this chart →") + "</a></p>" +
      (edge ? '<p class="n-warn">' + T("時刻がわからないため、アセンダントとハウスは出していません。月は1日で約13度動くので、生まれた時刻によって星座が変わることがあります。",
        "Without a birth time, the Ascendant and houses can't be shown. The Moon moves about 13° a day, so its sign may depend on the time you were born.") + "</p>" : "") +
      '<div class="n-reads">' + rows.map(function (r) {
        var s = r.sign;
        return '<section class="n-read n-' + s.el + '">' +
          '<a class="n-cat" href="../#p-' + s.id + '"><img src="' + S.cardImg(s.card) + '" alt="' + esc(T(s.cat + "のカード", s.cat + " card")) + '" width="300" height="514" loading="lazy"></a>' +
          "<div><h3><span class=\"n-gl\">" + (GLYPH[r.id] ? GLYPH[r.id] + "︎" : "AC") + "</span>" + esc(BODY[r.id].name) +
          "<small>" + esc(BODY[r.id].mean) + "</small></h3>" +
          '<p class="n-sign"><span class="h-sym" aria-hidden="true">' + s.sym + "</span>" + esc(s.name) + " " + r.deg + "°</p>" +
          (r.note ? '<p class="n-note">' + esc(r.note) + "</p>" : "") +
          "<p>" + esc(D.read[r.id][s.id]) + "</p>" +
          (r.house ? '<p class="n-house"><b>' + houseName(r.house) + "</b>" + T("：", ": ") + esc(D.houses.theme[r.house - 1]) + "</p>" +
            "<p>" + esc(D.houses.read[r.id][r.house - 1]) + "</p>" : "") +
          '<p class="n-by">' + T("見守る猫：", "Guardian cat: ") + esc(s.cat) +
          (r.id === "sun" ? '<br><a href="../#today-' + s.id + '">' + esc(T(s.name + "の今日の運勢を見る", "See today's fortune for " + s.name)) + "</a>" : "") + "</p></div></section>";
      }).join("") + "</div>" +
      (c.houses ? houseList(c, rows) : "") +
      aspectList(c, !!edge) +
      S.shareBlock(T("わたしの星の配置は ", "My natal chart: ") + head.join(T("／", " / "))) +
      "</article>";
    box.scrollIntoView({ behavior: S.reduce ? "auto" : "smooth", block: "start" });
    box.focus({ preventScroll: true });
  }

  // ---- アスペクト -----------------------------------------------------------------------

  function aspectsOf(c) { return A.aspects(c, ["sun", "moon", "mercury", "venus", "mars"]); }   // 解説ページでも使うので、関数の中に書く
  function grp(type) { return type === "conj" ? "c" : (type === "square" || type === "opp") ? "h" : "s"; }
  function aspectList(c, noTime) {
    var list = aspectsOf(c), AT = D.aspects.type;
    var h = '<h3 class="n-sub">' + T("星どうしの角度（アスペクト）", "Aspects: Angles Between Planets") + "</h3>" +
      '<p class="n-sub-lead">' + T("星どうしが特別な角度にあると、おたがいの力が結びつきます。青い線は調和、赤い線は緊張の角度です。",
        "When two planets form a special angle, their energies link up. Blue lines are harmonious angles; red lines are tense ones.") + "</p>";
    if (!list.length) return h + '<p class="n-none">' + T("主なアスペクトはありません。それぞれの星が、自分のペースで自由に力を出すタイプです。",
      "There are no major aspects. Each planet works freely, at its own pace.") + "</p>";
    return h + (noTime ? '<p class="n-warn">' + T("月は1日で約13度動くので、月のアスペクトは生まれた時刻によって変わることがあります。",
      "The Moon moves about 13° a day, so its aspects may change with your birth time.") + "</p>" : "") +
      '<ul class="n-asps">' + list.map(function (x) {
        var t = AT[x.type], text = D.aspects.pair[x.a + "-" + x.b][grp(x.type)];
        return '<li class="n-asp n-asp-' + grp(x.type) + '"><p class="na-head"><span class="n-gl">' + GLYPH[x.a] + "\ufe0e</span>" + esc(BODY[x.a].name) +
          ' <span class="na-sym" aria-hidden="true">' + t[1] + "\ufe0e</span> " + '<span class="n-gl">' + GLYPH[x.b] + "\ufe0e</span>" + esc(BODY[x.b].name) + "</p>" +
          '<p class="na-type">' + esc(t[0]) + '<span class="na-orb">' + T("誤差 ", "orb ") + x.orb.toFixed(1) + "°</span><br><small>" + esc(t[2]) + "</small></p>" +
          "<p>" + esc(text) + "</p></li>";
      }).join("") + "</ul>";
  }

  // ---- ハウス ---------------------------------------------------------------------------
  function houseName(n) { return T("第" + n + "ハウス", "House " + n); }
  function houseList(c, rows) {
    return '<h3 class="n-sub">' + T("12のハウス", "The 12 Houses") + "</h3>" +
      '<p class="n-sub-lead">' + T("ハウスは、人生の場面を12に分けた部屋です。天体が入っている部屋は、あなたが力をそそぎやすい場面です。",
        "The houses divide life into 12 rooms. A room with planets in it is an area of life where you tend to put your energy.") + "</p>" +
      '<ol class="n-houses">' + c.houses.map(function (lon, i) {
        var s = signOf(lon), inside = rows.filter(function (r) { return r.house === i + 1; });
        return '<li class="' + (inside.length ? "is-full" : "") + '"><b class="nh-no">' + (i + 1) + "</b>" +
          '<span class="nh-theme">' + esc(D.houses.theme[i]) + "</span>" +
          '<span class="nh-sign"><span class="h-sym" aria-hidden="true">' + s.sym + "</span>" + esc(s.name) + " " + deg(lon) + "°</span>" +
          '<span class="nh-pl">' + inside.map(function (r) { return '<span title="' + esc(BODY[r.id].name) + '">' + GLYPH[r.id] + "\ufe0e</span>"; }).join("") + "</span></li>";
      }).join("") + "</ol>";
  }

  // ---- 円のチャート（SVG）。アセンダントを左に置く（時刻不明なら牡羊座0度を左） ---------------------
  function wheel(c, rows, tr) {
    var W = 420, cx = 210, cy = 210, R1 = 204, R2 = 170, R3 = 118, base = typeof c.asc === "number" ? c.asc : 0;
    function pt(r, lon) {
      var a = (180 + lon - base) * Math.PI / 180;
      return [(cx + r * Math.cos(a)).toFixed(1), (cy - r * Math.sin(a)).toFixed(1)];
    }
    var M = tr ? 34 : 0;   // 今の星を描く余白
    var o = ['<svg class="n-wheel' + (tr ? " n-wheel-tr" : "") + '" viewBox="' + (-M) + " " + (-M) + " " + (W + 2 * M) + " " + (W + 2 * M) + '" role="img" aria-label="' + T("ネイタルチャートの円", "Natal chart wheel") + '">'];
    SIGNS.forEach(function (s, k) {
      var a = pt(R1, k * 30), b = pt(R1, k * 30 + 30), c2 = pt(R2, k * 30 + 30), d = pt(R2, k * 30), g = pt((R1 + R2) / 2, k * 30 + 15);
      o.push('<path d="M' + a + "A" + R1 + " " + R1 + " 0 0 0 " + b + "L" + c2 + "A" + R2 + " " + R2 + " 0 0 1 " + d + 'Z" fill="' + EL[s.el] + '" fill-opacity=".28"/>');
      o.push('<text x="' + g[0] + '" y="' + g[1] + '" class="nw-sign">' + s.sym + "</text>");
      var l1 = pt(R3, k * 30), l2 = pt(R1, k * 30);
      o.push('<line x1="' + l1[0] + '" y1="' + l1[1] + '" x2="' + l2[0] + '" y2="' + l2[1] + '" class="nw-div"/>');
    });
    [R1, R2, R3].forEach(function (r) { o.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" class="nw-ring"/>'); });
    // 内側の円（R5）にアスペクトの線を引く。R3〜R5 の帯にハウスの区切りと番号
    var R5 = 94;
    o.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + R5 + '" class="nw-ring nw-inner"/>');
    if (c.houses) {
      c.houses.forEach(function (h, i) {
        var p1 = pt(R3, h), p2 = pt(R5, h);
        o.push('<line x1="' + p1[0] + '" y1="' + p1[1] + '" x2="' + p2[0] + '" y2="' + p2[1] + '" class="' + (i % 3 ? "nw-house" : "nw-axis") + '"/>');
        var mid = h + A.norm(c.houses[(i + 1) % 12] - h) / 2, q = pt((R3 + R5) / 2, mid);
        o.push('<text x="' + q[0] + '" y="' + q[1] + '" class="nw-hno">' + (i + 1) + "</text>");
      });
    }
    // 線: 今の運勢では「今の星 → 生まれた星」のアスペクト、ふだんは生まれた星どうし
    (tr ? tr.asps : aspectsOf(c)).forEach(function (x) {
      if (x.type === "conj") return;   // 重なっている星は線にしない
      var p1 = pt(R5, tr ? tr.c[x.a] : c[x.a]), p2 = pt(R5, c[x.b]);
      o.push('<line x1="' + p1[0] + '" y1="' + p1[1] + '" x2="' + p2[0] + '" y2="' + p2[1] + '" class="nw-asp nw-' + (x.type === "square" || x.type === "opp" ? "hard" : "soft") + '"/>');
    });
    if (typeof c.asc === "number") {
      [["AC", c.asc], ["DC", c.asc + 180], ["MC", c.mc], ["IC", c.mc + 180]].forEach(function (x) {
        var q = pt(R5 - 11, x[1]);
        o.push('<text x="' + q[0] + '" y="' + q[1] + '" class="nw-ax">' + x[0] + "</text>");
      });
    }
    // 天体。近いものは少しずらして重ならないようにする
    var ps = rows.filter(function (r) { return GLYPH[r.id]; }).map(function (r) { return { id: r.id, lon: A.norm(r.lon), at: A.norm(r.lon) }; })
      .sort(function (a, b) { return a.lon - b.lon; });
    for (var i = 1; i < ps.length; i++) if (ps[i].at - ps[i - 1].at < 10) ps[i].at = ps[i - 1].at + 10;
    ps.forEach(function (p) {
      var t1 = pt(R2, p.lon), t2 = pt(R2 - 8, p.lon), g = pt(R2 - 24, p.at), n = pt(R2 - 44, p.at);
      o.push('<line x1="' + t1[0] + '" y1="' + t1[1] + '" x2="' + t2[0] + '" y2="' + t2[1] + '" class="nw-tick"/>');
      o.push('<text x="' + g[0] + '" y="' + g[1] + '" class="nw-pl">' + GLYPH[p.id] + "︎</text>");
      o.push('<text x="' + n[0] + '" y="' + n[1] + '" class="nw-deg">' + Math.floor(p.lon % 30) + "°</text>");
    });
    if (tr) {   // 今の星。外側の輪のさらに外に、青緑で
      o.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (R1 + 34) + '" class="nw-ring nw-tr-ring"/>');
      var ts = ["sun", "moon", "mercury", "venus", "mars"].map(function (id) { return { id: id, lon: A.norm(tr.c[id]), at: A.norm(tr.c[id]) }; })
        .sort(function (a, b) { return a.lon - b.lon; });
      for (var j = 1; j < ts.length; j++) if (ts[j].at - ts[j - 1].at < 9) ts[j].at = ts[j - 1].at + 9;
      ts.forEach(function (p) {
        var t1 = pt(R1, p.lon), t2 = pt(R1 + 7, p.lon), g = pt(R1 + 20, p.at);
        o.push('<line x1="' + t1[0] + '" y1="' + t1[1] + '" x2="' + t2[0] + '" y2="' + t2[1] + '" class="nw-tick nw-tr"/>');
        o.push('<text x="' + g[0] + '" y="' + g[1] + '" class="nw-pl nw-tr">' + GLYPH[p.id] + "\ufe0e</text>");
      });
    }
    o.push("</svg>");
    return o.join("");
  }
})();
