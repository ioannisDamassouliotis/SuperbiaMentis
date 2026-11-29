/**
 * SUPERBIA MENTIS — HEADER "NOW LIVE" CONTROLLER
 * Polls the Cloudflare Worker Twitch status endpoint and smoothly expands
 * the top-bar "SM Channel" button with a pulsing red dot + "NOW LIVE" badge
 * whenever the Superbia Mentis channel is live.
 *
 * Tip: Append ?previewLive=1 to any page URL to preview the live button state!
 */

(function () {
  "use strict";

  const btn = document.getElementById("navTwitchBtn");
  if (!btn || typeof SITE_CONFIG === "undefined") return;

  const liveCfg = SITE_CONFIG.twitchLive || {};
  const pollMs = liveCfg.pollIntervalMs || 60000;

  // Inject the smoothly expandable live indicator container inside #navTwitchBtn
  const pill = document.createElement("span");
  pill.className = "nav-live-pill";
  pill.setAttribute("aria-live", "polite");
  pill.innerHTML = `
    <span class="nav-live-pill__divider" aria-hidden="true"></span>
    <span class="nav-live-pill__dot" aria-hidden="true"></span>
    <span class="nav-live-pill__text">NOW LIVE</span>
  `;
  btn.appendChild(pill);

  function setLiveState(isLive, info) {
    btn.classList.toggle("is-live", Boolean(isLive));
    if (isLive) {
      const details = [info && info.title, info && info.game ? `Playing ${info.game}` : ""]
        .filter(Boolean)
        .join(" — ");
      btn.title = details ? `LIVE NOW: ${details}` : "Superbia Mentis is LIVE NOW on Twitch!";
      btn.setAttribute("aria-label", "SM Channel — Now Live on Twitch");
    } else {
      btn.title = "Visit Superbia Mentis on Twitch";
      btn.setAttribute("aria-label", "SM Channel on Twitch");
    }
  }

  // Allow instant visual testing via ?previewLive=1 in the URL
  const params = new URLSearchParams(window.location.search);
  if (params.get("previewLive") === "1") {
    // Trigger on next frame so the smooth expansion animation plays cleanly
    requestAnimationFrame(() => {
      setLiveState(true, { title: "Superbia Mentis Squad Night!", game: "Counter-Strike 2" });
    });
    return;
  }

  const endpoint = (liveCfg.endpointUrl || "").trim();
  if (!endpoint) return;

  async function checkLiveStatus() {
    if (document.visibilityState === "hidden") return;
    try {
      const url = new URL(endpoint);
      if (liveCfg.channel) url.searchParams.set("channel", liveCfg.channel);
      const res = await fetch(url.toString(), { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setLiveState(Boolean(data && data.live), data);
    } catch (_) {
      // Fail silently — keep standard SM Channel button cleanly intact
    }
  }

  checkLiveStatus();
  window.setInterval(checkLiveStatus, pollMs);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") checkLiveStatus();
  });
})();
