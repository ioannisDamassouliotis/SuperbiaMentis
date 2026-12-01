/**
 * SUPERBIA MENTIS — TWITCH LIVE & YOUTUBE UPLOADS CLOUDFLARE WORKER
 * ==================================================================
 * Paste this file into your Cloudflare Worker (sm-twitch-live) -> Edit code -> Deploy.
 *
 * Routes:
 *   GET /             -> Twitch live status for superbiamentis (45s cache)
 *   GET /youtube      -> Latest regular uploaded YouTube videos via UULF feed,
 *                        automatically excluding livestreams and Shorts (10m cache)
 *   GET /youtube-live -> Checks if the YouTube channel is currently live (60s cache, no API key)
 *
 * Required Secrets (already configured in Cloudflare Worker Settings):
 *   TWITCH_CLIENT_ID
 *   TWITCH_CLIENT_SECRET
 *
 * Optional Variables:
 *   TWITCH_CHANNEL           = superbiamentis (default)
 *   YOUTUBE_CHANNEL_ID       = UCxu-jZnqRgnsKU0Nb38H3mQ (default)
 */

const DEFAULT_TWITCH_CHANNEL = "superbiamentis";
const DEFAULT_YOUTUBE_CHANNEL_ID = "UCxu-jZnqRgnsKU0Nb38H3mQ";

let cachedToken = null;
let tokenExpiresAt = 0;

