/**
 * SUPERBIA MENTIS — HOME PAGE CONTROLLER
 * Handles the ready-to-drop 10s video slot, G2-style 4-card hub rendering,
 * scroll progress bar, and smooth card entrance reveal.
 */

(function () {
  "use strict";

  const ARROW_SVG =
    '<svg class="g2-card__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m0 0-6-6m6 6-6 6"/></svg>';

  function initHomeCopy() {
    const { collective } = SITE_CONFIG;
    document.getElementById("homeEyebrow").textContent = collective.homeWelcomeEyebrow;
    document.getElementById("homeLead").textContent = collective.homeWelcomeLead;
    document.getElementById("homeHubIntro").textContent = collective.homeHubIntro;

    const navTwitch = document.getElementById("navTwitchBtn");
    if (navTwitch) navTwitch.href = collective.twitchUrl;
  }

  /**
   * Ready-to-drop video loader:
   * Attempts to load SITE_CONFIG.collective.heroVideoFile (hero-clip.mp4).
   * If present, smoothly fades it in and hides the slot-ready badge.
   * If missing, keeps the animated SM cyber-motion backdrop seamlessly active.
   */
  function initHeroVideoSlot() {
    const video = document.getElementById("heroVideo");
    const badge = document.getElementById("videoSlotBadge");
    if (!video) return;

    const src = SITE_CONFIG.collective.heroVideoFile || "hero-clip.mp4";
    const sourceEl = document.createElement("source");
    sourceEl.src = src;
    sourceEl.type = "video/mp4";
    video.appendChild(sourceEl);

    video.addEventListener("loadeddata", () => {
      video.classList.add("is-ready");
      if (badge) badge.classList.add("is-hidden");
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    });

    video.addEventListener("error", () => {
      video.classList.remove("is-ready");
    });

    video.load();
  }

  /**
   * Renders the 4 G2-style portrait showcase cards:
   * Gaming Reviews | Tech Reviews | Articles | Meet the Roster
   */
  function renderG2Cards() {
    const grid = document.getElementById("g2Grid");
    if (!grid) return;

    const frag = document.createDocumentFragment();

    SITE_CONFIG.homeCards.forEach((card, i) => {
      const el = document.createElement("a");
      el.href = card.href;
      el.className = "g2-card";
      el.style.setProperty("--g2-accent-a", card.accentA);
      el.style.setProperty("--g2-accent-b", card.accentB);
      el.style.setProperty("--stagger", `${i * 95}ms`);

      el.innerHTML = `
        <div class="g2-card__media">
          <img src="${card.image}" alt="${card.title}" loading="lazy" />
          <div class="g2-card__pattern" aria-hidden="true"></div>
          <div class="g2-card__shade" aria-hidden="true"></div>
        </div>

        <!-- Minimal resting label (fades smoothly out when the angled G2 panel rises on hover) -->
        <div class="g2-card__rest">
          <span class="g2-card__rest-badge">${card.badge}</span>
          <h2 class="g2-card__rest-title">${card.title}</h2>
        </div>

        <!-- G2-inspired angled reveal drawer + SM gradient accent bar -->
        <div class="g2-card__drawer">
          <div class="g2-card__wedge">
            <h2 class="g2-card__title">${card.title}</h2>
            <span class="g2-card__pill">${card.badge}</span>
            <p class="g2-card__tagline">${card.tagline}</p>
          </div>
          <div class="g2-card__bar">
            <span>${card.cta}</span>
            ${ARROW_SVG}
          </div>
        </div>
      `;

      frag.appendChild(el);
    });

    grid.appendChild(frag);
  }

  function initScrollEffects() {
    const bar = document.getElementById("scrollProgressBar");
    const header = document.getElementById("siteHeader");
    const cards = Array.from(document.querySelectorAll(".g2-card"));

    function onScroll() {
      const y = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (bar) bar.style.width = `${Math.min(100, (y / max) * 100).toFixed(2)}%`;
      if (header) header.classList.toggle("is-scrolled", y > 36);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15 }
      );
      cards.forEach((c) => io.observe(c));
    } else {
      cards.forEach((c) => c.classList.add("is-visible"));
    }
  }

  initHomeCopy();
  initHeroVideoSlot();
  renderG2Cards();
  initScrollEffects();
})();
