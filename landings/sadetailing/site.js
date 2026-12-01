(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // looping videos: play muted, or rest on the first frame when motion is reduced
  Array.prototype.forEach.call(document.querySelectorAll("video[data-loop]"), function (v) {
    if (reduce) { v.removeAttribute("autoplay"); v.pause(); return; }
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  });

  // unhurried rise, staggered within each group
  var els = Array.prototype.slice.call(document.querySelectorAll(".rise"));
  els.forEach(function (el) {
    var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.classList.contains("rise"); });
    el.style.transitionDelay = (sibs.indexOf(el) * 140) + "ms";
  });
  function shown(el) {
    el.classList.add("in");
    if (el.classList.contains("compare")) sweep(el);
  }
  if (!("IntersectionObserver" in window) || reduce) { els.forEach(function (el) { el.classList.add("in"); }); }
  else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { shown(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  // before and after slider
  function setPos(c, v) {
    v = Math.max(0, Math.min(100, v));
    c.style.setProperty("--pos", v + "%");
    var r = c.querySelector("input"); if (r) r.value = Math.round(v);
  }
  function sweep(c) {
    if (reduce || c.dataset.touched) return;
    var keys = [[0, 50], [1100, 22], [2400, 78], [3500, 50]], t0 = null;
    function ease(t) { return 0.5 - 0.5 * Math.cos(Math.PI * t); }
    function step(ts) {
      if (c.dataset.touched) return;
      if (t0 === null) t0 = ts;
      var t = ts - t0;
      for (var i = 1; i < keys.length; i++) {
        if (t <= keys[i][0]) {
          var a = keys[i - 1], b = keys[i], k = ease((t - a[0]) / (b[0] - a[0]));
          setPos(c, a[1] + (b[1] - a[1]) * k);
          return requestAnimationFrame(step);
        }
      }
      setPos(c, 50);
    }
    setTimeout(function () { requestAnimationFrame(step); }, 600);
  }
  Array.prototype.forEach.call(document.querySelectorAll(".compare"), function (c) {
    var dragging = false;
    function fromEvent(e) { var r = c.getBoundingClientRect(); setPos(c, (e.clientX - r.left) / r.width * 100); }
    c.addEventListener("pointerdown", function (e) { c.dataset.touched = "1"; dragging = true; if (c.setPointerCapture) c.setPointerCapture(e.pointerId); fromEvent(e); });
    c.addEventListener("pointermove", function (e) { if (dragging) fromEvent(e); });
    c.addEventListener("pointerup", function () { dragging = false; });
    c.addEventListener("pointercancel", function () { dragging = false; });
    var r = c.querySelector("input");
    if (r) r.addEventListener("input", function () { c.dataset.touched = "1"; setPos(c, +r.value); });
  });

  // phone menu
  var mb = document.querySelector(".menu-btn"), sheet = document.querySelector(".sheet");
  if (mb && sheet) {
    var mc = sheet.querySelector(".menu-close");
    function setMenu(open) {
      sheet.classList.toggle("open", open);
      document.body.classList.toggle("menu-open", open);
      mb.setAttribute("aria-expanded", open ? "true" : "false");
      if (open && mc) mc.focus(); else mb.focus();
    }
    mb.addEventListener("click", function () { setMenu(true); });
    if (mc) mc.addEventListener("click", function () { setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && sheet.classList.contains("open")) setMenu(false); });
  }

  // copy the phone number
  Array.prototype.forEach.call(document.querySelectorAll(".phone"), function (ph) {
    var btn = ph.querySelector(".copy"), note = ph.querySelector(".note"), num = ph.querySelector(".number");
    if (!btn) return;
    function selectNumber() {
      try {
        var r = document.createRange(); r.selectNodeContents(num);
        var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
        note.textContent = "Number selected. Copy it from here.";
      } catch (e) { note.textContent = "Press and hold the number to copy it."; }
    }
    btn.addEventListener("click", function () {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText("(561) 352-0435").then(function () { note.textContent = "Copied."; }, selectNumber);
        } else { selectNumber(); }
      } catch (e) { selectNumber(); }
    });
  });
})();
