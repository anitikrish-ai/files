(function (window, document) {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var clamp = function (v, lo, hi) { return Math.min(hi, Math.max(lo, v)); };

  function mount(root, options) {
    options = options || {};
    var key = options.key || "value";
    var onChange = options.onChange || function () {};
    var lens = root.querySelector(".lenso-tab-indicator");
    var tabs = Array.prototype.slice.call(root.querySelectorAll(".lenso-tab"));
    var vertical = root.getAttribute("data-orientation") === "vertical";
    var value = null, pos = { x: 0, y: 0 }, drag = null, dragEnd = 0, timer = 0;

    function valueOf(t) { return t.dataset[key]; }
    function indexOf(v) {
      return tabs.findIndex(function (t) { return valueOf(t) === v; });
    }

    function place(tab, animate) {
      pos = { x: tab.offsetLeft, y: tab.offsetTop };
      lens.style.transition = animate && !reduce.matches ? "" : "none";
      lens.style.width = tab.offsetWidth + "px";
      lens.style.height = tab.offsetHeight + "px";
      lens.style.transform = "translate(" + pos.x + "px," + pos.y + "px)";
    }

    function squish() {
      if (reduce.matches) return;
      lens.setAttribute("data-glass-moving", "");
      clearTimeout(timer);
      timer = setTimeout(function () { lens.removeAttribute("data-glass-moving"); }, 480);
    }

    function setValue(v, animate) {
      var i = indexOf(v);
      if (i < 0) return;
      var changed = v !== value;
      value = v;
      tabs.forEach(function (t) {
        var on = valueOf(t) === v;
        t.classList.toggle("active", on);
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
      });
      place(tabs[i], animate !== false);
      if (changed && animate !== false) squish();
    }

    function choose(v) {
      if (v === value) return;
      setValue(v, true);
      onChange(v);
    }

    root.addEventListener("keydown", function (e) {
      var i = indexOf(value), to;
      var prev = vertical ? "ArrowUp" : "ArrowLeft", next = vertical ? "ArrowDown" : "ArrowRight";
      if (e.key === prev) to = i - 1;
      else if (e.key === next) to = i + 1;
      else if (e.key === "Home") to = 0;
      else if (e.key === "End") to = tabs.length - 1;
      else return;
      e.preventDefault();
      e.stopPropagation();
      to = (to + tabs.length) % tabs.length;
      tabs[to].focus();
      choose(valueOf(tabs[to]));
    });

    root.addEventListener("pointerdown", function (e) {
      var tab = e.target.closest && e.target.closest(".lenso-tab");
      if (!tab || e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, start: pos, at: pos, moved: false };
      lens.setAttribute("data-glass-pressing", "");
    });

    window.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 5) return;
      drag.moved = true;
      var first = tabs[0], last = tabs[tabs.length - 1];
      lens.style.transition = "none";
      drag.at = vertical
        ? { x: drag.start.x, y: clamp(drag.start.y + dy, first.offsetTop, last.offsetTop) }
        : { x: clamp(drag.start.x + dx, first.offsetLeft, last.offsetLeft), y: drag.start.y };
      lens.style.transform = "translate(" + drag.at.x + "px," + drag.at.y + "px)";
    });

    function finish() {
      if (!drag) return;
      var d = drag;
      drag = null;
      lens.removeAttribute("data-glass-pressing");
      if (!d.moved) return;
      dragEnd = performance.now();
      var c = vertical ? d.at.y + lens.offsetHeight / 2 : d.at.x + lens.offsetWidth / 2;
      var best = tabs[0], gap = Infinity;
      tabs.forEach(function (t) {
        var mid = vertical ? t.offsetTop + t.offsetHeight / 2 : t.offsetLeft + t.offsetWidth / 2;
        if (Math.abs(mid - c) < gap) { gap = Math.abs(mid - c); best = t; }
      });
      choose(valueOf(best));
      place(tabs[indexOf(value)], true);
    }
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);

    root.addEventListener("click", function (e) {
      var tab = e.target.closest && e.target.closest(".lenso-tab");
      if (!tab || performance.now() - dragEnd < 350) return;
      choose(valueOf(tab));
    });

    var initial = tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0] || tabs[0];
    setValue(valueOf(initial), false);

    return {
      setValue: function (v) { setValue(v, true); },
      refresh: function () { if (indexOf(value) > -1) place(tabs[indexOf(value)], false); },
      value: function () { return value; }
    };
  }

  window.GlassTabs = { mount: mount };
})(window, document);
