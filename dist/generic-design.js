/*! Generic Design v1.4.1 — 目次と現在地・動きの補助（依存なし・任意）
 * [data-gd-toc] の中のリンク（href="#id"）について:
 *  - 今いる節のリンクに aria-current="location"、読み終えた節に .is-read を付ける
 *  - nav に --gd-progress（0〜1、ページをどこまで読んだか）を入れる。上に貼りついたら .is-stuck（淡い境目の線）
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
      links.forEach(function (a) {
        a.addEventListener("click", function () { nav.__gdLock = { a: a, until: Date.now() + 1500 }; swimTo(nav, a, false); });
      });
      var ticking = false;
      function update() {
        ticking = false;
        var line = window.innerHeight * 0.3, cur = -1;
        items.forEach(function (x, i) { if (x.el.getBoundingClientRect().top <= line) cur = i; });
        var atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
        if (atEnd) cur = items.length - 1;
        if (nav.__gdCur !== undefined && cur !== nav.__gdCur && cur >= 0) {
          var lock = nav.__gdLock;
          if (lock && (Date.now() > lock.until || items[cur].a === lock.a)) nav.__gdLock = lock = null;
          swimTo(nav, lock ? lock.a : items[cur].a, nav.__gdCur < 0);
        }
        nav.__gdCur = cur;
        items.forEach(function (x, i) {
          if (i === cur) x.a.setAttribute("aria-current", "location"); else x.a.removeAttribute("aria-current");
          x.a.classList.toggle("is-read", i < cur);
        });
        var max = document.documentElement.scrollHeight - window.innerHeight;
        nav.classList.toggle("is-stuck", nav.getBoundingClientRect().top <= 0.5 && window.scrollY > 4);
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
  /* 目次の下線が動くとき: 前の端（頭）が先に次の項目へ向かい、後ろの端（しっぽ）が少し遅れて追いつく。
   * どちらの端も行き先の反対側へは戻らないので、動き出しに後ろへはみ出さない。
   * 動いている間だけ波打ち、止まるとまっすぐな下線に落ち着く。
   * 一気にスクロールして項目をいくつもまたいでも、行き先が変わるだけで動きは途切れない。
   * 目次を押したときは、途中の項目に寄り道せず、押した項目へまっすぐ泳ぐ。 */
  var SVGNS = "http://www.w3.org/2000/svg";
  function centerOf(a) { return a.offsetLeft + a.offsetWidth / 2; }
  function spring(p, target, k, dt) {                      /* 行き過ぎない（臨界減衰の）ばね */
    var c = 2 * Math.sqrt(k), acc = k * (target - p.x) - c * p.v;
    p.v += acc * dt; p.x += p.v * dt;
  }
  function swimTo(nav, to, first) {
    if (reduce || !window.requestAnimationFrame || !to.offsetParent || !nav.classList.contains("gd-toc")) return;
    var st = nav.__gdWave;
    if (!st) st = nav.__gdWave = { head: { x: 0, v: 0 }, tail: { x: 0, v: 0 }, boost: 0, grow: 1, phase: 0, raf: 0 };
    if (!st.init || first) {
      var x0 = centerOf(to); st.init = true;
      st.head.x = st.tail.x = x0; st.head.v = st.tail.v = 0; st.boost = first ? 1.6 : 0; st.grow = first ? 0 : 1;
    }
    st.to = to;
    if (st.raf) return;
    var host = to.offsetParent;
    var svg = document.createElementNS(SVGNS, "svg"), path = document.createElementNS(SVGNS, "path");
    svg.setAttribute("class", "gd-toc__wave"); svg.setAttribute("aria-hidden", "true");
    svg.appendChild(path); host.appendChild(svg); nav.classList.add("is-swimming");
    var last = null, U = 18, H = 12, N = 48, pad = 4, MAXGAP = 80;
    function frame(now) {
      var dt = last === null ? 1 / 60 : Math.min(0.04, (now - last) / 1000); last = now;
      var a = st.to, target = centerOf(a);
      spring(st.head, target, 260, dt);                    /* 頭は速く */
      spring(st.tail, target, 70, dt);                     /* しっぽはゆっくり */
      var gap = st.head.x - st.tail.x;                     /* 伸びすぎたら、しっぽを引っぱる */
      if (Math.abs(gap) > MAXGAP) { st.tail.x = st.head.x - Math.sign(gap) * MAXGAP; }
      st.boost *= Math.exp(-3.2 * dt);
      st.grow += (1 - st.grow) * Math.min(1, dt * 7);
      var speed = Math.abs(st.head.v);
      var amp = Math.min(1.8, speed / 300 + st.boost);   /* 短い線は波が目立ちにくいので、セクションの波線より少しだけ高く */
      var lo = Math.min(st.head.x, st.tail.x) - U / 2, hi = Math.max(st.head.x, st.tail.x) + U / 2;
      var mid = (lo + hi) / 2, w = (hi - lo) * st.grow;
      st.phase += dt * (4 + speed / 60);
      var d = "";
      for (var i = 0; i <= N; i++) {
        var x = w * i / N, y = H / 2 + amp * Math.sin((x / 16) * Math.PI * 2 - st.phase);
        d += (i ? "L" : "M") + (x + pad).toFixed(2) + " " + y.toFixed(2);
      }
      svg.setAttribute("width", String(w + pad * 2)); svg.setAttribute("height", String(H));
      svg.style.left = (mid - w / 2 - pad) + "px"; svg.style.top = (a.offsetTop + a.offsetHeight - 5 - H / 2) + "px";
      path.setAttribute("d", d);
      var settled = Math.abs(target - st.head.x) < 0.3 && Math.abs(target - st.tail.x) < 0.3 &&
        speed < 4 && Math.abs(st.tail.v) < 4 && st.boost < 0.05 && st.grow > 0.98;
      if (settled) {
        st.head.x = st.tail.x = target; st.head.v = st.tail.v = 0; st.raf = 0; svg.remove(); nav.classList.remove("is-swimming");
      } else st.raf = requestAnimationFrame(frame);
    }
    st.raf = requestAnimationFrame(frame);
  }

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* タブの下線・切り替えスイッチの玉をすべらせる */
  var ON = { "gd-tabs": '.gd-tab.is-on, .gd-tab[aria-selected="true"]',
    "gd-seg": '.gd-seg__opt.is-on, .gd-seg__opt[aria-selected="true"], .gd-seg__opt[aria-pressed="true"]' };
  function placeInk(tabs, instant) {
    var on = tabs.querySelector(ON[tabs.__gdKind]);
    var ink = tabs.__gdInk;
    if (!on) { ink.style.opacity = "0"; return; }
    if (instant) tabs.classList.add("is-settling");
    ink.style.opacity = "1";
    tabs.style.setProperty("--gd-ink-x", on.offsetLeft + "px");
    tabs.style.setProperty("--gd-ink-w", on.offsetWidth + "px");
    if (instant) { void ink.offsetWidth; tabs.classList.remove("is-settling"); }
  }
  function initTabs(root) {
    (root || document).querySelectorAll(".gd-tabs, .gd-seg").forEach(function (tabs) {
      if (tabs.__gdInk) return;
      var seg = tabs.classList.contains("gd-seg");
      tabs.__gdKind = seg ? "gd-seg" : "gd-tabs";
      var ink = document.createElement("span");
      ink.className = seg ? "gd-seg__thumb" : "gd-tabs__ink"; ink.setAttribute("aria-hidden", "true");
      tabs.appendChild(ink);
      tabs.__gdInk = ink; tabs.classList.add(seg ? "has-thumb" : "has-ink");
      placeInk(tabs, true);
      new MutationObserver(function () { placeInk(tabs, false); })
        .observe(tabs, { subtree: true, attributes: true, attributeFilter: ["class", "aria-selected", "aria-pressed"] });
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
