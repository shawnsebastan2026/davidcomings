/* Home page bookline: the open book follows the scroll position; spines open their book on click */
(function () {
  var sec = document.querySelector(".bookline");
  if (!sec) return;
  var panels = Array.prototype.slice.call(sec.querySelectorAll(".bl-panel"));
  var n = panels.length, current = -1;
  var mq = window.matchMedia("(max-width: 900px)");
  function open(i) {
    if (i === current) return;
    current = i;
    panels.forEach(function (p, k) {
      var on = k === i;
      p.classList.toggle("is-active", on);
      var b = p.querySelector(".bl-spine");
      if (b) b.setAttribute("aria-expanded", on ? "true" : "false");
      var body = p.querySelector(".bl-body");
      if (body) { if (on || mq.matches) body.removeAttribute("inert"); else body.setAttribute("inert", ""); }
    });
  }
  function range() {
    var top = sec.getBoundingClientRect().top + window.pageYOffset;
    return { top: top, len: Math.max(1, sec.offsetHeight - window.innerHeight) };
  }
  function onScroll() {
    if (mq.matches) return;
    var r = range();
    var p = Math.min(1, Math.max(0, (window.pageYOffset - r.top) / r.len));
    sec.style.setProperty("--blp", p.toFixed(3));
    open(Math.min(n - 1, Math.floor(p * n)));
  }
  panels.forEach(function (p, k) {
    var b = p.querySelector(".bl-spine");
    if (!b) return;
    b.addEventListener("click", function () {
      if (mq.matches) return;
      var r = range();
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: r.top + r.len * ((k + 0.5) / n), behavior: reduce ? "auto" : "smooth" });
      open(k);
    });
  });
  /* Wheel: one gesture moves exactly one book, so a fast scroll never skips a book */
  var lockStart = 0, lastWheel = 0;
  function goTo(k) {
    var r = range();
    window.scrollTo({ top: Math.round(r.top + r.len * ((k + 0.5) / n)), behavior: "instant" });
    open(k);
  }
  window.addEventListener("wheel", function (e) {
    if (mq.matches || e.ctrlKey || Math.abs(e.deltaY) < 2) return;
    var now = Date.now(), gap = now - lastWheel;
    lastWheel = now;
    var r = range(), y = window.pageYOffset;
    if (y < r.top - 2 || y > r.top + r.len + 2) return;
    var dir = e.deltaY > 0 ? 1 : -1;
    var target = current + dir;
    /* same gesture or panel still opening: hold the page still, even on the first/last book */
    if (now - lockStart < 750 || gap < 160) { e.preventDefault(); return; }
    if (target < 0 || target >= n) return; /* new gesture on the first/last book: let the page scroll on */
    e.preventDefault();
    lockStart = now;
    goTo(target);
  }, { passive: false });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  if (mq.addEventListener) mq.addEventListener("change", function () { current = -1; onScroll(); if (mq.matches) panels.forEach(function (p) { var b = p.querySelector(".bl-body"); if (b) b.removeAttribute("inert"); }); });
  open(0); onScroll();
})();
