/**
 * SUPERBIA MENTIS — TWITCH LIVE STATUS CLOUDFLARE WORKER
 * =======================================================
 * Paste this file into a free Cloudflare Worker (dash.cloudflare.com ->
 * Workers & Pages -> Create -> Start with Hello World -> Edit code).
 *
 * Add these 2 encrypted Environment Variables (Secrets) in Worker Settings -> Variables & Secrets:
 *   TWITCH_CLIENT_ID      = your Twitch app Client ID (from dev.twitch.tv/console)
 *   TWITCH_CLIENT_SECRET  = your Twitch app Client Secret
 *
 * Optional variable:
 *   TWITCH_CHANNEL        = superbiamentis (default)
 */

let cachedToken = null;
let tokenExpiresAt = 0;

async function getTwitchAppToken(env) {
  const now = Date.now();
  if (cachedToken && now < tokenExpiresAt - 60_000) {
    return cachedToken;
  }

  const res = await fetch("https://id.twitch.tv/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: env.TWITCH_CLIENT_ID,
      client_secret: env.TWITCH_CLIENT_SECRET,
      grant_type: "client_credentials",
    }),
  });

  if (!res.ok) {
    throw new Error(`Twitch OAuth failed (${res.status})`);
  }

  const data = await res.json();
  cachedToken = data.access_token;
  tokenExpiresAt = now + (data.expires_in || 3600) * 1000;
  return cachedToken;
}

export default {
  async fetch(request, env, ctx) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json; charset=utf-8",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    const url = new URL(request.url);
    const channel = (url.searchParams.get("channel") || env.TWITCH_CHANNEL || "superbiamentis")
      .trim()
      .toLowerCase();

    if (!env.TWITCH_CLIENT_ID || !env.TWITCH_CLIENT_SECRET) {
      return new Response(
        JSON.stringify({ live: false, channel, error: "Missing Twitch secrets" }),
        { status: 500, headers: corsHeaders }
      );
    }

    // Check Cloudflare edge cache first (45s TTL) so bursts never hit Twitch rate limits
    const cache = caches.default;
    const cacheKey = new Request(`https://sm-twitch-live-cache.local/${channel}`);
    const cached = await cache.match(cacheKey);
    if (cached) {
      return new Response(cached.body, {
        status: cached.status,
        headers: { ...corsHeaders, "X-Cache": "HIT" },
      });
    }

    try {
      const token = await getTwitchAppToken(env);
      const streamRes = await fetch(
        `https://api.twitch.tv/helix/streams?user_login=${encodeURIComponent(channel)}`,
        {
          headers: {
            "Client-Id": env.TWITCH_CLIENT_ID,
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!streamRes.ok) {
        throw new Error(`Twitch Helix failed (${streamRes.status})`);
      }

      const streamJson = await streamRes.json();
      const stream = Array.isArray(streamJson.data) && streamJson.data[0] ? streamJson.data[0] : null;

      const payload = stream
        ? {
            live: true,
            channel,
            title: stream.title || "",
            game: stream.game_name || "",
            viewers: stream.viewer_count || 0,
            startedAt: stream.started_at || null,
          }
        : {
            live: false,
            channel,
          };

      const response = new Response(JSON.stringify(payload), {
        status: 200,
        headers: {
          ...corsHeaders,
          "Cache-Control": "public, max-age=45",
          "X-Cache": "MISS",
        },
      });

      ctx.waitUntil(cache.put(cacheKey, response.clone()));
      return response;
    } catch (err) {
      return new Response(
        JSON.stringify({ live: false, channel, error: err.message }),
        { status: 200, headers: corsHeaders }
      );
    }
  },
};
