/**
 * SUPERBIA MENTIS — HOME PAGE CONTROLLER
 * Handles the ready-to-drop 10s video slot, G2-style 4-card hub rendering,
 * auto-updating YouTube Latest Uploads showcase, and scroll reveal effects.
 */

(function () {
  "use strict";

  const ARROW_SVG =
    '<svg class="g2-card__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m0 0-6-6m6 6-6 6"/></svg>';

  const PLAY_SVG =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v14l11-7-11-7z"/></svg>';

  function initHomeCopy() {
    const { collective, youtube } = SITE_CONFIG;
    document.getElementById("homeEyebrow").textContent = collective.homeWelcomeEyebrow;
    document.getElementById("homeLead").textContent = collective.homeWelcomeLead;
    document.getElementById("homeHubIntro").textContent = collective.homeHubIntro;

    const navTwitch = document.getElementById("navTwitchBtn");
    if (navTwitch) navTwitch.href = collective.twitchUrl;

    const ytBtn = document.getElementById("ytSubscribeBtn");
    if (ytBtn && youtube && youtube.channelUrl) {
      ytBtn.href = `${youtube.channelUrl}?sub_confirmation=1`;
    }
  }

  /**
   * Ready-to-drop video loader:
   * Attempts to load SITE_CONFIG.collective.heroVideoFile (hero-clip.mp4).
   * If present, smoothly fades it in and hides the slot-ready badge.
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

  /**
   * Fetches latest regular YouTube uploads (excluding livestreams & Shorts via UULF)
   * from the Cloudflare Worker /youtube route and renders a click-to-play spotlight.
   */
  function formatShortDate(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function initYouTubeSection() {
    const stage = document.getElementById("ytStage");
    const ytCfg = SITE_CONFIG.youtube;
    if (!stage || !ytCfg) return;

    function renderFallbackCard() {
      stage.innerHTML = `
        <div class="yt-fallback">
          <div class="yt-fallback__content">
            <span class="yt-fallback__badge">YOUTUBE CHANNEL</span>
            <h3 class="yt-fallback__title">Gaming &amp; Tech Reviews on YouTube</h3>
            <p class="yt-fallback__text">
              Catch our latest video reviews, hardware tests, and edited highlights straight on the Superbia Mentis YouTube channel.
            </p>
            <a href="${ytCfg.channelUrl}" class="btn btn--primary" target="_blank" rel="noopener noreferrer">
              <span>Visit Superbia Mentis on YouTube →</span>
            </a>
          </div>
        </div>
      `;
    }

    function renderVideos(videos) {
      let activeIdx = 0;

      function mountFeatured(idx, autoPlay) {
        activeIdx = idx;
        const vid = videos[idx];
        const featuredEl = stage.querySelector(".yt-featured");
        const sideBtns = stage.querySelectorAll(".yt-side-card");

        sideBtns.forEach((b, i) => b.classList.toggle("is-active", i === idx));

        const dateLabel = formatShortDate(vid.publishedAt);
        const mediaMarkup = autoPlay
          ? `<iframe class="yt-iframe" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(vid.id)}?autoplay=1&rel=0" title="${escapeHtml(vid.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`
          : `
            <button type="button" class="yt-facade" aria-label="Play ${escapeHtml(vid.title)}">
              <img src="${vid.thumbnailHd || vid.thumbnail}" onerror="this.onerror=null;this.src='${vid.thumbnail}'" alt="${escapeHtml(vid.title)}" loading="lazy" />
              <span class="yt-facade__shade" aria-hidden="true"></span>
              <span class="yt-facade__play" aria-hidden="true">${PLAY_SVG}</span>
              <span class="yt-facade__pill">${idx === 0 ? "LATEST UPLOAD" : "WATCH NOW"}</span>
            </button>
          `;

        featuredEl.innerHTML = `
          <div class="yt-featured__player">${mediaMarkup}</div>
          <div class="yt-featured__info">
            <div class="yt-featured__meta">
              <span>${dateLabel || "Superbia Mentis"}</span>
              <a href="${vid.url}" target="_blank" rel="noopener noreferrer">Open on YouTube ↗</a>
            </div>
            <h3 class="yt-featured__title">${escapeHtml(vid.title)}</h3>
          </div>
        `;

        const playBtn = featuredEl.querySelector(".yt-facade");
        if (playBtn) {
          playBtn.addEventListener("click", () => mountFeatured(idx, true));
        }
      }

      const hasSideList = videos.length > 1;
      stage.className = `yt-stage${hasSideList ? " yt-stage--split" : ""}`;
      stage.innerHTML = `
        <div class="yt-featured"></div>
        ${hasSideList ? '<div class="yt-side-list" role="list"></div>' : ""}
      `;

      if (hasSideList) {
        const listEl = stage.querySelector(".yt-side-list");
        videos.forEach((vid, i) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `yt-side-card${i === 0 ? " is-active" : ""}`;
          btn.innerHTML = `
            <div class="yt-side-card__thumb">
              <img src="${vid.thumbnail}" alt="" loading="lazy" />
              <span class="yt-side-card__play" aria-hidden="true">${PLAY_SVG}</span>
            </div>
            <div class="yt-side-card__meta">
              <span class="yt-side-card__date">${formatShortDate(vid.publishedAt) || "Upload"}</span>
              <span class="yt-side-card__title">${escapeHtml(vid.title)}</span>
            </div>
          `;
          btn.addEventListener("click", () => mountFeatured(i, false));
          listEl.appendChild(btn);
        });
      }

      mountFeatured(0, false);
    }

    try {
      const url = new URL(ytCfg.endpointUrl);
      if (ytCfg.uploadsPlaylistId) url.searchParams.set("playlistId", ytCfg.uploadsPlaylistId);
      else if (ytCfg.channelId) url.searchParams.set("channelId", ytCfg.channelId);
      url.searchParams.set("limit", String(ytCfg.maxVideos || 4));

      const res = await fetch(url.toString());
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      if (Array.isArray(data.videos) && data.videos.length > 0) {
        renderVideos(data.videos);
      } else {
        renderFallbackCard();
      }
    } catch (_) {
      renderFallbackCard();
    }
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
  initYouTubeSection();
  initScrollEffects();
})();
