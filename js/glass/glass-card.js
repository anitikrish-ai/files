(function (window, document) {
  "use strict";
  var HOSTS = "[data-glass-card],[data-glass-button]";

  function move(e) {
    var el = e.target.closest && e.target.closest(HOSTS);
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

  function mount(root) {
    (root || document).addEventListener("pointermove", move, { passive: true });
  }

  window.GlassCard = { mount: mount };
})(window, document);
