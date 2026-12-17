/*
 * GlassCard (plain JS, no build step).
 * A light follows the pointer across glass surfaces. Add class "glass-card" to any
 * element for a card; the default selector also covers the site's pills and frames.
 * Usage: GlassCard.mount({ selector? })  ->  { destroy() }
 */
(function (global) {
  "use strict";
  var SHEEN = ".glass-card,.lenso-btn,.lenso-chip-btn,.mobile-arrow-btn,.nav-circle-btn,.modal-card,.modal-specs,.hero-inspect-pill,.spec-pill,.side-frame,.lenso-toast";

  function mount(options) {
    var selector = (options && options.selector) || SHEEN;
    var root = (options && options.root) || document;

    function onMove(e) {
      var el = e.target.closest && e.target.closest(selector);
      if (!el) return;
      var spot = el.querySelector(":scope > .spot");
      if (!spot) {
        spot = document.createElement("span");
        spot.className = "spot";
        el.appendChild(spot);
      }
      var r = el.getBoundingClientRect();
      spot.style.setProperty("--gx", (e.clientX - r.left) + "px");
      spot.style.setProperty("--gy", (e.clientY - r.top) + "px");
    }

    root.addEventListener("pointermove", onMove, { passive: true });
    return { destroy: function () { root.removeEventListener("pointermove", onMove); } };
  }

  global.GlassCard = { mount: mount };
})(window);