function decodeXmlEntities(str) {
  return String(str || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

function parseYouTubeAtom(xml, limit) {
  const entries = [];
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  let match;

  while ((match = entryRegex.exec(xml)) !== null && entries.length < limit) {
    const block = match[1];
    const idMatch = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
    const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/);
    const pubMatch = block.match(/<published>([^<]+)<\/published>/);

    if (!idMatch) continue;
    const id = idMatch[1].trim();
    const title = decodeXmlEntities(titleMatch ? titleMatch[1].trim() : "Superbia Mentis Video");
    const publishedAt = pubMatch ? pubMatch[1].trim() : null;

    entries.push({
      id,
      title,
      publishedAt,
      url: `https://www.youtube.com/watch?v=${id}`,
      thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      thumbnailHd: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
    });
  }

  return entries;
}

async function handleYouTube(request, env, ctx, corsHeaders) {
  const url = new URL(request.url);
  const channelId = (url.searchParams.get("channelId") || env.YOUTUBE_CHANNEL_ID || DEFAULT_YOUTUBE_CHANNEL_ID).trim();
  const customPlaylistId = (url.searchParams.get("playlistId") || "").trim();
  const limit = Math.min(Math.max(parseInt(url.searchParams.get("limit") || "4", 10) || 4, 1), 10);

  // Convert UC... -> UULF... (Uploads Long Format: excludes livestreams & Shorts automatically!)
  const uploadsPlaylistId =
    customPlaylistId ||
    (channelId.startsWith("UC") ? `UULF${channelId.slice(2)}` : channelId);

  const cache = caches.default;
  const cacheKey = new Request(`https://sm-youtube-cache.local/${uploadsPlaylistId}/${limit}`);
  const cached = await cache.match(cacheKey);
  if (cached) {
    return new Response(cached.body, {
      status: cached.status,
      headers: { ...corsHeaders, "X-Cache": "HIT" },
    });
  }

  try {
    let feedUrl = `https://www.youtube.com/feeds/videos.xml?playlist_id=${encodeURIComponent(uploadsPlaylistId)}`;
    let feedRes = await fetch(feedUrl, {
      headers: { "User-Agent": "SuperbiaMentis-Site/1.0" },
    });
    let feedMode = customPlaylistId ? "playlist" : "uploads-only";

    // Graceful fallback if channel has no UULF playlist yet
    if (!feedRes.ok && !customPlaylistId && channelId.startsWith("UC")) {
      feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;
      feedRes = await fetch(feedUrl, {
        headers: { "User-Agent": "SuperbiaMentis-Site/1.0" },
      });
      feedMode = "channel-fallback";
    }

    if (!feedRes.ok) {
      throw new Error(`YouTube feed returned ${feedRes.status}`);
    }

    const xml = await feedRes.text();
    const videos = parseYouTubeAtom(xml, limit);

    const payload = {
      channelId,
      channelUrl: `https://www.youtube.com/channel/${channelId}`,
      playlistId: uploadsPlaylistId,
      mode: feedMode,
      videos,
    };

    const response = new Response(JSON.stringify(payload), {
      status: 200,
      headers: {
        ...corsHeaders,
        "Cache-Control": "public, max-age=600",
        "X-Cache": "MISS",
      },
    });

    ctx.waitUntil(cache.put(cacheKey, response.clone()));
    return response;
  } catch (err) {
    return new Response(
      JSON.stringify({
        channelId,
        channelUrl: `https://www.youtube.com/channel/${channelId}`,
        videos: [],
        error: err.message,
      }),
      { status: 200, headers: corsHeaders }
    );
  }
}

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

async function handleTwitchLive(request, env, ctx, corsHeaders) {
  const url = new URL(request.url);
  const channel = (url.searchParams.get("channel") || env.TWITCH_CHANNEL || DEFAULT_TWITCH_CHANNEL)
    .trim()
    .toLowerCase();

  if (!env.TWITCH_CLIENT_ID || !env.TWITCH_CLIENT_SECRET) {
    return new Response(
      JSON.stringify({ live: false, channel, error: "Missing Twitch secrets" }),
      { status: 500, headers: corsHeaders }
    );
  }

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
}

async function handleYouTubeLive(request, env, ctx, corsHeaders) {
  const url = new URL(request.url);
  const channelId = (url.searchParams.get("channelId") || env.YOUTUBE_CHANNEL_ID || DEFAULT_YOUTUBE_CHANNEL_ID).trim();

  const cache = caches.default;
  const cacheKey = new Request(`https://sm-youtube-live-cache.local/${channelId}`);
  const cached = await cache.match(cacheKey);
  if (cached) {
    return new Response(cached.body, {
      status: cached.status,
      headers: { ...corsHeaders, "X-Cache": "HIT" },
    });
  }

  const fallbackUrl = `https://www.youtube.com/channel/${channelId}/live`;

  try {
    const ytRes = await fetch(fallbackUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
        // Bypass EU consent wall on European Cloudflare edge nodes
        Cookie: "SOCS=CAESHAgBEhJnd3NfMjAyMzA4MTAtMF9SQzIaAmVuIAEaBgiAo_CmBg; CONSENT=YES+1",
      },
      redirect: "follow",
    });

    if (!ytRes.ok) {
      throw new Error(`YouTube live page returned ${ytRes.status}`);
    }

    const html = await ytRes.text();

    // "isLiveNow":true appears strictly when a broadcast is actively live (not merely scheduled)
    const isLive =
      html.includes('"isLiveNow":true') ||
      html.includes('\\"isLiveNow\\":true');

    let videoId = null;
    let title = "";

    if (isLive) {
      const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="https:\/\/www\.youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})"/);
      const videoIdMatch = canonicalMatch || html.match(/"videoId":"([a-zA-Z0-9_-]{11})"/);
      if (videoIdMatch) videoId = videoIdMatch[1];

      const titleMatch = html.match(/<meta\s+name="title"\s+content="([^"]+)"/);
      if (titleMatch) title = decodeXmlEntities(titleMatch[1]);
    }

    const payload = isLive
      ? {
          live: true,
          channelId,
          videoId,
          title,
          url: videoId ? `https://www.youtube.com/watch?v=${videoId}` : fallbackUrl,
        }
      : {
          live: false,
          channelId,
          url: `https://www.youtube.com/channel/${channelId}`,
        };

    const response = new Response(JSON.stringify(payload), {
      status: 200,
      headers: {
        ...corsHeaders,
        "Cache-Control": "public, max-age=60",
        "X-Cache": "MISS",
      },
    });

    ctx.waitUntil(cache.put(cacheKey, response.clone()));
    return response;
  } catch (err) {
    return new Response(
      JSON.stringify({
        live: false,
        channelId,
        url: `https://www.youtube.com/channel/${channelId}`,
        error: err.message,
      }),
      { status: 200, headers: corsHeaders }
    );
  }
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
    if (url.pathname === "/youtube" || url.pathname === "/youtube/") {
      return handleYouTube(request, env, ctx, corsHeaders);
    }
    if (url.pathname === "/youtube-live" || url.pathname === "/youtube-live/") {
      return handleYouTubeLive(request, env, ctx, corsHeaders);
    }

    return handleTwitchLive(request, env, ctx, corsHeaders);
  },
};
