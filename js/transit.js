// 今の運勢（トランジット）の画面（2026-12-17。日本語と英語）。
// 生まれた星は js/natal.js の部品（window.Natal）で、今の星は js/astro.js で計算する。文章は window.TRANSIT（tools/web_transit.py が書く）
(function () {
  "use strict";
  var S = window.Site, T = S.t, esc = S.esc, $ = S.$, A = window.Astro, D = window.NATAL, X = window.TRANSIT, N = window.Natal;
  var PL = ["sun", "moon", "mercury", "venus", "mars"];
  var TP = ["sun", "mercury", "venus", "mars"];                  // 影響を読む今の星（月は速すぎるので「今日の気分」だけに使う）
  var NP = ["sun", "moon", "mercury", "venus", "mars", "asc"];   // 影響を受ける生まれた星
  var DAY = 86400000, ORB = 2;                                   // 今の星のアスペクトは 2度まで
  var ASP = [["conj", 0], ["sext", 60], ["square", 90], ["trine", 120], ["opp", 180]];

  // ---- 占う日（今日が初期値） -----------------------------------------------------------
  var now = new Date();
  function iso(d) { return d.getFullYear() + "-" + N.pad(d.getMonth() + 1) + "-" + N.pad(d.getDate()); }
  $("tDate").value = iso(now);
  function noonOf(str) { var p = str.split("-"); return new Date(+p[0], p[1] - 1, +p[2], 12).getTime(); }   // その日の正午（見ている人の時計）
  function fmt(ms) {
    var d = new Date(ms);
    return T((d.getMonth() + 1) + "月" + d.getDate() + "日", N.MONTHS[d.getMonth()] + " " + d.getDate());
  }

  // ---- 計算 --------------------------------------------------------------------------
  function sep(a, b) { var d = A.norm(a - b); return d > 180 ? 360 - d : d; }
  function aspectOf(a, b) {
    var d = sep(a, b), best = null;
    ASP.forEach(function (x) {
      var orb = Math.abs(d - x[1]);
      if (orb <= ORB && (!best || orb < best.orb)) best = { type: x[0], angle: x[1], orb: orb };
    });
    return best;
  }
  function findAsps(trc, nat) {
    var out = [];
    TP.forEach(function (tp) {
      NP.forEach(function (np) {
        if (typeof nat[np] !== "number") return;
        var x = aspectOf(trc[tp], nat[np]);
        if (x) { x.a = tp; x.b = np; out.push(x); }
      });
    });
    return out.sort(function (a, b) { return a.orb - b.orb; });
  }
  // その影響が続くおおよその期間（1日ずつ前後を調べる）
  function period(ms, x, natLon) {
    function inOrb(t) { return Math.abs(sep(A.chart(t)[x.a], natLon) - x.angle) <= ORB; }
    var s = ms, e = ms, i;
    for (i = 0; i < 120 && inOrb(s - DAY); i++) s -= DAY;
    for (i = 0; i < 120 && inOrb(e + DAY); i++) e += DAY;
    return [s, e];
  }
  function speed(ms, id) { var d = A.norm(A.chart(ms + DAY / 2)[id] - A.chart(ms - DAY / 2)[id]); return d > 180 ? d - 360 : d; }
  function retroUntil(ms, id) {   // 逆行が終わるおおよその日。見つからなければ 0
    for (var i = 1; i < 240; i++) if (speed(ms + i * DAY, id) >= 0) return ms + i * DAY;
    return 0;
  }
  function untilLeaves(ms, id, cusps) {   // 今のハウスを出るおおよその日
    var h = A.houseOf(A.chart(ms)[id], cusps);
    for (var i = 1; i < 60; i++) if (A.houseOf(A.chart(ms + i * DAY)[id], cusps) !== h) return ms + i * DAY;
    return 0;
  }
  function grp(type) { return type === "conj" ? "c" : (type === "square" || type === "opp") ? "h" : "s"; }
  function theme(i) { return D.houses.theme[i - 1]; }
  function lower(s) { return S.lang === "en" ? s.charAt(0).toLowerCase() + s.slice(1) : s; }

  $("nForm").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var f = N.readForm(), ms = noonOf($("tDate").value || iso(now));
    render(f, ms);
  });

  // ---- 結果 --------------------------------------------------------------------------
  function render(f, ms) {
    var nat = f.c, trc = A.chart(ms), asps = findAsps(trc, nat);
    var solar = !nat.houses;   // 時刻がわからないときは、太陽の星座を1ハウスとして数える
    var cusps = nat.houses || (function () {
      var base = Math.floor(nat.sun / 30) * 30, out = [];
      for (var i = 0; i < 12; i++) out.push(A.norm(base + 30 * i));
      return out;
    })();
    var retro = ["mercury", "venus", "mars"].filter(function (id) { return speed(ms, id) < 0; });
    var sunH = A.houseOf(trc.sun, cusps), moonH = A.houseOf(trc.moon, cusps), sunTill = untilLeaves(ms, "sun", cusps);
    var dateText = fmt(ms);
    var rows = PL.map(function (id) { return { id: id, lon: nat[id] }; });
    var gl = function (id) { return id === "asc" ? "AC" : N.GLYPH[id] + "︎"; };

    var box = $("nResult");
    box.innerHTML =
      '<article class="n-card">' +
      '<p class="h-date">' + esc(T("生まれ：", "Born: ") + f.when) + "</p>" +
      '<h2 class="n-head"><span>' + esc(T(dateText + "の星の動き", "The Sky on " + dateText)) + "</span></h2>" +
      '<div class="n-top">' + N.wheel(nat, rows, { c: trc, asps: asps }) +
      '<table class="n-table"><thead><tr><th>' + T("今の星", "Now") + "</th><th>" + T("星座", "Sign") + "</th><th></th><th>" + T("ハウス", "House") + "</th></tr></thead><tbody>" +
      PL.map(function (id) {
        var s = N.signOf(trc[id]), r = retro.indexOf(id) >= 0;
        return '<tr><th><span class="n-gl t-gl">' + gl(id) + "</span>" + esc(N.BODY[id].name) + (r ? ' <span class="t-retro" title="' + T("逆行中", "Retrograde") + '">℞</span>' : "") + "</th>" +
          '<td><span class="h-sym" aria-hidden="true">' + s.sym + "</span>" + esc(s.name) + "</td><td>" + N.deg(trc[id]) + "°</td>" +
          '<td class="n-hcol">' + A.houseOf(trc[id], cusps) + "</td></tr>";
      }).join("") + "</tbody></table></div>" +
      '<p class="t-legend">' + esc(T("内側の金色が生まれたときの星、外側の青緑が" + dateText + "の星です。", "Gold, inside: your birth planets. Teal, outside: the planets on " + dateText + ".")) + "</p>" +
      (solar ? '<p class="n-warn">' + esc(X.solar) + "</p>" : "") +

      '<div class="t-themes">' +
      '<section class="t-theme"><h3><span class="n-gl">☉︎</span>' + T("今月のテーマ", "This Month's Theme") + "</h3>" +
      "<p>" + esc(X.month.replace("{house}", N.houseName(sunH)).replace("{theme}", theme(sunH))) +
      (sunTill ? '<br><small>' + esc(T(fmt(sunTill) + "ごろ、次のハウスへ移ります。", "Moves to the next house around " + fmt(sunTill) + ".")) + "</small>" : "") + "</p></section>" +
      '<section class="t-theme"><h3><span class="n-gl">☽︎</span>' + T("今日の気分", "Today's Mood") + "</h3>" +
      "<p>" + esc(X.today.replace("{house}", N.houseName(moonH)).replace("{theme}", lower(theme(moonH)))) + "</p></section>" +
      "</div>" +

      (retro.length ? '<h3 class="n-sub">' + T("逆行中の星", "Planets in Retrograde") + "</h3>" + '<ul class="t-retros">' + retro.map(function (id) {
        var till = retroUntil(ms, id);
        return '<li><b><span class="n-gl">' + gl(id) + "</span>" + esc(N.BODY[id].name) + ' <span class="t-retro">℞</span></b>' +
          (till ? "<small>" + esc(T(fmt(till) + "ごろまで", "Until about " + fmt(till))) + "</small>" : "") + "<p>" + esc(X.retro[id]) + "</p></li>";
      }).join("") + "</ul>" : "") +

      '<h3 class="n-sub">' + T("生まれた星に届いている影響", "How Today's Planets Touch Your Chart") + "</h3>" +
      '<p class="n-sub-lead">' + esc(X.lead) + "</p>" +
      (asps.length ? '<ul class="n-asps">' + asps.map(function (x) {
        var t = D.aspects.type[x.type], pr = period(ms, x, nat[x.b]);
        var text = X.tpl[x.a][grp(x.type)].replace("{N}", X.n[x.b]);
        text = text.charAt(0).toUpperCase() + text.slice(1);
        return '<li class="n-asp n-asp-' + grp(x.type) + '"><p class="na-head">' + T("今の", "Now ") + '<span class="n-gl t-gl">' + gl(x.a) + "</span>" + esc(N.BODY[x.a].name) +
          ' <span class="na-sym" aria-hidden="true">' + t[1] + "︎</span> " + T("生まれた", "natal ") + '<span class="n-gl">' + gl(x.b) + "</span>" + esc(N.BODY[x.b].name) + "</p>" +
          '<p class="na-type">' + esc(t[0]) + '<span class="na-orb">' + T("誤差 ", "orb ") + x.orb.toFixed(1) + "°</span><br><small>" +
          esc(T(fmt(pr[0]) + "〜" + fmt(pr[1]) + "ごろ", fmt(pr[0]) + " – " + fmt(pr[1]) + " (approx.)")) + "</small></p>" +
          "<p>" + esc(text) + "</p></li>";
      }).join("") + "</ul>" : '<p class="n-none">' + esc(X.none) + "</p>") +
      S.shareBlock(T(dateText + "のわたしの星：今月のテーマは「" + theme(sunH) + "」", "My transits for " + dateText + ": this month's theme is \"" + theme(sunH) + "\"")) +
      "</article>";
    box.scrollIntoView({ behavior: S.reduce ? "auto" : "smooth", block: "start" });
    box.focus({ preventScroll: true });
  }
})();
