/**
 * SUPERBIA MENTIS — EDITORIAL LISTING CONTROLLER
 * Powers gaming-reviews.html, tech-reviews.html, and articles.html.
 * Fetches live posts via SanityData (with local fallback) and links
 * each card to its own dedicated post.html page.
 */

(function () {
  "use strict";

  const sectionKey = document.body.dataset.editorial;
  const meta = SITE_CONFIG.editorial && SITE_CONFIG.editorial[sectionKey];
  if (!meta) return;

  const navTwitch = document.getElementById("navTwitchBtn");
  if (navTwitch) navTwitch.href = SITE_CONFIG.collective.twitchUrl;

  document.getElementById("edEyebrow").textContent = meta.eyebrow;
  document.getElementById("edTitle").textContent = meta.title;
  document.getElementById("edSubtitle").textContent = meta.subtitle;

  const filterBar = document.getElementById("edFilters");
  const grid = document.getElementById("edGrid");

  let activeCategory = "All";
  let allPosts = [];
  let categories = [...meta.categories];

  function renderFilters() {
    filterBar.innerHTML = "";
    categories.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `filter-pill${cat === activeCategory ? " is-active" : ""}`;
      btn.textContent = cat;
      btn.addEventListener("click", () => {
        activeCategory = cat;
        renderFilters();
        renderCards();
      });
      filterBar.appendChild(btn);
    });
  }

  function renderCards() {
    grid.innerHTML = "";
    const filtered =
      activeCategory === "All"
        ? allPosts
        : allPosts.filter((item) => item.category === activeCategory);

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="empty-state">No posts in <strong>${activeCategory}</strong> yet—check back soon!</div>`;
      return;
    }

    const frag = document.createDocumentFragment();

    filtered.forEach((item) => {
      const postUrl = `post.html?section=${encodeURIComponent(sectionKey)}&id=${encodeURIComponent(item.slug || item.id)}`;
      const card = document.createElement("a");
      card.href = postUrl;
      card.className = "post-card";
      card.setAttribute("aria-label", `Read ${item.title}`);

      const scoreMarkup = item.score
        ? `<div class="post-card__score"><span>${item.score}</span><small>/10</small></div>`
        : "";

      card.innerHTML = `
        <div class="post-card__media">
          <img src="${item.image}" alt="${item.title}" loading="lazy" />
          <div class="post-card__media-fade" aria-hidden="true"></div>
          <span class="post-card__cat">${item.category}</span>
          ${scoreMarkup}
        </div>
        <div class="post-card__body">
          <div class="post-card__meta">${item.author} · ${item.date} · ${item.readTime}</div>
          <h2 class="post-card__title">${item.title}</h2>
          <p class="post-card__excerpt">${item.excerpt}</p>
          <span class="post-card__read">Read full piece →</span>
        </div>
      `;

      frag.appendChild(card);
    });

    grid.appendChild(frag);
  }

  async function init() {
    // Scroll progress & header state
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

    // Load live Sanity posts (falls back gracefully to config.js)
    const { posts } = await SanityData.fetchSectionPosts(sectionKey);
    allPosts = posts;

    // Ensure any custom category added in Sanity automatically appears in the filter bar
    const catSet = new Set(["All", ...meta.categories]);
    allPosts.forEach((p) => {
      if (p.category) catSet.add(p.category);
    });
    categories = Array.from(catSet);

    renderFilters();
    renderCards();
  }

  init();
})();
