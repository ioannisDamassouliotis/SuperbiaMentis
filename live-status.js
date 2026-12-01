/**
 * SUPERBIA MENTIS — DUAL SPLIT HEADER LIVE CONTROLLER (TWITCH / YOUTUBE)
 * Upgrades the header #navTwitchBtn into a split pill divided by a sleek "/" slash:
 *   [Twitch Logo + NOW LIVE]  /  [YouTube Logo + NOW LIVE]
 * Independently polls Twitch and YouTube live endpoints via the Cloudflare Worker.
 *
 * Preview tips (add to any page URL):
 *   ?previewLive=twitch  (or =1)  -> preview Twitch live
 *   ?previewLive=youtube          -> preview YouTube live
 *   ?previewLive=both             -> preview both live simultaneously
 */

(function () {
  "use strict";

  const origBtn = document.getElementById("navTwitchBtn");
  if (!origBtn || typeof SITE_CONFIG === "undefined") return;

  const collective = SITE_CONFIG.collective || {};
  const twitchCfg = SITE_CONFIG.twitchLive || {};
  const ytCfg = SITE_CONFIG.youtube || {};
  const pollMs = twitchCfg.pollIntervalMs || 60000;

  const TWITCH_SVG =
    '<svg class="icon-twitch" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.265 3 3 6.236v13.223h4.502V21l2.531 1.541h2.25l1.969-1.541h3.094L21 17.345V3H4.265zm14.906 13.485-2.812 2.812h-4.5l-2.391 2.391v-2.391H5.812V4.828h13.359v11.657zM15.375 8.203h1.828v5.203h-1.828V8.203zm-4.922 0h1.828v5.203h-1.828V8.203z"/></svg>';

  const YOUTUBE_SVG =
    '<svg class="icon-yt-nav" viewBox="0 0 24 24" aria-hidden="true"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>';

  // Build unified split pill container
  const split = document.createElement("div");
  split.className = "channel-split";
  split.id = "navChannelSplit";

  const twitchLink = document.createElement("a");
  twitchLink.id = "navTwitchBtn";
  twitchLink.className = "channel-split__half channel-split__half--twitch";
  twitchLink.href = collective.twitchUrl || "https://www.twitch.tv/superbiamentis";
  twitchLink.target = "_blank";
  twitchLink.rel = "noopener noreferrer";
  twitchLink.title = "Visit Superbia Mentis on Twitch";
  twitchLink.setAttribute("aria-label", "Superbia Mentis on Twitch");
  twitchLink.innerHTML = `
    ${TWITCH_SVG}
    <span class="channel-split__label">TWITCH</span>
    <span class="channel-split__live" aria-live="polite">
      <span class="nav-live-pill__dot" aria-hidden="true"></span>
      <span class="nav-live-pill__text">NOW LIVE</span>
    </span>
  `;

  const slash = document.createElement("span");
  slash.className = "channel-split__slash";
  slash.setAttribute("aria-hidden", "true");

  const ytLink = document.createElement("a");
  ytLink.id = "navYoutubeBtn";
  ytLink.className = "channel-split__half channel-split__half--youtube";
  ytLink.href = ytCfg.channelUrl || "https://www.youtube.com/channel/UCxu-jZnqRgnsKU0Nb38H3mQ";
  ytLink.target = "_blank";
  ytLink.rel = "noopener noreferrer";
  ytLink.title = "Visit Superbia Mentis on YouTube";
  ytLink.setAttribute("aria-label", "Superbia Mentis on YouTube");
  ytLink.innerHTML = `
    ${YOUTUBE_SVG}
    <span class="channel-split__label">YOUTUBE</span>
    <span class="channel-split__live" aria-live="polite">
      <span class="nav-live-pill__dot" aria-hidden="true"></span>
      <span class="nav-live-pill__text">NOW LIVE</span>
    </span>
  `;

  split.appendChild(twitchLink);
  split.appendChild(slash);
  split.appendChild(ytLink);

  // Replace the single button seamlessly in the header
  origBtn.parentNode.replaceChild(split, origBtn);

  function updateContainerLiveClass() {
    const anyLive =
      twitchLink.classList.contains("is-live") || ytLink.classList.contains("is-live");
    const bothLive =
      twitchLink.classList.contains("is-live") && ytLink.classList.contains("is-live");
    split.classList.toggle("has-live", anyLive);
    split.classList.toggle("both-live", bothLive);
  }

  function setTwitchLive(isLive, info) {
    twitchLink.classList.toggle("is-live", Boolean(isLive));
    if (isLive) {
      const details = [info && info.title, info && info.game ? `Playing ${info.game}` : ""]
        .filter(Boolean)
        .join(" — ");
      twitchLink.title = details ? `TWITCH LIVE: ${details}` : "Superbia Mentis is LIVE on Twitch!";
      twitchLink.setAttribute("aria-label", "Superbia Mentis — Now Live on Twitch");
    } else {
      twitchLink.title = "Visit Superbia Mentis on Twitch";
      twitchLink.setAttribute("aria-label", "Superbia Mentis on Twitch");
    }
    updateContainerLiveClass();
  }

  function setYouTubeLive(isLive, info) {
    ytLink.classList.toggle("is-live", Boolean(isLive));
    if (isLive) {
      if (info && info.url) ytLink.href = info.url;
      ytLink.title = info && info.title ? `YOUTUBE LIVE: ${info.title}` : "Superbia Mentis is LIVE on YouTube!";
      ytLink.setAttribute("aria-label", "Superbia Mentis — Now Live on YouTube");
    } else {
      ytLink.href = ytCfg.channelUrl || "https://www.youtube.com/channel/UCxu-jZnqRgnsKU0Nb38H3mQ";
      ytLink.title = "Visit Superbia Mentis on YouTube";
      ytLink.setAttribute("aria-label", "Superbia Mentis on YouTube");
    }
    updateContainerLiveClass();
  }

  // Preview modes: ?previewLive=1 | twitch | youtube | both
  const params = new URLSearchParams(window.location.search);
  const preview = (params.get("previewLive") || "").toLowerCase();
  if (preview) {
    requestAnimationFrame(() => {
      if (preview === "1" || preview === "twitch" || preview === "both") {
        setTwitchLive(true, { title: "Superbia Mentis Squad Night!", game: "Counter-Strike 2" });
      }
      if (preview === "youtube" || preview === "both") {
        setYouTubeLive(true, { title: "Live Squad Stream on YouTube!" });
      }
    });
    return;
  }

  async function checkTwitch() {
    const endpoint = (twitchCfg.endpointUrl || "").trim();
    if (!endpoint || document.visibilityState === "hidden") return;
    try {
      const url = new URL(endpoint);
      if (twitchCfg.channel) url.searchParams.set("channel", twitchCfg.channel);
      const res = await fetch(url.toString(), { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setTwitchLive(Boolean(data && data.live), data);
    } catch (_) {}
  }

  async function checkYouTube() {
    const endpoint = (ytCfg.liveEndpointUrl || "").trim();
    if (!endpoint || document.visibilityState === "hidden") return;
    try {
      const url = new URL(endpoint);
      if (ytCfg.channelId) url.searchParams.set("channelId", ytCfg.channelId);
      const res = await fetch(url.toString(), { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setYouTubeLive(Boolean(data && data.live), data);
    } catch (_) {}
  }

  function pollAll() {
    checkTwitch();
    checkYouTube();
  }

  pollAll();
  window.setInterval(pollAll, pollMs);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") pollAll();
  });
})();
