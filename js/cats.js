// 猫たちの紹介のページ（cats/）
(function () {
  "use strict";
  var S = window.Site, CARDS = window.CARDS;
  var reduce = S.reduce, $ = S.$, cardImg = S.cardImg, esc = S.esc, T = S.t;

  var grid = $("castGrid");
  grid.innerHTML = CARDS.map(function (c, i) {
    return '<button class="cast' + (c.hero ? " is-hero" : "") + '" data-i="' + i + '">' +
      '<span class="cast-art"><img src="' + cardImg(i) + '" alt="' + esc(T(c.name + "のカード", c.name + " card")) + '" loading="lazy"></span>' +
      '<span class="cast-cat">' + c.cat + "</span></button>";
  }).join("");

  var dlg = $("profile"), body = $("profileBody");
  grid.addEventListener("click", function (e) {
    var b = e.target.closest(".cast");
    if (!b) return;
    var i = Number(b.dataset.i), c = CARDS[i];
    body.innerHTML =
      '<img class="p-img" src="' + cardImg(i) + '" alt="' + esc(T(c.name + "のカード", c.name + " card")) + '">' +
      '<div class="p-text"><p class="r-no">' + c.no + (c.en ? " · " + c.en : "") + "</p>" +
      "<h3>" + c.name + "<small>" + c.cat + "</small></h3>" +
      '<p class="p-say">' + T("「" + c.say + "」", "“" + c.say + "”") + "</p>" +
      "<dl><dt>" + T("見た目", "Looks") + "</dt><dd>" + c.look + "</dd>" +
      "<dt>" + T("性格", "Personality") + "</dt><dd>" + c.nature + "</dd>" +
      "<dt>" + T("好きなもの", "Favorite things") + "</dt><dd>" + c.likes + "</dd>" +
      "<dt>" + T("正位置", "Upright") + "</dt><dd>" + c.up.key + "</dd>" +
      "<dt>" + T("逆位置", "Reversed") + "</dt><dd>" + c.rev.key + "</dd></dl>" + S.cardLink(i) + "</div>";
    dlg.showModal();
  });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
})();
