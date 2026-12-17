/*
 * GlassButton (plain JS, no build step).
 * Hold a button and drag: it follows a little way, rubber-banded, stretches,
 * and swings back on release. Presses send a ripple out.
 * Opt out per button with data-glass-pull="false" (the kit's pull={false}).
 * Usage: GlassButton.mount()  ->  { destroy() }
 */
(function (global) {
  "use strict";
  var PULL = ".lenso-btn,.lenso-chip-btn,.mobile-arrow-btn,.nav-circle-btn";
  var SPRING = "cubic-bezier(.34,1.56,.64,1)";

  function mount(options) {
    var root = (options && options.root) || document;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var press = null;

    function ripple(el, e) {
      if (reduce) return;
      var r = el.getBoundingClientRect();
      var size = Math.max(r.width, r.height) * 2.2;
      var dot = document.createElement("span");
      dot.className = "ripple";
      dot.style.width = size + "px";
      dot.style.height = size + "px";
      dot.style.left = (e.clientX - r.left - size / 2) + "px";
      dot.style.top = (e.clientY - r.top - size / 2) + "px";
      el.appendChild(dot);
      setTimeout(function () { dot.remove(); }, 700);
    }

    function onDown(e) {
      var el = e.target.closest && e.target.closest(PULL);
      if (!el) return;
      ripple(el, e);
      if (reduce || el.dataset.glassPull === "false") return;
      press = { el: el, x: e.clientX, y: e.clientY };
      el.style.transition = "none";
    }

    function onMove(e) {
      if (!press) return;
      var dx = e.clientX - press.x, dy = e.clientY - press.y;
      var d = Math.hypot(dx, dy) || 1;
      var band = 14 * (1 - Math.exp(-d / 60)); // rubber band, asymptote 14px
      press.el.style.translate = (dx / d) * band + "px " + (dy / d) * band + "px";
      press.el.style.scale =
        (1 + Math.min(0.1, Math.abs(dx) / 500)) + " " + (1 + Math.min(0.1, Math.abs(dy) / 500));
    }

    function release() {
      if (!press) return;
      var el = press.el;
      press = null;
      el.style.transition = "translate 520ms " + SPRING + ", scale 520ms " + SPRING;
      el.style.translate = "0px 0px";
      el.style.scale = "1 1";
      setTimeout(function () {
        if (press && press.el === el) return; // a new press owns the element now
        el.style.removeProperty("transition");
        el.style.removeProperty("translate");
        el.style.removeProperty("scale");
      }, 540);
    }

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

  global.GlassButton = { mount: mount };
})(window);
