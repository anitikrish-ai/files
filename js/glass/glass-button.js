(function (window, document) {
  "use strict";
  var SELECTOR = "[data-glass-button]";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var EASE = "cubic-bezier(.34,1.56,.64,1)";
  var press = null;

  function ripple(el, e) {
    var r = el.getBoundingClientRect();
    var size = Math.max(r.width, r.height) * 2.2;
    var dot = document.createElement("span");
    dot.className = "ripple";
    dot.style.cssText = "width:" + size + "px;height:" + size + "px;left:" + (e.clientX - r.left - size / 2) + "px;top:" + (e.clientY - r.top - size / 2) + "px";
    el.appendChild(dot);
    setTimeout(function () { dot.remove(); }, 700);
  }

  function setPull(el, o) {
    el.style.setProperty("--glass-tx", o.tx + "px");
    el.style.setProperty("--glass-ty", o.ty + "px");
    el.style.setProperty("--glass-rot", o.rot + "deg");
    el.style.setProperty("--glass-sx", o.sx);
    el.style.setProperty("--glass-sy", o.sy);
  }

  function melt(p) {
    var group = p.group, a = p.el.getBoundingClientRect(), gr = group.getBoundingClientRect();
    group.querySelectorAll(SELECTOR).forEach(function (s) {
      if (s === p.el) return;
      var b = s.getBoundingClientRect();
      var gap = b.left >= a.right ? b.left - a.right : a.left >= b.right ? a.left - b.right : -1;
      if (gap < 0 || gap >= 24) {
        if (s.glassBridge) { s.glassBridge.remove(); s.glassBridge = null; }
        return;
      }
      var n = s.glassBridge || (s.glassBridge = document.createElement("span"));
      n.className = "glass-bridge";
      var top = Math.max(a.top, b.top), bottom = Math.min(a.bottom, b.bottom);
      var h = (bottom - top) * 0.7, cy = (top + bottom) / 2 - gr.top;
      var left = (b.left >= a.right ? a.right : b.right) - gr.left;
      var opacity = gap <= 6 ? 1 : (24 - gap) / 18;
      n.style.cssText = "left:" + left + "px;width:" + gap + "px;top:" + (cy - h / 2) + "px;height:" + h + "px;opacity:" + opacity.toFixed(2);
      if (!n.parentNode) group.appendChild(n);
    });
  }

  function unmelt(group) {
    if (!group) return;
    group.querySelectorAll(".glass-bridge").forEach(function (n) { n.remove(); });
    group.querySelectorAll(SELECTOR).forEach(function (s) { s.glassBridge = null; });
  }

  function onDown(e) {
    var el = e.target.closest && e.target.closest(SELECTOR);
    if (!el || e.button !== 0) return;
    if (!reduce.matches) ripple(el, e);
    if (reduce.matches || el.dataset.pull === "false") return;
    var wide = el.getBoundingClientRect().width > 72;
    press = { el: el, x: e.clientX, y: e.clientY, cap: wide ? 10 : 14, live: !wide, group: el.closest("[data-glass-group]") };
    el.style.transition = "none";
  }

  function onMove(e) {
    var p = press;
    if (!p) return;
    if (!p.live) {
      var r = p.el.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return;
      p.live = true;
      p.x = e.clientX;
      p.y = e.clientY;
    }
    var dx = e.clientX - p.x, dy = e.clientY - p.y, d = Math.hypot(dx, dy) || 0.0001;
    var band = p.cap * (1 - Math.exp(-d / 60)), k = band / p.cap;
    setPull(p.el, {
      tx: (dx / d) * band,
      ty: (dy / d) * band,
      rot: Math.atan2(dy, dx) * 180 / Math.PI,
      sx: (1 + k * 0.1).toFixed(3),
      sy: (1 - k * 0.05).toFixed(3)
    });
    if (p.group) melt(p);
  }

  function release() {
    if (!press) return;
    var p = press, el = p.el;
    press = null;
    unmelt(p.group);
    el.style.transition = "transform 520ms " + EASE;
    setPull(el, { tx: 0, ty: 0, rot: 0, sx: 1, sy: 1 });
    setTimeout(function () {
      if (!press || press.el !== el) el.style.transition = "";
    }, 540);
  }

  function mount(root) {
    root = root || document;
    root.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return {
      destroy: function () {
        root.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", release);
        window.removeEventListener("pointercancel", release);
      }
    };
  }

  function setTempo(name) {
    document.documentElement.setAttribute("data-tempo", name);
  }

  window.GlassButton = { mount: mount, setTempo: setTempo };
})(window, document);
