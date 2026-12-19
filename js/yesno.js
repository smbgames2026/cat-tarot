// イエス・ノー占い（yes-no/）。答えの文はページ下の一覧（#yn-番号）の HTML から読む
(function () {
  "use strict";
  var S = window.Site, CARDS = window.CARDS, T = S.t, esc = S.esc;
  var WORD = { y: T("イエス", "Yes"), n: T("ノー", "No"), w: T("まだ決めないで", "Not yet") };
  window.OneCard({
    rev: true,
    pickHint: T("質問を思いうかべたまま、1枚えらんでね", "Keep your question in mind and pick one card"),
    again: T("別の質問をする", "Ask another question"),
    onShow: function (i, rev) {
      var c = CARDS[i], cell = document.querySelector("#yn-" + i + ' [data-side="' + (rev ? "rev" : "up") + '"]');
      var v = cell.dataset.v, text = cell.querySelector("p").textContent, ori = rev ? T("逆位置", "Reversed") : T("正位置", "Upright");
      S.$("readings").innerHTML = '<article class="reading yn-result yn-' + v + '"><p class="yn-lead">' + T("黒猫の答えは…", "The black cat says…") + "</p>" +
        '<p class="yn-word">' + WORD[v] + "</p>" +
        '<p class="r-no">' + c.no + " · " + c.name + '<span class="badge' + (rev ? " rev" : "") + '">' + ori + "</span></p>" +
        '<p class="r-text">' + esc(text) + "</p>" + S.cardLink(i) + "</article>" +
        S.shareBlock(T("黒猫に聞いてみたら、答えは「" + WORD[v] + "」\n引いたカードは「" + c.name + "」（" + ori + "）",
          "I asked the black cat. The answer: " + WORD[v] + "\nMy card: " + c.name + " (" + ori.toLowerCase() + ")")) +
        S.stampPromo([i]);
    }
  });
})();
