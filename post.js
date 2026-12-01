/**
 * SUPERBIA MENTIS — DEDICATED POST / REVIEW PAGE CONTROLLER
 * Renders a full standalone article or review page at:
 *   post.html?section=gaming-reviews&id=<slug-or-id>
 */

(function () {
  "use strict";

  const SECTION_LABELS = {
    "gaming-reviews": { label: "Gaming Reviews", href: "gaming-reviews.html" },
    "tech-reviews": { label: "Tech Reviews", href: "tech-reviews.html" },
  };

  const navTwitch = document.getElementById("navTwitchBtn");
  if (navTwitch) navTwitch.href = SITE_CONFIG.collective.twitchUrl;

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

  // Share button
  const shareBtn = document.getElementById("sharePostBtn");
  if (shareBtn) {
    shareBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        shareBtn.querySelector("span").textContent = "Link Copied ✓";
        setTimeout(() => {
          shareBtn.querySelector("span").textContent = "Copy Link";
        }, 2000);
      } catch (_) {
        shareBtn.querySelector("span").textContent = "Copy URL from bar";
      }
    });
  }

  async function init() {
    const params = new URLSearchParams(window.location.search);
    const requestedSection = params.get("section") || "gaming-reviews";
    const postId = params.get("id") || params.get("slug");

    if (!postId) {
      renderNotFound();
      return;
    }

    const { post, related } = await SanityData.fetchSinglePost(requestedSection, postId);
    if (!post) {
      renderNotFound();
      return;
    }

    const secInfo = SECTION_LABELS[post.section] || SECTION_LABELS["gaming-reviews"];
    document.title = `${post.title} — Superbia Mentis`;

    // Highlight matching section in trapezoid nav
    const activeNav = document.querySelector(`[data-nav-section="${post.section}"]`);
    if (activeNav) activeNav.classList.add("is-current");

    const backLink = document.getElementById("postBackLink");
    backLink.href = secInfo.href;
    backLink.textContent = `← Back to ${secInfo.label}`;

    document.getElementById("postSectionPill").textContent = secInfo.label;
    document.getElementById("postCategoryPill").textContent = post.category;
    document.getElementById("postTitle").textContent = post.title;
    document.getElementById("postExcerpt").textContent = post.excerpt;
    document.getElementById("postMeta").textContent = `By ${post.author} · ${post.date} · ${post.readTime}`;

    const coverImg = document.getElementById("postCoverImg");
    coverImg.src = post.image;
    coverImg.alt = post.title;

    // Optional embedded YouTube video (lite click-to-play facade)
    const ytId = SanityData.extractYouTubeId(post.youtubeUrl);
    if (ytId) {
      const videoWrap = document.getElementById("postVideoWrap");
      const player = document.getElementById("postVideoPlayer");
      const extLink = document.getElementById("postVideoExtLink");
      if (extLink) extLink.href = `https://www.youtube.com/watch?v=${ytId}`;

      const thumbHd = `https://i.ytimg.com/vi/${ytId}/maxresdefault.jpg`;
      const thumbFallback = `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;

      player.innerHTML = `
        <button type="button" class="yt-facade" aria-label="Play video version on YouTube">
          <img src="${thumbHd}" onerror="this.onerror=null;this.src='${thumbFallback}'" alt="${post.title} video thumbnail" loading="lazy" />
          <span class="yt-facade__shade" aria-hidden="true"></span>
          <span class="yt-facade__play" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>
          </span>
          <span class="yt-facade__pill">PLAY VIDEO</span>
        </button>
      `;

      const playBtn = player.querySelector(".yt-facade");
      if (playBtn) {
        playBtn.addEventListener("click", () => {
          player.innerHTML = `<iframe class="yt-iframe" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(ytId)}?autoplay=1&rel=0" title="${post.title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
        });
      }

      videoWrap.hidden = false;
    }

    const hasScore =
      post.score !== null &&
      post.score !== undefined &&
      String(post.score).trim() !== "" &&
      !Number.isNaN(Number(post.score));

    const scoreBox = document.getElementById("postScoreBox");
    if (hasScore) {
      document.getElementById("postScoreValue").textContent = post.score;
      scoreBox.hidden = false;
    } else {
      scoreBox.hidden = true;
    }

    document.getElementById("postBody").innerHTML = SanityData.portableTextToHtml(post.body);

    const verdictBox = document.getElementById("verdictBox");
    const verdictScoreWrap = document.getElementById("verdictScoreWrap");
    if (post.verdict && post.verdict.trim()) {
      document.getElementById("verdictText").textContent = post.verdict;
      if (hasScore && verdictScoreWrap) {
        document.getElementById("verdictScore").textContent = post.score;
        verdictScoreWrap.hidden = false;
      } else if (verdictScoreWrap) {
        verdictScoreWrap.hidden = true;
      }
      verdictBox.hidden = false;
    } else {
      verdictBox.hidden = true;
    }

    // Render related posts
    if (related && related.length > 0) {
      const relatedSec = document.getElementById("relatedSection");
      const relatedGrid = document.getElementById("relatedGrid");
      document.getElementById("relatedTitle").textContent = `More in ${secInfo.label}`;
      const allLink = document.getElementById("relatedAllLink");
      allLink.href = secInfo.href;
      allLink.textContent = `All ${secInfo.label} →`;

      const frag = document.createDocumentFragment();
      related.forEach((item) => {
        const card = document.createElement("a");
        card.href = `post.html?section=${encodeURIComponent(item.section || post.section)}&id=${encodeURIComponent(item.slug || item.id)}`;
        card.className = "post-card";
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
            <h3 class="post-card__title">${item.title}</h3>
            <span class="post-card__read">Read full piece →</span>
          </div>
        `;
        frag.appendChild(card);
      });
      relatedGrid.appendChild(frag);
      relatedSec.hidden = false;
    }
  }

  function renderNotFound() {
    document.getElementById("postTitle").textContent = "Post not found";
    document.getElementById("postExcerpt").textContent =
      "This review or article may have been moved or hasn't been published yet.";
    document.getElementById("postCoverWrap").style.display = "none";
    document.getElementById("postBody").innerHTML =
      '<p><a href="index.html#explore" class="btn btn--primary">Return to Superbia Mentis</a></p>';
  }

  init();
})();
