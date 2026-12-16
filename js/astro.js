// 天体の位置の計算（ネイタルチャート用）。外部のライブラリは使わず、公開されている近似式で求める。
// 太陽・月・水星・金星・火星の黄経（その日の春分点が基準＝西洋占星術のトロピカル方式）と、アセンダント・MC。
// 精度は数分角（月は少し粗く 0.1度前後）。星座の判定には十分。境目の 0.2度以内は「境目」として扱う。
// 軌道要素と月の摂動項は Paul Schlyter "How to compute planetary positions" の方法による。
(function (root) {
  "use strict";
  var rad = Math.PI / 180;
  function norm(x) { x %= 360; return x < 0 ? x + 360 : x; }
  function sind(x) { return Math.sin(x * rad); }
  function cosd(x) { return Math.cos(x * rad); }

  function jd(ms) { return ms / 86400000 + 2440587.5; }   // UTC のミリ秒 → ユリウス日

  // 軌道要素 (N, i, w, a, e, M は度) → 位置
  function orbit(el) {
    var M = norm(el.M) * rad, e = el.e, E = M + e * Math.sin(M) * (1 + e * Math.cos(M));
    for (var k = 0; k < 30; k++) {
      var dE = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
      E -= dE;
      if (Math.abs(dE) < 1e-10) break;
    }
    var xv = el.a * (Math.cos(E) - e), yv = el.a * Math.sqrt(1 - e * e) * Math.sin(E);
    var v = Math.atan2(yv, xv), r = Math.sqrt(xv * xv + yv * yv);
    var N = el.N * rad, i = el.i * rad, vw = v + el.w * rad;
    return {
      x: r * (Math.cos(N) * Math.cos(vw) - Math.sin(N) * Math.sin(vw) * Math.cos(i)),
      y: r * (Math.sin(N) * Math.cos(vw) + Math.cos(N) * Math.sin(vw) * Math.cos(i)),
      v: v / rad, r: r
    };
  }

  function elements(d) {
    return {
      sun: { N: 0, i: 0, w: 282.9404 + 4.70935e-5 * d, a: 1, e: 0.016709 - 1.151e-9 * d, M: 356.0470 + 0.9856002585 * d },
      moon: { N: 125.1228 - 0.0529538083 * d, i: 5.1454, w: 318.0634 + 0.1643573223 * d, a: 60.2666, e: 0.054900, M: 115.3654 + 13.0649929509 * d },
      mercury: { N: 48.3313 + 3.24587e-5 * d, i: 7.0047 + 5.00e-8 * d, w: 29.1241 + 1.01444e-5 * d, a: 0.387098, e: 0.205635 + 5.59e-10 * d, M: 168.6562 + 4.0923344368 * d },
      venus: { N: 76.6799 + 2.46590e-5 * d, i: 3.3946 + 2.75e-8 * d, w: 54.8910 + 1.38374e-5 * d, a: 0.723330, e: 0.006773 - 1.302e-9 * d, M: 48.0052 + 1.6021302244 * d },
      mars: { N: 49.5574 + 2.11081e-5 * d, i: 1.8497 - 1.78e-8 * d, w: 286.5016 + 2.92961e-5 * d, a: 1.523688, e: 0.093405 + 2.516e-9 * d, M: 18.6021 + 0.5240207766 * d }
    };
  }

  // ms: 生まれた瞬間（UTC のミリ秒）。lat, lon: 緯度・東経（度）。lat を省くとアセンダント・MC は出さない
  function chart(ms, lat, lon) {
    var d = jd(ms) - 2451543.5, el = elements(d);
    var s = orbit(el.sun), lonSun = norm(s.v + el.sun.w);
    var xs = s.r * cosd(lonSun), ys = s.r * sind(lonSun);

    var m = orbit(el.moon), lonMoon = Math.atan2(m.y, m.x) / rad;
    var Ms = el.sun.M, Mm = el.moon.M, Ls = Ms + el.sun.w, Lm = Mm + el.moon.w + el.moon.N, D = Lm - Ls, F = Lm - el.moon.N;
    lonMoon += -1.274 * sind(Mm - 2 * D) + 0.658 * sind(2 * D) - 0.186 * sind(Ms) - 0.059 * sind(2 * Mm - 2 * D)
      - 0.057 * sind(Mm - 2 * D + Ms) + 0.053 * sind(Mm + 2 * D) + 0.046 * sind(2 * D - Ms) + 0.041 * sind(Mm - Ms)
      - 0.035 * sind(D) - 0.031 * sind(Mm + Ms) - 0.015 * sind(2 * F - 2 * D) + 0.011 * sind(Mm - 4 * D);

    function planet(e) { var p = orbit(e); return norm(Math.atan2(p.y + ys, p.x + xs) / rad); }
    var out = { sun: lonSun, moon: norm(lonMoon), mercury: planet(el.mercury), venus: planet(el.venus), mars: planet(el.mars) };

    if (typeof lat === "number") {
      var eps = 23.4393 - 3.563e-7 * d;
      var lst = norm(280.46061837 + 360.98564736629 * (jd(ms) - 2451545) + lon);   // 地方恒星時（度）
      out.asc = norm(Math.atan2(cosd(lst), -(sind(lst) * cosd(eps) + Math.tan(lat * rad) * sind(eps))) / rad);
      out.mc = norm(Math.atan2(sind(lst), cosd(lst) * cosd(eps)) / rad);
      out.houses = houses(lst, lat, eps, out.asc, out.mc);
    }
    return out;
  }

  // ハウスの境目（プラシーダス方式）。赤経 ra の点が黄道のどこにあたるか
  function eclFromRA(ra, eps) { return norm(Math.atan2(sind(ra), cosd(ra) * cosd(eps)) / rad); }
  // 天頂から地平線までの時間（半弧）を3等分する点を、くり返し計算で求める。
  // f: 何分の何か、below: 地平線より下（2・3ハウス）。求まらないとき（極に近い土地）は null
  function placidusCusp(ramc, lat, eps, f, below) {
    var ra = below ? ramc + 180 - f * 90 : ramc + f * 90, lam = 0;
    for (var k = 0; k < 50; k++) {
      lam = eclFromRA(ra, eps);
      var x = Math.tan(lat * rad) * Math.tan(Math.asin(sind(eps) * sind(lam)));
      if (Math.abs(x) >= 1) return null;
      var ad = Math.asin(x) / rad;
      var next = below ? ramc + 180 - f * (90 - ad) : ramc + f * (90 + ad);
      if (Math.abs(next - ra) < 1e-7) break;
      ra = next;
    }
    return eclFromRA(ra, eps);
  }
  // 1〜12ハウスの始まり（黄経）を返す。0番目が1ハウス（＝アセンダント）、9番目が10ハウス（＝MC）
  function houses(ramc, lat, eps, asc, mc) {
    var c11 = placidusCusp(ramc, lat, eps, 1 / 3, false), c12 = placidusCusp(ramc, lat, eps, 2 / 3, false),
        c2 = placidusCusp(ramc, lat, eps, 2 / 3, true), c3 = placidusCusp(ramc, lat, eps, 1 / 3, true);
    if (c11 === null || c12 === null || c2 === null || c3 === null) {   // 求まらないときは、アセンダントから30度ずつ
      var eq = [];
      for (var i = 0; i < 12; i++) eq.push(norm(asc + 30 * i));
      return eq;
    }
    return [asc, c2, c3, norm(mc + 180), norm(c11 + 180), norm(c12 + 180), norm(asc + 180), norm(c2 + 180), norm(c3 + 180), mc, c11, c12];
  }
  function houseOf(lon, cusps) {   // 1〜12
    for (var i = 0; i < 12; i++) {
      var a = cusps[i], b = cusps[(i + 1) % 12], span = norm(b - a);
      if (norm(lon - a) < span) return i + 1;
    }
    return 1;
  }

  // アスペクト（天体どうしの角度）。主な5種類と、許す誤差（オーブ）
  var ASPECTS = [["conj", 0, 8], ["sext", 60, 5], ["square", 90, 7], ["trine", 120, 7], ["opp", 180, 8]];
  // ids の天体の組ごとに、いちばん近いアスペクトを探す。返す: [{ a, b, type, angle, orb }]（オーブの小さい順）
  function aspects(c, ids) {
    var out = [];
    for (var i = 0; i < ids.length; i++) for (var j = i + 1; j < ids.length; j++) {
      var d = norm(c[ids[i]] - c[ids[j]]);
      if (d > 180) d = 360 - d;
      var best = null;
      ASPECTS.forEach(function (x) {
        var orb = Math.abs(d - x[1]);
        if (orb <= x[2] && (!best || orb < best.orb)) best = { a: ids[i], b: ids[j], type: x[0], angle: x[1], orb: orb };
      });
      if (best) out.push(best);
    }
    return out.sort(function (x, y) { return x.orb - y.orb; });
  }

  // その土地の時計の時刻 → UTC のミリ秒（夏時間や昔の時差は、ブラウザの時差データにまかせる）
  function tzOffset(ms, tz) {
    var p = {};
    new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric",
      hour: "numeric", minute: "numeric", second: "numeric" }).formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = x.value; });
    return Date.UTC(+p.year, p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - ms;
  }
  function toUTC(y, mo, da, h, mi, tz) {
    var g = Date.UTC(y, mo - 1, da, h, mi);
    var u = g - tzOffset(g, tz);
    return g - tzOffset(u, tz);
  }

  var api = { chart: chart, toUTC: toUTC, norm: norm, houseOf: houseOf, aspects: aspects, _placidusCusp: placidusCusp };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Astro = api;
})(this);
