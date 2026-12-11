/* The Comings Foundation - site script (vanilla JS, no dependencies) */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  root.classList.add("js");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var BASE = (doc.body && doc.body.getAttribute("data-base")) || "";

  /* ---------- header + back to top ---------- */
  var header = doc.querySelector(".site-header"), toTop = doc.querySelector(".to-top");
  function onScroll() {
    var y = window.scrollY || 0;
    if (header) header.classList.toggle("scrolled", y > 40);
    if (toTop) toTop.classList.toggle("show", y > 700);
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  if (toTop) toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });

  /* ---------- mobile menu ---------- */
  var menuBtn = doc.querySelector(".menu-btn"), nav = doc.getElementById("site-nav");
  function setMenu(open) {
    doc.body.classList.toggle("menu-open", open);
    if (menuBtn) { menuBtn.setAttribute("aria-expanded", String(open)); menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu"); }
    if (open && nav) { var f = nav.querySelector("a"); if (f) f.focus(); }
  }
  if (menuBtn) menuBtn.addEventListener("click", function () { setMenu(!doc.body.classList.contains("menu-open")); });
  doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && doc.body.classList.contains("menu-open")) { setMenu(false); menuBtn && menuBtn.focus(); } });
  var scrim = doc.querySelector(".nav-scrim"); if (scrim) scrim.addEventListener("click", function () { setMenu(false); });
  if (nav) nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });

  /* ---------- reveal on scroll ---------- */
  var rev = doc.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    rev.forEach(function (el) { io.observe(el); });
  } else rev.forEach(function (el) { el.classList.add("in"); });

  /* ---------- hero parallax ---------- */
  var heroBg = doc.querySelector(".hero-bg");
  if (heroBg && !reduce) {
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () { var y = Math.min(window.scrollY, 900); heroBg.style.transform = "translate3d(0," + (y * 0.18) + "px,0) scale(" + (1 + y * 0.00012) + ")"; ticking = false; });
    }, { passive: true });
  }

  /* ---------- year ---------- */
  doc.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- privacy-friendly YouTube embeds (click to load) ---------- */
  doc.querySelectorAll(".yt[data-id]").forEach(function (box) {
    var btn = box.querySelector("button");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var f = doc.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + box.getAttribute("data-id") + "?autoplay=1&rel=0";
      f.title = box.getAttribute("data-title") || "Video";
      f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      f.allowFullscreen = true;
      box.innerHTML = ""; box.appendChild(f); f.focus();
    });
  });

  /* ---------- share buttons ---------- */
  doc.querySelectorAll("[data-share]").forEach(function (wrap) {
    var url = wrap.getAttribute("data-url") || location.href, title = wrap.getAttribute("data-title") || doc.title;
    var u = encodeURIComponent(url), t = encodeURIComponent(title);
    var links = { x: "https://twitter.com/intent/tweet?url=" + u + "&text=" + t, facebook: "https://www.facebook.com/sharer/sharer.php?u=" + u, linkedin: "https://www.linkedin.com/sharing/share-offsite/?url=" + u, email: "mailto:?subject=" + t + "&body=" + u };
    wrap.querySelectorAll("a[data-net]").forEach(function (a) { a.href = links[a.getAttribute("data-net")]; });
    var copy = wrap.querySelector("button[data-copy]");
    if (copy) copy.addEventListener("click", function () {
      var done = function () { var s = copy.getAttribute("aria-label"); copy.setAttribute("aria-label", "Link copied"); copy.title = "Link copied"; setTimeout(function () { copy.setAttribute("aria-label", s); copy.title = s; }, 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () {}); else { window.prompt("Copy this link:", url); }
    });
  });

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function sub2(h) { return h.replace(/CO2(?![0-9])/g, "CO<sub>2</sub>"); }
  function hl(text, q) {
    var safe = sub2(esc(text)); if (!q) return safe;
    var words = q.split(/\s+/).filter(function (w) { return w.length > 1; }).map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); });
    if (!words.length) return safe;
    return safe.replace(new RegExp("(" + words.join("|") + ")", "gi"), "<mark>$1</mark>");
  }
  function matches(hay, q) { if (!q) return true; hay = hay.toLowerCase(); return q.toLowerCase().split(/\s+/).every(function (w) { return hay.indexOf(w) > -1; }); }
  function filterButtons(container, values, current, onPick, counts) {
    container.innerHTML = values.map(function (v) {
      return '<button type="button" data-v="' + esc(v) + '" aria-pressed="' + (v === current) + '">' + esc(v) + (counts ? '<span class="ct">' + (counts[v] || 0) + "</span>" : "") + "</button>";
    }).join("");
    container.onclick = function (e) { var b = e.target.closest("button"); if (!b) return; onPick(b.getAttribute("data-v")); };
  }

  /* ---------- foundation document library (research.html) ---------- */
  var docLib = doc.getElementById("doc-library");
  if (docLib) {
    var DOCS = JSON.parse(doc.getElementById("docs-data").textContent);
    var dq = doc.getElementById("doc-q"), dsort = doc.getElementById("doc-sort"), dfil = doc.getElementById("doc-filters"), dmeta = doc.getElementById("doc-meta");
    var dcat = "All";
    var cats = ["All"].concat(DOCS.map(function (d) { return d.cat; }).filter(function (c, i, a) { return a.indexOf(c) === i; }));
    var dcounts = { All: DOCS.length }; DOCS.forEach(function (d) { dcounts[d.cat] = (dcounts[d.cat] || 0) + 1; });
    var renderDocs = function () {
      filterButtons(dfil, cats, dcat, function (v) { dcat = v; renderDocs(); }, dcounts);
      var q = dq.value.trim();
      var list = DOCS.filter(function (d) { return (dcat === "All" || d.cat === dcat) && matches([d.title, d.summary, d.source, d.cat, d.type].join(" "), q); });
      var s = dsort.value;
      list.sort(function (a, b) {
        if (s === "title") return a.title.localeCompare(b.title);
        var ya = a.sortDate || "0000", yb = b.sortDate || "0000";
        return s === "oldest" ? ya.localeCompare(yb) : yb.localeCompare(ya);
      });
      dmeta.textContent = list.length + " of " + DOCS.length + " documents" + (dcat !== "All" ? " in " + dcat : "") + (q ? ' matching "' + q + '"' : "");
      docLib.innerHTML = list.length ? list.map(function (d) {
        var href = d.file ? BASE + "assets/docs/" + d.file : d.url;
        return '<article class="doc"><div class="top"><span class="chip">' + esc(d.cat) + '</span><span class="yr">' + esc(d.date || "Undated") + "</span></div>" +
          "<h3>" + hl(d.title, q) + "</h3>" + (d.source ? '<div class="src">' + esc(d.source) + "</div>" : "") +
          "<p>" + hl(d.summary, q) + "</p>" +
          '<div class="acts"><a class="btn sm" href="' + esc(href) + '" target="_blank" rel="noopener">' + (d.file ? "Open PDF" : "Read article") + '</a>' +
          (d.page ? '<a class="link-arrow small" href="' + esc(d.page) + '">Details</a>' : "") +
          '<span class="meta">' + esc(d.type) + (d.pages ? " · " + d.pages + " pp" : "") + "</span></div></article>";
      }).join("") : '<div class="empty" style="grid-column:1/-1">No documents match your search. Try a different word or choose “All”.</div>';
    };
    dq.addEventListener("input", renderDocs); dsort.addEventListener("change", renderDocs); renderDocs();
  }

  /* ---------- publications archive (research.html) ---------- */
  var pubList = doc.getElementById("pub-list");
  if (pubList) {
    var pq = doc.getElementById("pub-q"), psort = doc.getElementById("pub-sort"), pfil = doc.getElementById("pub-filters"), pmeta = doc.getElementById("pub-meta"), pmore = doc.getElementById("pub-more");
    var PUBS = [], ptopic = "All", shown = 40;
    pubList.innerHTML = '<li class="empty" role="status">Loading publications…</li>';
    fetch(BASE + "assets/data/publications.json").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (data) {
      PUBS = data;
      var order = ["All", "Behavioral & psychiatric genetics", "Chromosome & cell biology", "Molecular & neurogenetics", "Clinical & medical genetics", "Addiction genetics", "Hematology", "Book review", "Patent"];
      var counts = { All: PUBS.length }; PUBS.forEach(function (p) { counts[p.topic] = (counts[p.topic] || 0) + 1; });
      var renderPubs = function (reset) {
        if (reset) shown = 40;
        filterButtons(pfil, order.filter(function (o) { return counts[o]; }), ptopic, function (v) { ptopic = v; renderPubs(true); }, counts);
        var q = pq.value.trim();
        var list = PUBS.filter(function (p) { return (ptopic === "All" || p.topic === ptopic) && matches(p.text + " " + (p.year || ""), q); });
        var s = psort.value;
        list.sort(function (a, b) {
          if (s === "oldest") return (a.year || 9999) - (b.year || 9999) || (a.n || 0) - (b.n || 0);
          if (s === "number") return (a.n || 9999) - (b.n || 9999);
          return (b.year || 0) - (a.year || 0) || (b.n || 0) - (a.n || 0);
        });
        pmeta.textContent = "Showing " + Math.min(shown, list.length) + " of " + list.length + " entries" + (q ? ' matching "' + q + '"' : "") + " · " + PUBS.length + " in the full archive";
        pubList.innerHTML = list.length ? list.slice(0, shown).map(function (p) {
          var scholar = "https://scholar.google.com/scholar?q=" + encodeURIComponent(p.text.slice(0, 160));
          return '<li class="pub"><span class="y">' + (p.year || "-") + '</span><div class="t">' + (p.n ? '<span class="muted">' + p.n + ". </span>" : "") + hl(p.text, q) +
            '<div class="small" style="margin-top:6px">' + (p.doi ? '<a href="https://doi.org/' + esc(p.doi) + '" target="_blank" rel="noopener">DOI ' + esc(p.doi) + "</a> · " : "") +
            '<a href="' + scholar + '" target="_blank" rel="noopener">Find on Google Scholar</a></div></div><span class="chip out k">' + esc(p.topic) + "</span></li>";
        }).join("") : '<li class="empty">No publications match your search.</li>';
        pmore.hidden = list.length <= shown;
      };
      pq.addEventListener("input", function () { renderPubs(true); });
      psort.addEventListener("change", function () { renderPubs(true); });
      pmore.addEventListener("click", function () { shown += 60; renderPubs(false); });
      renderPubs(true);
    }).catch(function () {
      pubList.innerHTML = '<li class="empty">The publication list could not be loaded. If you opened this file directly from your computer, please view the site through a web server (see README).</li>';
    });
  }

  /* ---------- insights index (insights.html) ---------- */
  var postGrid = doc.getElementById("post-grid");
  if (postGrid) {
    var posts = Array.prototype.slice.call(postGrid.querySelectorAll(".post"));
    var iq = doc.getElementById("post-q"), ifil = doc.getElementById("post-filters"), imeta = doc.getElementById("post-meta"), icat = "All";
    var icats = ["All"].concat(posts.map(function (p) { return p.getAttribute("data-cat"); }).filter(function (c, i, a) { return a.indexOf(c) === i; }));
    var icounts = { All: posts.length }; posts.forEach(function (p) { var c = p.getAttribute("data-cat"); icounts[c] = (icounts[c] || 0) + 1; });
    var renderPosts = function () {
      filterButtons(ifil, icats, icat, function (v) { icat = v; renderPosts(); }, icounts);
      var q = iq.value.trim(), n = 0;
      posts.forEach(function (p) { var ok = (icat === "All" || p.getAttribute("data-cat") === icat) && matches(p.textContent, q); p.hidden = !ok; if (ok) n++; });
      imeta.textContent = n + " of " + posts.length + " articles";
      doc.getElementById("post-empty").hidden = n > 0;
    };
    iq.addEventListener("input", renderPosts); renderPosts();
  }

  /* ---------- chart: CO2 growth rate (home) ---------- */
  doc.querySelectorAll(".chart[data-chart]").forEach(function (box) {
    var data = JSON.parse(box.getAttribute("data-chart"));
    var W = 560, H = 300, m = { t: 26, r: 8, b: 34, l: 40 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
    var max = 4, step = iw / data.length, bw = Math.min(46, step * 0.56);
    var s = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-labelledby="' + box.id + '-t"><title id="' + box.id + '-t">' + esc(box.getAttribute("data-title")) + "</title>";
    for (var g = 0; g <= max; g++) { var gy = m.t + ih - (g / max) * ih; s += '<line class="grid-l" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + gy + '" y2="' + gy + '"/><text class="ax" x="' + (m.l - 10) + '" y="' + (gy + 4) + '" text-anchor="end">' + g + "</text>"; }
    data.forEach(function (d, i) {
      var x = m.l + step * i + (step - bw) / 2, h = (d.v / max) * ih, y = m.t + ih - h, r = 4;
      var path = "M" + x + "," + (m.t + ih) + "V" + (y + r) + "Q" + x + "," + y + " " + (x + r) + "," + y + "H" + (x + bw - r) + "Q" + (x + bw) + "," + y + " " + (x + bw) + "," + (y + r) + "V" + (m.t + ih) + "Z";
      s += '<g class="col" tabindex="0" data-i="' + i + '" aria-label="' + d.k + ": " + d.v + ' ppm per year"><rect class="hit" x="' + (m.l + step * i) + '" y="' + m.t + '" width="' + step + '" height="' + ih + '"/><path class="bar' + (i === data.length - 1 ? " hl" : "") + '" d="' + path + '"/>' +
        ((i === 0 || i === data.length - 1) ? '<text class="val" x="' + (x + bw / 2) + '" y="' + (y - 8) + '" text-anchor="middle">' + d.v.toFixed(1) + "</text>" : "") +
        '<text class="ax" x="' + (x + bw / 2) + '" y="' + (H - 12) + '" text-anchor="middle">' + d.k + "</text></g>";
    });
    s += '<line class="base" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + (m.t + ih) + '" y2="' + (m.t + ih) + '"/><text class="ax" x="' + m.l + '" y="12">ppm / year</text></svg>';
    box.innerHTML = s + '<div class="tip" role="status" aria-live="polite"></div>';
    var tip = box.querySelector(".tip");
    function show(el) {
      var d = data[+el.getAttribute("data-i")], bar = el.querySelector(".bar").getBoundingClientRect(), b = box.getBoundingClientRect();
      tip.innerHTML = "<b>" + d.k + "</b> · " + d.v.toFixed(1) + " ppm/yr"; tip.style.left = (bar.left - b.left + bar.width / 2) + "px"; tip.style.top = (bar.top - b.top) + "px"; tip.classList.add("show");
    }
    box.querySelectorAll("g.col").forEach(function (el) {
      el.addEventListener("mouseenter", function () { show(el); }); el.addEventListener("focus", function () { show(el); });
      el.addEventListener("mouseleave", function () { tip.classList.remove("show"); }); el.addEventListener("blur", function () { tip.classList.remove("show"); });
    });
  });
  doc.querySelectorAll("[data-toggle-table]").forEach(function (b) {
    b.addEventListener("click", function () { var t = doc.getElementById(b.getAttribute("data-toggle-table")); t.hidden = !t.hidden; b.setAttribute("aria-expanded", String(!t.hidden)); b.textContent = t.hidden ? "View as table" : "Hide table"; });
  });

  /* ---------- forms ----------
     Forms post to an endpoint set in data-endpoint (e.g. Formspree, Basin, Netlify Forms, a Cloudflare Worker).
     While no endpoint is configured they NEVER show a fake success: they open the visitor's email
     program with the message pre-filled, addressed to the foundation, and say so. */
  doc.querySelectorAll("form[data-form]").forEach(function (form) {
    var status = form.querySelector(".form-status"), btn = form.querySelector('button[type="submit"]');
    var to = form.getAttribute("data-mailto"), endpoint = (form.getAttribute("data-endpoint") || "").trim(), kind = form.getAttribute("data-form");
    function setErr(input, msg) { var e = form.querySelector('[data-err-for="' + input.id + '"]'); input.setAttribute("aria-invalid", msg ? "true" : "false"); if (e) e.textContent = msg || ""; }
    function validate() {
      var ok = true, first = null;
      form.querySelectorAll("[required]").forEach(function (inp) {
        var msg = "";
        if (inp.type === "checkbox") { if (!inp.checked) msg = "Please confirm to continue."; }
        else if (!inp.value.trim()) msg = "This field is required.";
        else if (inp.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(inp.value.trim())) msg = "Please enter a valid email address.";
        else if (inp.minLength > 0 && inp.value.trim().length < inp.minLength) msg = "Please write at least " + inp.minLength + " characters.";
        setErr(inp, msg); if (msg) { ok = false; if (!first) first = inp; }
      });
      if (first) first.focus();
      return ok;
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      status.className = "form-status"; status.textContent = "";
      if (form.querySelector(".hp input") && form.querySelector(".hp input").value) return; // honeypot: silently drop bots
      if (!validate()) { status.className = "form-status bad"; status.textContent = "Please correct the highlighted fields."; return; }
      var started = +form.getAttribute("data-t0"); if (started && Date.now() - started < 2500) { status.className = "form-status bad"; status.textContent = "Please take a moment to review your message, then send again."; return; }
      var fd = new FormData(form);
      if (endpoint) {
        btn.setAttribute("aria-busy", "true"); status.textContent = "Sending…";
        fetch(endpoint, { method: "POST", body: fd, headers: { Accept: "application/json" } }).then(function (r) {
          btn.removeAttribute("aria-busy");
          if (r.ok) { form.reset(); status.className = "form-status ok"; status.textContent = kind === "newsletter" ? "Thank you - please check your inbox to confirm your subscription." : "Thank you - your message has been sent."; }
          else throw new Error(r.status);
        }).catch(function () { btn.removeAttribute("aria-busy"); status.className = "form-status bad"; status.textContent = "Sorry, the message could not be sent. Please email " + to + " directly."; });
        return;
      }
      var subject, body;
      if (kind === "newsletter") { subject = "Newsletter sign-up request"; body = "Please add me to The Comings Foundation update list.\n\nName: " + (fd.get("name") || "") + "\nEmail: " + fd.get("email"); }
      else { subject = "[" + fd.get("topic") + "] " + fd.get("subject"); body = fd.get("message") + "\n\n- " + fd.get("name") + " (" + fd.get("email") + ")" + (fd.get("org") ? "\n" + fd.get("org") : ""); }
      window.location.href = "mailto:" + to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      status.className = "form-status warn";
      status.textContent = kind === "newsletter"
        ? "Online sign-up is not connected yet, so we opened your email program with a sign-up request to " + to + ". Please press Send there."
        : "Your email program should now open with this message addressed to " + to + ". Please press Send there to deliver it.";
    });
    form.setAttribute("data-t0", String(Date.now()));
  });
})();
