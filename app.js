/**
 * SUPERBIA MENTIS — INTERACTIVE SCROLL ENGINE & RENDERER
 * Builds streamer spotlight sections from SITE_CONFIG and runs
 * smooth scroll-linked transitions, ambient color morphing, and navigation rail.
 */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TWITCH_SVG =
    '<svg class="icon-twitch" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.265 3 3 6.236v13.223h4.502V21l2.531 1.541h2.25l1.969-1.541h3.094L21 17.345V3H4.265zm14.906 13.485-2.812 2.812h-4.5l-2.391 2.391v-2.391H5.812V4.828h13.359v11.657zM15.375 8.203h1.828v5.203h-1.828V8.203zm-4.922 0h1.828v5.203h-1.828V8.203z"/></svg>';

  /* ------------------------------------------------------------------------
     1. POPULATE COLLECTIVE COPY & LINKS FROM SITE_CONFIG
     ------------------------------------------------------------------------ */
  function initCollective() {
    const { collective } = SITE_CONFIG;

    document.getElementById("heroEyebrow").textContent = collective.eyebrow;
    document.getElementById("heroLead").textContent = collective.lead;
    document.getElementById("heroAbout").textContent = collective.aboutUs;
    document.getElementById("outroText").textContent = collective.outroText;

    ["navTwitchBtn", "heroTwitchBtn", "outroTwitchBtn"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.href = collective.twitchUrl;
    });

    const discordBtn = document.getElementById("outroDiscordBtn");
    if (discordBtn) discordBtn.href = collective.discordUrl;
  }

  /* ------------------------------------------------------------------------
     2. RENDER STREAMER VERTICAL REVEAL SECTIONS + SQUAD STRIP
     ------------------------------------------------------------------------ */
  function buildLogoMarkup(streamer) {
    if (!streamer.logo || streamer.logoStyle === "placeholder") {
      const initials = streamer.monogram || streamer.name.slice(0, 2).toUpperCase();
      return `
        <div class="streamer-logo-frame--placeholder" aria-label="${streamer.name} emblem placeholder">
          <div class="placeholder-crest__ring" aria-hidden="true"></div>
          <span class="placeholder-crest__initials">${initials}</span>
          <span class="placeholder-crest__sub">${streamer.displayTag || streamer.name}</span>
        </div>
      `;
    }
    const encodedSrc = encodeURI(streamer.logo);
    if (streamer.logoStyle === "framed-crop") {
      return `
        <div class="streamer-logo-frame--crop">
          <img src="${encodedSrc}" alt="${streamer.name} logo" loading="lazy" />
        </div>
      `;
    }
    if (streamer.logoStyle === "moonlit-crest") {
      return `
        <div class="streamer-logo-frame--moonlit">
          <img src="${encodedSrc}" alt="${streamer.name} logo" loading="lazy" />
        </div>
      `;
    }
    return `<img src="${encodedSrc}" alt="${streamer.name} logo" class="streamer-logo streamer-logo--transparent" loading="lazy" />`;
  }

  function renderStreamers() {
    const stack = document.getElementById("streamersStack");
    const squadStrip = document.getElementById("squadStrip");
    const total = String(SITE_CONFIG.streamers.length).padStart(2, "0");

    const sectionFragment = document.createDocumentFragment();
    const stripFragment = document.createDocumentFragment();

    SITE_CONFIG.streamers.forEach((streamer, idx) => {
      const isReverse = idx % 2 === 1;
      const section = document.createElement("section");
      section.id = streamer.id;
      section.className = `streamer-section section-track${isReverse ? " streamer-section--reverse" : ""}`;
      section.dataset.sectionId = streamer.id;
      section.dataset.label = streamer.name;
      section.dataset.accentA = streamer.accentA;
      section.dataset.accentB = streamer.accentB;
      section.style.setProperty("--card-accent-a", streamer.accentA);
      section.style.setProperty("--card-accent-b", streamer.accentB);

      const tagsHtml = streamer.tags
        .map((tag) => `<span class="streamer-tag">${tag}</span>`)
        .join("");

      section.innerHTML = `
        <article class="streamer-card">
          <div class="streamer-card__aura" aria-hidden="true"></div>
          <div class="streamer-card__watermark" aria-hidden="true">${streamer.index}</div>

          <div class="streamer-visual">
            <div class="streamer-visual__halo" aria-hidden="true"></div>
            <div class="streamer-visual__ring" aria-hidden="true"></div>
            ${buildLogoMarkup(streamer)}
          </div>

          <div class="streamer-info">
            <div class="streamer-meta reveal-child">
              <span class="streamer-role">${streamer.role}</span>
            </div>

            <h2 class="streamer-name reveal-child">${streamer.name}</h2>

            <div class="streamer-bio-wrap reveal-child">
              <div class="streamer-bio-label">ABOUT ME</div>
              <p class="streamer-bio">${streamer.bio}</p>
            </div>

            <div class="streamer-tags reveal-child">${tagsHtml}</div>

            <div class="streamer-actions reveal-child">
              <a href="${streamer.twitchUrl}" class="btn btn--streamer" target="_blank" rel="noopener noreferrer">
                ${TWITCH_SVG}
                <span>Watch ${streamer.name} on Twitch</span>
              </a>
              <span class="streamer-handle">${streamer.handle}</span>
            </div>
          </div>
        </article>
      `;

      sectionFragment.appendChild(section);

      // Mini avatar chip in the wrap-up squad strip
      const chip = document.createElement("a");
      chip.href = `#${streamer.id}`;
      chip.className = "squad-chip";
      if (!streamer.logo || streamer.logoStyle === "placeholder") {
        const initials = streamer.monogram || streamer.name.slice(0, 2).toUpperCase();
        chip.innerHTML = `
          <span class="squad-chip__avatar squad-chip__avatar--placeholder">${initials}</span>
          <span>${streamer.name}</span>
        `;
      } else {
        const avatarMod =
          streamer.logoStyle === "framed-crop"
            ? " squad-chip__avatar--crop"
            : streamer.logoStyle === "moonlit-crest"
            ? " squad-chip__avatar--light"
            : "";

        chip.innerHTML = `
          <span class="squad-chip__avatar${avatarMod}">
            <img src="${encodeURI(streamer.logo)}" alt="" loading="lazy" />
          </span>
          <span>${streamer.name}</span>
        `;
      }
      stripFragment.appendChild(chip);
    });

    stack.appendChild(sectionFragment);
    squadStrip.appendChild(stripFragment);
  }

  /* ------------------------------------------------------------------------
     3. BUILD VERTICAL NAVIGATION RAIL
     ------------------------------------------------------------------------ */
  function buildRosterRail() {
    const rail = document.getElementById("rosterRail");
    const sections = Array.from(document.querySelectorAll(".section-track"));

    sections.forEach((sec) => {
      const link = document.createElement("a");
      link.href = `#${sec.id}`;
      link.className = "roster-rail__item";
      link.dataset.target = sec.id;
      link.innerHTML = `
        <span class="roster-rail__label">${sec.dataset.label}</span>
        <span class="roster-rail__dot" aria-hidden="true"></span>
      `;
      rail.appendChild(link);
    });
  }

  /* ------------------------------------------------------------------------
     4. SCROLL-LINKED REVEAL, PARALLAX & AMBIENT MORPH ENGINE
     ------------------------------------------------------------------------ */
  function initScrollChoreography() {
    const progressBar = document.getElementById("scrollProgressBar");
    const header = document.getElementById("siteHeader");
    const orbPrimary = document.getElementById("orbPrimary");
    const orbSecondary = document.getElementById("orbSecondary");
    const allSections = Array.from(document.querySelectorAll(".section-track"));
    const streamerSections = Array.from(document.querySelectorAll(".streamer-section"));
    const railItems = Array.from(document.querySelectorAll(".roster-rail__item"));

    let activeSectionId = null;
    let ticking = false;

    function clamp(val, min, max) {
      return Math.min(Math.max(val, min), max);
    }

    function setActiveSection(sec) {
      if (!sec || sec.id === activeSectionId) return;
      activeSectionId = sec.id;

      // Update global ambient orb colors smoothly to match active streamer
      const accentA = sec.dataset.accentA || "#67D7FF";
      const accentB = sec.dataset.accentB || "#9B5CF6";
      document.documentElement.style.setProperty("--active-a", accentA);
      document.documentElement.style.setProperty("--active-b", accentB);

      // Update active rail indicator
      railItems.forEach((item) => {
        item.classList.toggle("is-active", item.dataset.target === sec.id);
      });

      // Highlight spotlighted streamer card
      streamerSections.forEach((s) => {
        s.classList.toggle("is-spotlight", s.id === sec.id);
      });
    }

    function updateOnScroll() {
      ticking = false;

      const scrollY = window.scrollY;
      const vh = window.innerHeight || 1;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const scrollRatio = clamp(scrollY / maxScroll, 0, 1);

      // 1) Top progress bar + header state
      progressBar.style.width = `${(scrollRatio * 100).toFixed(2)}%`;
      header.classList.toggle("is-scrolled", scrollY > 36);

      // 2) Subtle floating drift on ambient orbs tied to scroll
      if (!prefersReducedMotion) {
        const driftX = Math.sin(scrollRatio * Math.PI * 3) * 55;
        const driftY = Math.cos(scrollRatio * Math.PI * 2) * 40;
        orbPrimary.style.transform = `translate3d(${driftX.toFixed(1)}px, ${driftY.toFixed(1)}px, 0)`;
        orbSecondary.style.transform = `translate3d(${(-driftX * 0.85).toFixed(1)}px, ${(-driftY * 0.9).toFixed(1)}px, 0)`;
      }

      // 3) Determine which section is closest to viewport center
      const viewportCenter = vh * 0.5;
      let closestSection = allSections[0];
      let smallestDistance = Infinity;

      allSections.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        const secCenter = rect.top + rect.height * 0.5;
        const dist = Math.abs(secCenter - viewportCenter);
        if (dist < smallestDistance) {
          smallestDistance = dist;
          closestSection = sec;
        }
      });

      setActiveSection(closestSection);

      // 4) Continuous scroll-linked reveal & switch choreography per streamer
      streamerSections.forEach((sec) => {
        const card = sec.querySelector(".streamer-card");
        const visual = sec.querySelector(".streamer-visual");
        const rect = sec.getBoundingClientRect();

        // Normalized offset: 0 when card is dead-center, -1 below viewport, +1 above viewport
        const secCenter = rect.top + rect.height * 0.5;
        const normalized = clamp((viewportCenter - secCenter) / (vh * 0.85), -1.15, 1.15);
        const absDist = Math.abs(normalized);

        // Once card approaches center, trigger staggered text reveal
        if (rect.top < vh * 0.78 && rect.bottom > vh * 0.12) {
          sec.classList.add("is-revealed");
        }

        if (prefersReducedMotion) return;

        // Smooth bell-curve focus: sharp & full scale in center, softly receding when switching away
        const focus = clamp(1 - Math.pow(absDist, 1.45) * 0.65, 0.25, 1);
        const scale = 0.91 + focus * 0.09; // 0.91 -> 1.00
        const translateY = -normalized * 34; // Subtle vertical glide tied to scroll direction

        card.style.opacity = focus.toFixed(3);
        card.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;

        // Gentle parallax separation on the streamer logo column
        const visualParallaxY = normalized * -26;
        visual.style.transform = `translate3d(0, ${visualParallaxY.toFixed(1)}px, 0)`;
      });
    }

    function requestTick() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateOnScroll);
      }
    }

    window.addEventListener("scroll", requestTick, { passive: true });
    window.addEventListener("resize", requestTick, { passive: true });
    updateOnScroll();
  }

  /* ------------------------------------------------------------------------
     5. SUBTLE INTERACTIVE 3D TILT ON HERO SM LOGO (DESKTOP ONLY)
     ------------------------------------------------------------------------ */
  function initHeroTilt() {
    if (prefersReducedMotion || window.matchMedia("(pointer: coarse)").matches) return;

    const emblem = document.getElementById("heroEmblem");
    const hero = document.getElementById("hero");
    if (!emblem || !hero) return;

    hero.addEventListener("mousemove", (e) => {
      const rect = hero.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      const rx = (-ny * 10).toFixed(2);
      const ry = (nx * 12).toFixed(2);
      emblem.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    });

    hero.addEventListener("mouseleave", () => {
      emblem.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
    });
  }

  /* ------------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------------ */
  initCollective();
  renderStreamers();
  buildRosterRail();
  initScrollChoreography();
  initHeroTilt();
})();
