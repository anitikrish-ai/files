    (() => {
      // Grounded portfolio dataset matching the three uploaded mockup screens
      const ARTWORKS = [
        {
          id: "01",
          title: "Blue Hour",
          src: "assets/art-01.jpg",
          medium: "Oil on Belgian linen",
          dimensions: "80 × 140 cm",
          year: "2024",
          surface: "Medium weave, warm grey ground",
          note: "Coastal cliffs just after sundown, painted with broad flat-bristle sweeps of Prussian blue, raw umber, and muted titanium lead over a dark underpainting.",
          palette: ["#1e3247", "#3f5d73", "#7d93a1", "#2c2f2d", "#c8d0cf"],
          auraA: "rgba(72, 132, 184, 0.25)",
          auraB: "rgba(44, 68, 102, 0.18)"
        },
        {
          id: "02",
          title: "Where the Light Lands",
          src: "assets/art-02.jpg",
          medium: "Oil on Belgian linen",
          dimensions: "90 × 160 cm",
          year: "2025",
          surface: "Medium weave, hand-primed",
          note: "Early morning across a quiet river marsh. Built up from thin ochre washes into heavy palette-knife impasto where the sunlight breaks across water and tall grass.",
          palette: ["#e8c282", "#c88a4a", "#7f522a", "#9aa0a8", "#f4e5c6"],
          auraA: "rgba(224, 159, 116, 0.22)",
          auraB: "rgba(114, 138, 178, 0.14)"
        },
        {
          id: "03",
          title: "Ember Field",
          src: "assets/art-03.jpg",
          medium: "Oil on Belgian linen",
          dimensions: "75 × 135 cm",
          year: "2026",
          surface: "Fine-medium weave, oil ground",
          note: "An autumn meadow in the last ten minutes of warm light. Layers of burnt sienna, transparent oxide red, and rose-violet cloud edges capture the shift toward dusk.",
          palette: ["#b04927", "#d87d45", "#6d2b1d", "#9f7887", "#f0b975"],
          auraA: "rgba(212, 98, 62, 0.24)",
          auraB: "rgba(138, 86, 126, 0.16)"
        }
      ];

      const MORPH_MODES = [
        { key: "liquid", label: "Liquid Glass" },
        { key: "frosted", label: "Frosted" },
        { key: "clay", label: "Soft Clay" },
        { key: "aurora", label: "Aurora" },
        { key: "prism", label: "Prism" },
        { key: "brutal", label: "Brutal" }
      ];

      let activeTab = "art";
      let activeIndex = 1; // Starts on "Where the Light Lands" matching the mockup
      let morphIndex = 0;
      let toastTimer = null;

      // Safe localStorage read
      try {
        const savedMorph = localStorage.getItem("07krish_x_morphism");
        const found = MORPH_MODES.findIndex(m => m.key === savedMorph);
        if (found >= 0) morphIndex = found;
      } catch (_) {}

      const root = document.documentElement;
      const body = document.body;
      const tabs = Array.from(document.querySelectorAll(".lenso-tab"));
      const tabbar = document.getElementById("lensoTabbar");
      const indicator = document.getElementById("tabIndicator");
      const dockSheen = document.getElementById("dockSheen");
      const toastEl = document.getElementById("toast");

      const views = {
        art: document.getElementById("view-art"),
        kit: document.getElementById("view-kit"),
        about: document.getElementById("view-about")
      };

      // Gallery elements
      const galleryTitle = document.getElementById("galleryTitle");
      const activeImg = document.getElementById("activeImg");
      const prevImg = document.getElementById("prevImg");
      const nextImg = document.getElementById("nextImg");
      const prevLabel = document.getElementById("prevLabel");
      const prevName = document.getElementById("prevName");
      const nextLabel = document.getElementById("nextLabel");
      const nextName = document.getElementById("nextName");
      const mobilePrevName = document.getElementById("mobilePrevName");
      const mobileNextName = document.getElementById("mobileNextName");
      const dotBtns = Array.from(document.querySelectorAll(".dot-btn"));
      const metaMedium = document.getElementById("metaMedium");
      const metaSize = document.getElementById("metaSize");
      const metaYear = document.getElementById("metaYear");
      const heroFrame = document.getElementById("heroFrame");
      const heroSheen = document.getElementById("heroSheen");

      // Modal elements
      const modal = document.getElementById("artworkModal");
      const modalCloseBtn = document.getElementById("modalCloseBtn");
      const modalImg = document.getElementById("modalImg");
      const modalIndex = document.getElementById("modalIndex");
      const modalTitle = document.getElementById("modalTitle");
      const modalNote = document.getElementById("modalNote");
      const modalMedium = document.getElementById("modalMedium");
      const modalDimensions = document.getElementById("modalDimensions");
      const modalYear = document.getElementById("modalYear");
      const modalSurface = document.getElementById("modalSurface");
      const modalPalette = document.getElementById("modalPalette");

      function showToast(msg) {
        toastEl.textContent = msg;
        toastEl.classList.add("show");
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1900);
      }

      function applyMorphism(idx, notify) {
        const mode = MORPH_MODES[idx % MORPH_MODES.length];
        body.setAttribute("data-morphism", mode.key);
        document.getElementById("morphismLabel").textContent = mode.label;
        try {
          localStorage.setItem("07krish_x_morphism", mode.key);
        } catch (_) {}
        if (notify) showToast("Surface: " + mode.label);
      }

      function updateAuraForState() {
        if (activeTab === "art") {
          const item = ARTWORKS[activeIndex];
          root.style.setProperty("--aura-a", item.auraA);
          root.style.setProperty("--aura-b", item.auraB);
        } else if (activeTab === "kit") {
          root.style.setProperty("--aura-a", "rgba(196, 128, 72, 0.19)");
          root.style.setProperty("--aura-b", "rgba(62, 108, 168, 0.15)");
        } else {
          root.style.setProperty("--aura-a", "rgba(218, 160, 106, 0.21)");
          root.style.setProperty("--aura-b", "rgba(148, 118, 92, 0.12)");
        }
      }

      function positionTabIndicator() {
        const activeBtn = tabs.find(btn => btn.dataset.tab === activeTab);
        if (!activeBtn) return;
        const x = activeBtn.offsetLeft - 6;
        indicator.style.width = activeBtn.offsetWidth + "px";
        indicator.style.transform = `translateX(${x}px)`;
        if (indicator.dataset.x !== String(x)) { indicator.dataset.x = String(x); glassTabs.squish(); }
      }

      function switchTab(nextTab) {
        if (!views[nextTab]) return;
        activeTab = nextTab;

        tabs.forEach(btn => {
          const isMatch = btn.dataset.tab === nextTab;
          btn.classList.toggle("active", isMatch);
          btn.setAttribute("aria-selected", String(isMatch));
        });

        Object.entries(views).forEach(([key, el]) => {
          el.classList.toggle("active", key === nextTab);
        });

        positionTabIndicator();
        updateAuraForState();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }

      function renderCarousel(animate = true) {
        const total = ARTWORKS.length;
        const prevIdx = (activeIndex - 1 + total) % total;
        const nextIdx = (activeIndex + 1) % total;

        const cur = ARTWORKS[activeIndex];
        const prev = ARTWORKS[prevIdx];
        const next = ARTWORKS[nextIdx];

        const apply = () => {
          galleryTitle.textContent = cur.title;
          activeImg.src = cur.src;
          activeImg.alt = cur.title;
          prevImg.src = prev.src;
          prevImg.alt = prev.title;
          nextImg.src = next.src;
          nextImg.alt = next.title;

          prevLabel.textContent = `${prev.id} / PREVIOUS`;
          prevName.textContent = prev.title;
          nextLabel.textContent = `${next.id} / NEXT`;
          nextName.textContent = next.title;
          mobilePrevName.textContent = prev.title;
          mobileNextName.textContent = next.title;

          metaMedium.textContent = cur.medium;
          metaSize.textContent = cur.dimensions;
          metaYear.textContent = cur.year;

          dotBtns.forEach((d, i) => d.classList.toggle("active", i === activeIndex));
          updateAuraForState();

          if (modal.classList.contains("open")) {
            populateModal(cur);
          }
        };

        if (animate) {
          galleryTitle.classList.add("switching");
          activeImg.classList.add("switching");
          setTimeout(() => {
            apply();
            galleryTitle.classList.remove("switching");
            activeImg.classList.remove("switching");
          }, 170);
        } else {
          apply();
        }
      }

      function stepCarousel(delta) {
        activeIndex = (activeIndex + delta + ARTWORKS.length) % ARTWORKS.length;
        renderCarousel(true);
      }

      function populateModal(item) {
        modalImg.src = item.src;
        modalImg.alt = item.title;
        modalIndex.textContent = `WORK ${item.id} / 0${ARTWORKS.length}`;
        modalTitle.textContent = item.title;
        modalNote.textContent = item.note;
        modalMedium.textContent = item.medium;
        modalDimensions.textContent = item.dimensions;
        modalYear.textContent = item.year;
        modalSurface.textContent = item.surface;
        modalPalette.innerHTML = item.palette
          .map(hex => `<span class="palette-chip" style="background:${hex}" title="${hex}"></span>`)
          .join("");
      }

      function openModal() {
        populateModal(ARTWORKS[activeIndex]);
        modal.classList.add("open");
        document.body.style.overflow = "hidden";
      }

      function closeModal() {
        modal.classList.remove("open");
        document.body.style.overflow = "";
      }

      // Glass components (js/glass/): GlassButton, GlassCard, GlassTabs
      GlassButton.mount();
      GlassCard.mount();
      const glassTabs = GlassTabs.mount({ tabbar, indicator, tabs, getActive: () => activeTab, select: switchTab });

      // Wire Lenso TabBar navigation
      tabs.forEach(btn => {
        btn.addEventListener("click", () => switchTab(btn.dataset.tab));
      });

      document.getElementById("brandHomeBtn").addEventListener("click", () => switchTab("art"));

      document.querySelectorAll("[data-nav-target]").forEach(btn => {
        btn.addEventListener("click", () => switchTab(btn.dataset.navTarget));
      });

      // Morphism mode toggle
      document.getElementById("morphismToggleBtn").addEventListener("click", () => {
        morphIndex = (morphIndex + 1) % MORPH_MODES.length;
        applyMorphism(morphIndex, true);
      });

      // Cursor-reactive specular sheen on Lenso TabBar
      tabbar.addEventListener("pointermove", e => {
        const rect = tabbar.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        dockSheen.style.setProperty("--dx", x + "%");
        dockSheen.style.setProperty("--dy", y + "%");
      });

      // Subtle 3D tilt & sheen on Hero Artwork card
      heroFrame.addEventListener("pointermove", e => {
        if (window.innerWidth <= 960) return;
        const rect = heroFrame.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * 5.2;
        const ry = (px - 0.5) * 6.5;
        heroFrame.style.transform = `perspective(1200px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
        heroSheen.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        heroSheen.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      });

      heroFrame.addEventListener("pointerleave", () => {
        heroFrame.style.transform = "";
      });

      // Carousel interactions
      document.getElementById("prevCard").addEventListener("click", () => stepCarousel(-1));
      document.getElementById("nextCard").addEventListener("click", () => stepCarousel(1));
      document.getElementById("mobilePrevBtn").addEventListener("click", () => stepCarousel(-1));
      document.getElementById("mobileNextBtn").addEventListener("click", () => stepCarousel(1));

      dotBtns.forEach(dot => {
        dot.addEventListener("click", () => {
          const target = Number(dot.dataset.index);
          if (target !== activeIndex) {
            activeIndex = target;
            renderCarousel(true);
          }
        });
      });

      heroFrame.addEventListener("click", openModal);
      heroFrame.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openModal();
        }
      });

      modalCloseBtn.addEventListener("click", closeModal);
      modal.addEventListener("click", e => {
        if (e.target === modal) closeModal();
      });

      // Touch swipe on carousel stage
      let touchStartX = null;
      const stage = document.getElementById("carouselStage");
      stage.addEventListener("touchstart", e => {
        touchStartX = e.changedTouches[0].clientX;
      }, { passive: true });
      stage.addEventListener("touchend", e => {
        if (touchStartX === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(dx) > 48) {
          stepCarousel(dx < 0 ? 1 : -1);
        }
      }, { passive: true });

      // Art materials interactive accordion + photo focus zoom
      const materialRows = Array.from(document.querySelectorAll(".material-row"));
      const materialsImg = document.getElementById("materialsImg");

      materialRows.forEach(row => {
        const toggleRow = () => {
          const willExpand = !row.classList.contains("expanded");
          materialRows.forEach(r => {
            r.classList.remove("expanded");
            r.setAttribute("aria-expanded", "false");
          });
          materialsImg.classList.remove("zoom-oil", "zoom-linen", "zoom-brush");
          if (willExpand) {
            row.classList.add("expanded");
            row.setAttribute("aria-expanded", "true");
            materialsImg.classList.add(row.dataset.zoom);
          }
        };
        row.addEventListener("click", toggleRow);
        row.addEventListener("keydown", e => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggleRow();
          }
        });
      });

      // Keyboard navigation shortcuts
      window.addEventListener("keydown", e => {
        if (e.key === "Escape" && modal.classList.contains("open")) {
          closeModal();
          return;
        }
        if (e.key === "1") switchTab("art");
        if (e.key === "2") switchTab("kit");
        if (e.key === "3") switchTab("about");
        if (activeTab === "art") {
          if (e.key === "ArrowLeft") stepCarousel(-1);
          if (e.key === "ArrowRight") stepCarousel(1);
        }
      });

      // Keep indicator aligned on resize & initial font load
      window.addEventListener("resize", positionTabIndicator);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(positionTabIndicator);
      }

      // Initial render
      applyMorphism(morphIndex, false);
      renderCarousel(false);
      requestAnimationFrame(positionTabIndicator);
    })();
  
