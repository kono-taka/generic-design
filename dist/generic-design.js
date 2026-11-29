/*! Generic Design v1.3.0 — 目次と現在地・動きの補助（依存なし・任意）
 * [data-gd-toc] の中のリンク（href="#id"）について:
 *  - 今いる節のリンクに aria-current="location"、読み終えた節に .is-read を付ける
 *  - nav に --gd-progress（0〜1、ページをどこまで読んだか）を入れる
 *  - 横にスクロールする目次は、今いる項目が見えるように寄せる
 * .gd-tabs: 黒い下線（.gd-tabs__ink）を足して、選んだタブへすべらせる
 * .gd-reveal: 画面に入ったら data-gd-in を付けて順に浮かばせる（html に .gd-motion）
 * [data-gd-live]: 中の文字が変わったら data-gd-tick を付け直して、新しい値を浮かばせる
 * 読み込むだけで動く（後から足された要素も見る）。「視差効果を減らす」設定では動かさない。 */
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
        if (nav.__gdCur !== undefined && cur !== nav.__gdCur && cur >= 0)
          swim(nav, nav.__gdCur >= 0 ? items[nav.__gdCur].a : null, items[cur].a);
        nav.__gdCur = cur;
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
  /* 目次の下線が動くとき: 前の項目から次の項目へ、波打ちながら泳いで移り、着いたらまっすぐな下線に落ち着く。
   * 初めて出るときは、その場で波打ちながら伸びる。セクションの区切りの波線と同じ仲間だと伝えるため。 */
  var SVGNS = "http://www.w3.org/2000/svg";
  function linkBox(a) { return { x: a.offsetLeft + a.offsetWidth / 2, y: a.offsetTop + a.offsetHeight }; }
  function swim(nav, from, to) {
    if (reduce || !window.requestAnimationFrame) return;
    var host = to.offsetParent; if (!host) return;
    var st = nav.__gdWave || (nav.__gdWave = {});
    if (st.raf) cancelAnimationFrame(st.raf);
    if (st.svg) st.svg.remove();
    nav.querySelectorAll(".is-waving").forEach(function (x) { x.classList.remove("is-waving"); });
    var b1 = linkBox(to), x0 = st.moving ? st.x : (from ? linkBox(from).x : b1.x), dx = b1.x - x0;
    var U = 18, H = 12, N = 48, dist = Math.abs(dx);
    var dur = from || st.moving ? 650 + Math.min(450, dist * 1.2) : 950;
    var stretch = Math.min(dist * 0.5, 90);
    var svg = document.createElementNS(SVGNS, "svg"), path = document.createElementNS(SVGNS, "path");
    svg.setAttribute("class", "gd-toc__wave"); svg.setAttribute("aria-hidden", "true");
    svg.appendChild(path); host.appendChild(svg);
    to.classList.add("is-waving"); if (from) from.classList.add("is-waving");
    st.svg = svg; st.moving = true;
    var t0 = null;
    function frame(now) {
      if (t0 === null) t0 = now;
      var t = Math.min(1, (now - t0) / dur);
      var e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;       /* 移動: ゆっくり出て、ゆっくり着く */
      var grow = dist ? 1 : 1 - Math.pow(1 - Math.min(1, t / 0.45), 3);      /* その場で出るときは伸びる */
      var w = (U + stretch * Math.sin(Math.PI * Math.min(1, t * 1.1))) * grow; /* 泳ぐ間は少し長くなる */
      var amp = 2.8 * Math.pow(1 - t, 1.6) * Math.min(1, t * 6 + (dist ? 0.4 : 1));
      var cx = x0 + dx * e, phase = t * Math.PI * (4 + dist / 60);
      st.x = cx;
      var left = cx - w / 2, pad = 4, d = "";
      for (var i = 0; i <= N; i++) {
        var x = w * i / N, y = H / 2 + amp * Math.sin((x / 9) * Math.PI * 2 - phase);
        d += (i ? "L" : "M") + (x + pad).toFixed(2) + " " + y.toFixed(2);
      }
      svg.setAttribute("width", String(w + pad * 2)); svg.setAttribute("height", String(H));
      svg.style.left = (left - pad) + "px"; svg.style.top = (b1.y - 5 - H / 2) + "px";
      path.setAttribute("d", d);
      if (t < 1) st.raf = requestAnimationFrame(frame);
      else { svg.remove(); st.svg = null; st.moving = false; st.raf = 0;
        to.classList.remove("is-waving"); if (from) from.classList.remove("is-waving"); }
    }
    st.raf = requestAnimationFrame(frame);
  }

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* タブの下線をすべらせる */
  function placeInk(tabs, instant) {
    var on = tabs.querySelector('.gd-tab.is-on, .gd-tab[aria-selected="true"]');
    var ink = tabs.__gdInk;
    if (!on) { ink.style.opacity = "0"; return; }
    if (instant) tabs.classList.add("is-settling");
    ink.style.opacity = "1";
    tabs.style.setProperty("--gd-ink-x", on.offsetLeft + "px");
    tabs.style.setProperty("--gd-ink-w", on.offsetWidth + "px");
    if (instant) { void ink.offsetWidth; tabs.classList.remove("is-settling"); }
  }
  function initTabs(root) {
    (root || document).querySelectorAll(".gd-tabs").forEach(function (tabs) {
      if (tabs.__gdInk) return;
      var ink = document.createElement("span");
      ink.className = "gd-tabs__ink"; ink.setAttribute("aria-hidden", "true");
      tabs.appendChild(ink); tabs.__gdInk = ink; tabs.classList.add("has-ink");
      placeInk(tabs, true);
      new MutationObserver(function () { placeInk(tabs, false); })
        .observe(tabs, { subtree: true, attributes: true, attributeFilter: ["class", "aria-selected"] });
      if (window.ResizeObserver) new ResizeObserver(function () { placeInk(tabs, true); }).observe(tabs);
    });
  }

  /* 画面に入ったら順に浮かぶ */
  var io = null;
  function initReveal(root) {
    var els = (root || document).querySelectorAll(".gd-reveal:not([data-gd-in])");
    if (!els.length) return;
    if (reduce || !("IntersectionObserver" in window)) { els.forEach(function (el) { el.setAttribute("data-gd-in", ""); }); return; }
    document.documentElement.classList.add("gd-motion");
    if (!io) io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.style.setProperty("--gd-i", String(Math.min(n++, 6)));
        e.target.setAttribute("data-gd-in", "");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) { if (!el.__gdObs) { el.__gdObs = true; io.observe(el); } });
  }

  /* 数字が変わったら浮かばせる */
  function tick(el) {
    el.removeAttribute("data-gd-tick"); void el.offsetWidth; el.setAttribute("data-gd-tick", "");
  }
  function initLive(root) {
    if (reduce) return;
    (root || document).querySelectorAll("[data-gd-live]").forEach(function (el) {
      if (el.__gdLive) return; el.__gdLive = true;
      var last = el.textContent;
      new MutationObserver(function () {
        if (el.textContent === last) return; last = el.textContent; tick(el);
      }).observe(el, { subtree: true, childList: true, characterData: true });
    });
  }

  function initAll(root) { initToc(root); initTabs(root); initReveal(root); initLive(root); }
  window.GenericDesign = Object.assign(window.GenericDesign || {}, { initToc: initToc, initTabs: initTabs, initReveal: initReveal, initLive: initLive, init: initAll });
  function start() {
    initAll();
    /* React などで後から足された部品も拾う（軽く間引く） */
    var pending = false;
    new MutationObserver(function () {
      if (pending) return; pending = true;
      requestAnimationFrame(function () { pending = false; initAll(); });
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
