/**
 * SUPERBIA MENTIS — SOCIALS COMMAND CENTER (BENTO GRID)
 * Renders official Superbia Mentis social cards from SITE_CONFIG.socials,
 * enriched live by the Cloudflare Worker (Twitch live status + latest YouTube upload).
 */

(function () {
  "use strict";

  const ICONS = {
    twitch:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.265 3 3 6.236v13.223h4.502V21l2.531 1.541h2.25l1.969-1.541h3.094L21 17.345V3H4.265zm14.906 13.485-2.812 2.812h-4.5l-2.391 2.391v-2.391H5.812V4.828h13.359v11.657zM15.375 8.203h1.828v5.203h-1.828V8.203zm-4.922 0h1.828v5.203h-1.828V8.203z"/></svg>',
    youtube:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>',
    discord:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>',
    tiktok:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg>',
    instagram:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>',
    facebook:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>',
    email:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path stroke-linecap="round" stroke-linejoin="round" d="m3 7 9 6 9-6"/></svg>',
  };

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const navTwitch = document.getElementById("navTwitchBtn");
  if (navTwitch && SITE_CONFIG.collective) {
    navTwitch.href = SITE_CONFIG.collective.twitchUrl;
  }

  const socialsCfg = SITE_CONFIG.socials;
  if (!socialsCfg) return;

  document.getElementById("socialsEyebrow").textContent = socialsCfg.eyebrow;
  document.getElementById("socialsSubtitle").textContent = socialsCfg.subtitle;

  const bento = document.getElementById("socialsBento");

  function renderBento() {
    const frag = document.createDocumentFragment();

    socialsCfg.platforms.forEach((p) => {
      const card = document.createElement("a");
      card.href = p.url;
      card.target = "_blank";
      card.rel = "noopener noreferrer";
      card.id = `bento-${p.id}`;
      card.className = `bento-card bento-card--${p.id}${p.featured ? " bento-card--hero" : ""}`;
      card.style.setProperty("--bento-accent", p.accent);

      const liveSlot =
        p.id === "twitch"
          ? `<div class="bento-status" id="bentoTwitchStatus"><span class="bento-status__dot"></span><span>OFFLINE · FOLLOW FOR NOTIFICATIONS</span></div>`
          : p.id === "youtube"
          ? `<div class="bento-yt-preview" id="bentoYtPreview" hidden></div>`
          : "";

      card.innerHTML = `
        <div class="bento-card__glow" aria-hidden="true"></div>
        <div class="bento-card__top">
          <div class="bento-card__icon">${ICONS[p.id] || ""}</div>
          <span class="bento-card__handle">${escapeHtml(p.handle)}</span>
        </div>
        <div class="bento-card__body">
          <h2 class="bento-card__name">${escapeHtml(p.name)}</h2>
          <p class="bento-card__desc">${escapeHtml(p.description)}</p>
          ${liveSlot}
        </div>
        <div class="bento-card__footer">
          <span class="bento-card__cta">${escapeHtml(p.cta)}</span>
          <span class="bento-card__arrow" aria-hidden="true">↗</span>
        </div>
      `;

      frag.appendChild(card);
    });

    // Business & Collabs Contact Card (full-width bottom bento tile)
    if (socialsCfg.contactEmail) {
      const contactCard = document.createElement("div");
      contactCard.className = "bento-card bento-card--contact";
      contactCard.style.setProperty("--bento-accent", "#67D7FF");
      contactCard.innerHTML = `
        <div class="bento-card__glow" aria-hidden="true"></div>
        <div class="bento-contact__left">
          <div class="bento-card__icon">${ICONS.email}</div>
          <div>
            <span class="bento-contact__eyebrow">BUSINESS · SPONSORSHIPS · COLLABS</span>
            <h2 class="bento-card__name">${escapeHtml(socialsCfg.contactTitle || "Work With Superbia Mentis")}</h2>
            <p class="bento-card__desc">${escapeHtml(socialsCfg.contactDesc || "")}</p>
          </div>
        </div>
        <div class="bento-contact__actions">
          <button type="button" class="btn btn--primary" id="copyEmailBtn">
            <span>Copy ${escapeHtml(socialsCfg.contactEmail)}</span>
          </button>
          <a href="mailto:${encodeURIComponent(socialsCfg.contactEmail)}" class="btn btn--ghost">
            <span>Open Mail App ↗</span>
          </a>
        </div>
      `;
      frag.appendChild(contactCard);
    }

    bento.appendChild(frag);

    // Wire 1-click Copy Email button
    const copyBtn = document.getElementById("copyEmailBtn");
    if (copyBtn && socialsCfg.contactEmail) {
      copyBtn.addEventListener("click", async () => {
        const label = copyBtn.querySelector("span");
        try {
          await navigator.clipboard.writeText(socialsCfg.contactEmail);
          label.textContent = "Email Copied ✓";
          setTimeout(() => {
            label.textContent = `Copy ${socialsCfg.contactEmail}`;
          }, 2200);
        } catch (_) {
          label.textContent = socialsCfg.contactEmail;
        }
      });
    }
  }

  // Enrich the Twitch Bento card with real-time live status from the Cloudflare Worker
  async function hydrateTwitchCard() {
    const statusEl = document.getElementById("bentoTwitchStatus");
    const twitchCard = document.getElementById("bento-twitch");
    const liveCfg = SITE_CONFIG.twitchLive;
    if (!statusEl || !liveCfg || !liveCfg.endpointUrl) return;

    const params = new URLSearchParams(window.location.search);
    if (params.get("previewLive") === "1") {
      twitchCard.classList.add("is-live");
      statusEl.innerHTML = `<span class="bento-status__dot"></span><span>NOW LIVE · Counter-Strike 2 · Squad Night!</span>`;
      return;
    }

    try {
      const url = new URL(liveCfg.endpointUrl);
      if (liveCfg.channel) url.searchParams.set("channel", liveCfg.channel);
      const res = await fetch(url.toString(), { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.live) {
        twitchCard.classList.add("is-live");
        const parts = ["NOW LIVE"];
        if (data.game) parts.push(data.game);
        if (data.viewers) parts.push(`${data.viewers} watching`);
        statusEl.innerHTML = `<span class="bento-status__dot"></span><span>${escapeHtml(parts.join(" · "))}</span>`;
      }
    } catch (_) {}
  }

  // Enrich the YouTube Bento card with the #1 latest uploaded video preview
  async function hydrateYouTubeCard() {
    const previewEl = document.getElementById("bentoYtPreview");
    const ytCfg = SITE_CONFIG.youtube;
    if (!previewEl || !ytCfg || !ytCfg.endpointUrl) return;

    try {
      const url = new URL(ytCfg.endpointUrl);
      if (ytCfg.uploadsPlaylistId) url.searchParams.set("playlistId", ytCfg.uploadsPlaylistId);
      url.searchParams.set("limit", "1");
      const res = await fetch(url.toString());
      if (!res.ok) return;
      const data = await res.json();
      const latest = Array.isArray(data.videos) && data.videos[0] ? data.videos[0] : null;
      if (!latest) return;

      previewEl.innerHTML = `
        <img src="${latest.thumbnail}" alt="" loading="lazy" />
        <div class="bento-yt-preview__meta">
          <span class="bento-yt-preview__tag">LATEST UPLOAD</span>
          <span class="bento-yt-preview__title">${escapeHtml(latest.title)}</span>
        </div>
      `;
      previewEl.hidden = false;
    } catch (_) {}
  }

  // Scroll progress & header scroll state
  const bar = document.getElementById("scrollProgressBar");
  const header = document.getElementById("siteHeader");
  function onScroll() {
    const y = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (bar) bar.style.width = `${Math.min(100, (y / max) * 100).toFixed(2)}%`;
    if (header) header.classList.toggle("is-scrolled", y > 36);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  renderBento();
  hydrateTwitchCard();
  hydrateYouTubeCard();
})();
