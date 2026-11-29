/*! Generic Design v1.3.0 — 目次と現在地の動き（依存なし・任意）
 * [data-gd-toc] の中のリンク（href="#id"）について:
 *  - 今いる節のリンクに aria-current="location"、読み終えた節に .is-read を付ける
 *  - nav に --gd-progress（0〜1、ページをどこまで読んだか）を入れる
 *  - 横にスクロールする目次は、今いる項目が見えるように寄せる
 * 読み込むだけで動く。後から作られた目次には GenericDesign.initToc() を呼ぶ。 */
(function () {
  function initToc(root) {
    var navs = (root || document).querySelectorAll("[data-gd-toc]");
    navs.forEach(function (nav) {
      if (nav.__gdToc) return; nav.__gdToc = true;
      var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
      var items = links.map(function (a) { return { a: a, el: document.getElementById(decodeURIComponent(a.getAttribute("href").slice(1))) }; })
        .filter(function (x) { return x.el; });
      var ticking = false;
      function update() {
        ticking = false;
        var line = window.innerHeight * 0.3, cur = -1;
        items.forEach(function (x, i) { if (x.el.getBoundingClientRect().top <= line) cur = i; });
        var atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
        if (atEnd) cur = items.length - 1;
        items.forEach(function (x, i) {
          if (i === cur) x.a.setAttribute("aria-current", "location"); else x.a.removeAttribute("aria-current");
          x.a.classList.toggle("is-read", i < cur);
        });
        var max = document.documentElement.scrollHeight - window.innerHeight;
        nav.style.setProperty("--gd-progress", max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)).toFixed(4) : "0");
        var list = nav.querySelector(".gd-toc__list");
        if (list && cur >= 0 && list.scrollWidth > list.clientWidth) {
          var a = items[cur].a, l = a.offsetLeft - list.offsetLeft;
          if (l < list.scrollLeft || l + a.offsetWidth > list.scrollLeft + list.clientWidth)
            list.scrollTo({ left: l - 24, behavior: "smooth" });
        }
      }
      function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      update();
    });
  }
  window.GenericDesign = Object.assign(window.GenericDesign || {}, { initToc: initToc });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { initToc(); });
  else initToc();
})();
