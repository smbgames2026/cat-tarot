// 猫たちの紹介のページ（cats/）
(function () {
  "use strict";
  var S = window.Site, CARDS = window.CARDS;
  var reduce = S.reduce, $ = S.$, cardImg = S.cardImg, esc = S.esc;

  var grid = $("castGrid");
  grid.innerHTML = CARDS.map(function (c, i) {
    return '<button class="cast' + (c.hero ? " is-hero" : "") + '" data-i="' + i + '">' +
      '<span class="cast-art"><img src="' + cardImg(i) + '" alt="' + esc(c.name + "のカード") + '" loading="lazy"></span>' +
      '<span class="cast-cat">' + c.cat + "</span></button>";
  }).join("");

  var dlg = $("profile"), body = $("profileBody");
  grid.addEventListener("click", function (e) {
    var b = e.target.closest(".cast");
    if (!b) return;
    var i = Number(b.dataset.i), c = CARDS[i];
    body.innerHTML =
      '<img class="p-img" src="' + cardImg(i) + '" alt="' + esc(c.name + "のカード") + '">' +
      '<div class="p-text"><p class="r-no">' + c.no + " · " + c.en + "</p>" +
      "<h3>" + c.name + "<small>" + c.cat + "</small></h3>" +
      '<p class="p-say">「' + c.say + "」</p>" +
      "<dl><dt>見た目</dt><dd>" + c.look + "</dd>" +
      "<dt>性格</dt><dd>" + c.nature + "</dd>" +
      "<dt>好きなもの</dt><dd>" + c.likes + "</dd>" +
      "<dt>正位置</dt><dd>" + c.up.key + "</dd>" +
      "<dt>逆位置</dt><dd>" + c.rev.key + "</dd></dl></div>";
    dlg.showModal();
  });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
})();
