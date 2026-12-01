/**
 * SUPERBIA MENTIS — SANITY CMS DATA LAYER
 * Fetches live published posts from Sanity's public GROQ API when
 * SITE_CONFIG.sanity.projectId is configured, with automatic fallback
 * to local starter posts in config.js.
 */

const SanityData = (function () {
  "use strict";

  function getConfig() {
    return (SITE_CONFIG && SITE_CONFIG.sanity) || {};
  }

  function isConfigured() {
    const cfg = getConfig();
    return Boolean(cfg.projectId && cfg.projectId.trim().length > 0);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Converts Sanity Portable Text blocks into clean, safe HTML
   * supporting paragraphs, h2/h3 headings, blockquotes, lists,
   * bold/italic/code/links, and inline screenshots.
   */
  function portableTextToHtml(blocks) {
    if (!Array.isArray(blocks) || blocks.length === 0) return "";

    // Plain array of paragraph strings (local starter format)
    if (typeof blocks[0] === "string") {
      return blocks.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
    }

    let html = "";
    let currentList = null;

    function closeList() {
      if (currentList) {
        html += currentList === "number" ? "</ol>" : "</ul>";
        currentList = null;
      }
    }

    blocks.forEach((block) => {
      if (!block || typeof block !== "object") return;

      // Inline image inside article body
      if (block._type === "image" && block.imageUrl) {
        closeList();
        const cap = block.caption ? `<figcaption>${escapeHtml(block.caption)}</figcaption>` : "";
        html += `<figure class="article-figure"><img src="${escapeHtml(block.imageUrl)}" alt="${escapeHtml(block.alt || "")}" loading="lazy" />${cap}</figure>`;
        return;
      }

      if (block._type !== "block" || !Array.isArray(block.children)) return;

      const markDefs = {};
      (block.markDefs || []).forEach((def) => {
        markDefs[def._key] = def;
      });

      const inner = block.children
        .map((span) => {
          let text = escapeHtml(span.text || "");
          (span.marks || []).forEach((mark) => {
            if (mark === "strong") text = `<strong>${text}</strong>`;
            else if (mark === "em") text = `<em>${text}</em>`;
            else if (mark === "code") text = `<code>${text}</code>`;
            else if (markDefs[mark] && markDefs[mark]._type === "link" && markDefs[mark].href) {
              const safeHref = escapeHtml(markDefs[mark].href);
              text = `<a href="${safeHref}" target="_blank" rel="noopener noreferrer">${text}</a>`;
            }
          });
          return text;
        })
        .join("");

      if (block.listItem) {
        const listType = block.listItem === "number" ? "number" : "bullet";
        if (currentList !== listType) {
          closeList();
          html += listType === "number" ? "<ol>" : "<ul>";
          currentList = listType;
        }
        html += `<li>${inner}</li>`;
        return;
      }

      closeList();
      const style = block.style || "normal";
      if (style === "h2") html += `<h2>${inner}</h2>`;
      else if (style === "h3") html += `<h3>${inner}</h3>`;
      else if (style === "blockquote") html += `<blockquote>${inner}</blockquote>`;
      else html += `<p>${inner}</p>`;
    });

    closeList();
    return html;
  }

  function formatDate(dateStr) {
    if (!dateStr) return "";
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function estimateReadTime(body) {
    if (!Array.isArray(body)) return "4 min read";
    let words = 0;
    body.forEach((b) => {
      if (typeof b === "string") words += b.split(/\s+/).length;
      else if (b && Array.isArray(b.children)) {
        b.children.forEach((c) => {
          words += (c.text || "").split(/\s+/).length;
        });
      }
    });
    const mins = Math.max(2, Math.round(words / 200));
    return `${mins} min read`;
  }

  function normalizeSanityPost(doc, fallbackSection) {
    const defaultImg =
      (doc.section || fallbackSection) === "tech-reviews"
        ? "assets/card-tech.jpg"
        : "assets/card-gaming.jpg";

    const hasValidScore =
      doc.score !== null &&
      doc.score !== undefined &&
      String(doc.score).trim() !== "" &&
      !Number.isNaN(Number(doc.score));

    return {
      id: doc.slug || doc._id,
      slug: doc.slug || doc._id,
      section: doc.section || fallbackSection,
      category: doc.category || "General",
      score: hasValidScore ? String(doc.score) : null,
      title: doc.title || "Untitled Post",
      excerpt: doc.excerpt || "",
      body: doc.body || [],
      verdict: doc.verdict || "",
      author: doc.author || "Superbia Mentis Team",
      date: formatDate(doc.publishedAt || doc._createdAt),
      readTime: doc.readTime || estimateReadTime(doc.body),
      image: doc.coverImageUrl || defaultImg,
      youtubeUrl: doc.youtubeUrl || "",
      source: "sanity",
    };
  }

  function extractYouTubeId(url) {
    if (!url || typeof url !== "string") return null;
    const trimmed = url.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
    try {
      const parsed = new URL(trimmed);
      if (parsed.hostname.includes("youtu.be")) {
        const id = parsed.pathname.replace(/^\//, "").split("/")[0];
        return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
      }
      if (parsed.searchParams.get("v")) {
        const id = parsed.searchParams.get("v");
        return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
      }
      const match = parsed.pathname.match(/\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{11})/);
      return match ? match[1] : null;
    } catch (_) {
      return null;
    }
  }

  async function runGroq(query, params) {
    const cfg = getConfig();
    const host = cfg.useCdn !== false ? "apicdn.sanity.io" : "api.sanity.io";
    const apiVer = cfg.apiVersion || "2024-05-01";
    const dataset = cfg.dataset || "production";

    const url = new URL(`https://${cfg.projectId.trim()}.${host}/v${apiVer}/data/query/${dataset}`);
    url.searchParams.set("query", query);
    if (params) {
      Object.keys(params).forEach((k) => {
        url.searchParams.set(`$${k}`, JSON.stringify(params[k]));
      });
    }

    const res = await fetch(url.toString());
    if (!res.ok) throw new Error(`Sanity API ${res.status}`);
    const json = await res.json();
    return json.result;
  }

  const POST_PROJECTION = `{
    _id,
    _createdAt,
    section,
    title,
    "slug": slug.current,
    category,
    score,
    verdict,
    author,
    publishedAt,
    readTime,
    excerpt,
    youtubeUrl,
    "coverImageUrl": coverImage.asset->url,
    body[]{
      ...,
      _type == "image" => {
        ...,
        "imageUrl": asset->url
      }
    }
  }`;

  async function fetchSectionPosts(sectionKey) {
    const localSection = (SITE_CONFIG.editorial && SITE_CONFIG.editorial[sectionKey]) || {
      categories: ["All"],
      items: [],
    };
    const localItems = localSection.items.map((item) => ({
      ...item,
      slug: item.slug || item.id,
      section: sectionKey,
      source: "local",
    }));

    if (!isConfigured()) {
      return { posts: localItems, source: "local" };
    }

    try {
      const query = `*[_type == "post" && section == $section] | order(coalesce(publishedAt, _createdAt) desc) ${POST_PROJECTION}`;
      const results = await runGroq(query, { section: sectionKey });
      if (Array.isArray(results) && results.length > 0) {
        return {
          posts: results.map((doc) => normalizeSanityPost(doc, sectionKey)),
          source: "sanity",
        };
      }
      // If Sanity is connected but no posts are published in this section yet, show starter posts
      return { posts: localItems, source: "local-fallback" };
    } catch (err) {
      console.warn("Sanity fetch unavailable, using local starter posts:", err.message);
      return { posts: localItems, source: "local-fallback" };
    }
  }

  async function fetchSinglePost(sectionKey, postId) {
    const { posts } = await fetchSectionPosts(sectionKey);
    const match = posts.find((p) => p.slug === postId || p.id === postId);
    if (match) {
      const related = posts.filter((p) => p.id !== match.id).slice(0, 3);
      return { post: match, related };
    }

    // Fallback: search across all review sections if section param was omitted
    const allSections = ["gaming-reviews", "tech-reviews"];
    for (const sec of allSections) {
      if (sec === sectionKey) continue;
      const res = await fetchSectionPosts(sec);
      const found = res.posts.find((p) => p.slug === postId || p.id === postId);
      if (found) {
        return { post: found, related: res.posts.filter((p) => p.id !== found.id).slice(0, 3) };
      }
    }

    return { post: null, related: [] };
  }

  return {
    isConfigured,
    fetchSectionPosts,
    fetchSinglePost,
    portableTextToHtml,
    extractYouTubeId,
  };
})();
