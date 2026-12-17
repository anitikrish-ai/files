/*
 * GlassTabs (plain JS, no build step).
 * The dock's sliding lens squishes as it glides to a new tab, and the arrow keys
 * move between tabs (radiogroup pattern: one tab stop, arrows move the selection).
 * Usage: GlassTabs.mount({ tabbar, indicator, tabs, getActive, select })  ->  { squish }
 */
(function (global) {
  "use strict";

  function mount(o) {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var timer = null;

    function squish() {
      if (reduce) return;
      o.indicator.classList.add("is-moving");
      clearTimeout(timer);
      timer = setTimeout(function () { o.indicator.classList.remove("is-moving"); }, 480);
    }

    o.tabbar.addEventListener("keydown", function (e) {
      var step = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
      if (!step) return;
      e.preventDefault();
      e.stopPropagation(); // keep the carousel's own arrow keys out of this
      var i = o.tabs.findIndex(function (t) { return t.dataset.tab === o.getActive(); });
      var next = o.tabs[(i + step + o.tabs.length) % o.tabs.length];
      next.focus();
      o.select(next.dataset.tab);
    });

    return { squish: squish };
  }

  global.GlassTabs = { mount: mount };
})(window);
