/**
 * SUPERBIA MENTIS — SITE CONFIGURATION
 * =====================================
 * Central place to edit Twitch URLs, Discord invite, hero video path,
 * streamer bios, home cards, and reviews/articles.
 */

const SITE_CONFIG = {
  /**
   * SANITY CMS CONNECTION
   * Paste your Sanity Project ID below once ready.
   * When empty (or before your first post is published), the site automatically
   * displays the built-in starter reviews & articles as a fallback.
   */
  sanity: {
    projectId: "gt2261lu",
    dataset: "production",
    apiVersion: "2024-05-01",
    useCdn: true,
  },

  /**
   * TWITCH "NOW LIVE" HEADER CHECKER (Cloudflare Worker)
   * Paste your deployed Cloudflare Worker URL below (e.g. "https://sm-twitch-live.yourname.workers.dev")
   * to automatically expand the top-bar "SM Channel" button with a pulsing red dot + "NOW LIVE".
   */
  twitchLive: {
    channel: "superbiamentis",
    endpointUrl: "https://sm-twitch-live.ioannisdamassouliotis.workers.dev",
    pollIntervalMs: 60000,
  },

  /**
   * YOUTUBE LATEST UPLOADS (Excludes Livestreams & Shorts via UULF feed)
   * Automatically served by the /youtube route on your Cloudflare Worker.
   */
  youtube: {
    channelUrl: "https://www.youtube.com/channel/UCxu-jZnqRgnsKU0Nb38H3mQ",
    channelId: "UCxu-jZnqRgnsKU0Nb38H3mQ",
    uploadsPlaylistId: "UULFxu-jZnqRgnsKU0Nb38H3mQ",
    endpointUrl: "https://sm-twitch-live.ioannisdamassouliotis.workers.dev/youtube",
    maxVideos: 4,
  },

  collective: {
    name: "Superbia Mentis",
    eyebrow: "TWITCH STREAMER COLLECTIVE",
    heroVideoFile: "hero-clip.mp4", // Drop your 10s highlight clip in the SMsite folder with this filename!
    homeWelcomeEyebrow: "REVIEWS · HARDWARE · COMMUNITY",
    homeWelcomeTitle: "Welcome to Superbia Mentis",
    homeWelcomeLead:
      "Honest game reviews, creator-tested tech breakdowns, and live team chaos—built by streamers for players.",
    homeHubIntro:
      "A creator-driven hub built to cut through the noise. Dive into unfiltered game verdicts, battle-tested gear reviews, connect across all our socials, and meet the six Twitch streamers behind the Superbia Mentis channel.",
    lead: "A streamer community built by streamers—bringing distinct voices together for unforgettable team broadcasts.",
    aboutUs:
      "Superbia Mentis was born from a simple idea: streaming is better together. We're a tight-knit crew of individual Twitch creators who team up on the Superbia Mentis channel to host collaborative events, chaotic co-op nights, tournaments, and community-first live shows. Every creator brings their own spark—and together, we turn every stream into an event.",
    outroText:
      "Catch our individual streams throughout the week, then tune in to the Superbia Mentis channel when the whole roster links up for full-squad chaos, special events, and community nights.",
    twitchUrl: "https://www.twitch.tv/superbiamentis",
    discordUrl: "https://discord.gg/superbiamentis_dummy",
  },

  /**
   * 4 G2-style showcase cards on the Home Page
   */
  homeCards: [
    {
      id: "gaming-reviews",
      index: "01",
      title: "GAMING REVIEWS",
      badge: "REVIEWS",
      tagline: "Unfiltered scores on competitive shooters, indies & AAA launches.",
      cta: "Explore Reviews",
      href: "gaming-reviews.html",
      image: "assets/card-gaming.jpg",
      accentA: "#67D7FF",
      accentB: "#6C7BFF",
    },
    {
      id: "tech-reviews",
      index: "02",
      title: "TECH REVIEWS",
      badge: "HARDWARE",
      tagline: "Mice, headsets, GPUs & streaming gear tested in real matches.",
      cta: "Inspect Tech",
      href: "tech-reviews.html",
      image: "assets/card-tech.jpg",
      accentA: "#38BDF8",
      accentB: "#9B5CF6",
    },
    {
      id: "socials",
      index: "03",
      title: "SOCIALS",
      badge: "CONNECT",
      tagline: "Follow Superbia Mentis on Twitch, YouTube, Discord, TikTok, Instagram & Facebook.",
      cta: "Open Social Hub",
      href: "socials.html",
      image: "assets/card-socials.jpg",
      accentA: "#6C7BFF",
      accentB: "#A855F7",
    },
    {
      id: "roster",
      index: "04",
      title: "MEET THE ROSTER",
      badge: "THE SQUAD",
      tagline: "Six Twitch creators uniting for team nights on Superbia Mentis.",
      cta: "Meet the Creators",
      href: "roster.html",
      image: "assets/card-roster.jpg",
      accentA: "#67D7FF",
      accentB: "#9B5CF6",
    },
  ],

  /**
   * Official Superbia Mentis Socials (powers socials.html Bento Command Center)
   * Swap any dummy URLs below with your real links anytime!
   */
  socials: {
    eyebrow: "SUPERBIA MENTIS · COMMAND CENTER",
    subtitle:
      "Every official Superbia Mentis channel in one place—catch live squad nights, watch our latest reviews, and hang out with the community.",
    contactTitle: "Business, Sponsorships & Collabs",
    contactDesc:
      "Want to partner with Superbia Mentis, send hardware for a creator-tested review, or pitch a collab event? Reach us directly.",
    contactEmail: "contact@superbiamentis.com",
    platforms: [
      {
        id: "twitch",
        name: "Twitch",
        handle: "twitch.tv/superbiamentis",
        url: "https://www.twitch.tv/superbiamentis",
        description:
          "The home of full-squad broadcasts, community game nights, tournaments, and live events.",
        cta: "Watch on Twitch",
        accent: "#9B5CF6",
        featured: true,
      },
      {
        id: "youtube",
        name: "YouTube",
        handle: "Superbia Mentis",
        url: "https://www.youtube.com/channel/UCxu-jZnqRgnsKU0Nb38H3mQ",
        description:
          "Edited gaming reviews, creator-tested tech hardware breakdowns, and best-of squad highlights.",
        cta: "Subscribe on YouTube",
        accent: "#FF3355",
        featured: true,
      },
      {
        id: "discord",
        name: "Discord",
        handle: "SM Community",
        url: "https://discord.gg/superbiamentis_dummy",
        description:
          "Jump into voice lobbies, vote on upcoming reviews, and hang out with the squad off-stream.",
        cta: "Join the Server",
        accent: "#5865F2",
        featured: false,
      },
      {
        id: "tiktok",
        name: "TikTok",
        handle: "@superbiamentis",
        url: "https://www.tiktok.com/@superbiamentis_dummy",
        description:
          "Daily clutch clips, chaotic team moments, and quick-fire 60-second review verdicts.",
        cta: "Follow on TikTok",
        accent: "#25F4EE",
        featured: false,
      },
      {
        id: "instagram",
        name: "Instagram",
        handle: "@superbiamentis",
        url: "https://www.instagram.com/superbiamentis_dummy",
        description:
          "Stream schedules, event announcements, setup showcases, and behind-the-scenes drops.",
        cta: "Follow on Instagram",
        accent: "#E1306C",
        featured: false,
      },
      {
        id: "facebook",
        name: "Facebook",
        handle: "/superbiamentis",
        url: "https://www.facebook.com/superbiamentis_dummy",
        description:
          "Community updates, live event reminders, and full review shares on Facebook.",
        cta: "Follow on Facebook",
        accent: "#3B82F6",
        featured: false,
      },
    ],
  },

  /**
   * Streamer order: Dets -> Biller -> Bunnyvixeh -> BAZ1NGA -> howlingW -> ev3liinaa
   */
  streamers: [
    {
      id: "dets",
      index: "01",
      name: "Dets",
      displayTag: "MR. DETS",
      handle: "@mrdets",
      role: "Cool-Headed Clutch & Banter",
      logo: "detsLOGO.png",
      logoStyle: "transparent",
      twitchUrl: "https://www.twitch.tv/mrdets",
      accentA: "#38BDF8",
      accentB: "#D946EF",
      bio: "Always locked in with the headphones on and a comeback ready, Dets brings effortless composure, sharp instincts, and top-tier banter to every lobby. Whether he's clutching high-pressure rounds or keeping the squad laughing through late-night sessions, you can count on chill vibes paired with competitive edge.",
      tags: ["Competitive", "Late-Night Vibes", "Squad Banter"],
    },
    {
      id: "biller",
      index: "02",
      name: "Biller",
      displayTag: "BILLER",
      handle: "@biller13",
      role: "Tactical Chaos & Outplays",
      logo: "billerLogo.png",
      logoStyle: "transparent",
      twitchUrl: "https://www.twitch.tv/biller13",
      accentA: "#22D3EE",
      accentB: "#F97316",
      bio: "Sharp as a fox and twice as unpredictable, Biller thrives where strategy meets pure instinct. Expect clever plays, high-tempo gameplay, and fearless calls that flip matches on their head. When Superbia Mentis needs a wildcard who can turn a lost round into a highlight clip, Biller is already two steps ahead.",
      tags: ["Mind Games", "High-Energy", "Highlight Plays"],
    },
    {
      id: "bunnyvixeh",
      index: "03",
      name: "Bunnyvixeh",
      displayTag: "BUNNYVIXEH",
      handle: "@bunnyvixeh",
      role: "Cozy Energy & Community Heart",
      logo: "BunnyLogo.png",
      logoStyle: "transparent",
      twitchUrl: "https://www.twitch.tv/bunnyvixeh",
      accentA: "#5EEAD4",
      accentB: "#9B5CF6",
      bio: "Bright, welcoming, and endlessly fun to hang out with, Bunnyvixeh turns every broadcast into the warmest corner of Twitch. Mixing genuine laughs, interactive chat moments, and sneaky competitive spirit during team nights, she's the spark that makes newcomers feel like part of the crew from minute one.",
      tags: ["Community First", "Good Vibes", "Variety & Co-Op"],
    },
    {
      id: "baz1nga",
      index: "04",
      name: "BAZ1NGA",
      displayTag: "BAZ1NGA",
      handle: "@baz1nga_1",
      role: "Full-Throttle Gaming Zone",
      logo: "bazlogo.png",
      logoStyle: "framed-crop",
      twitchUrl: "https://www.twitch.tv/baz1nga_1",
      accentA: "#67D7FF",
      accentB: "#FF3355",
      bio: "Step straight into the Gaming Zone—BAZ1NGA brings relentless firepower, neon-soaked energy, and zero-hesitation action to every stream. From intense shooters to adrenaline-fueled team showdowns, BAZ1NGA keeps the pace dialed all the way up and the hype rolling from intro to raid.",
      tags: ["FPS & Action", "High-Octane", "Hype Engine"],
    },
    {
      id: "howlingw",
      index: "05",
      name: "HowlingW",
      displayTag: "HOWLINGW",
      handle: "@howling_w",
      role: "Midnight Atmosphere & Pack Spirit",
      logo: "Howling logo.png",
      logoStyle: "moonlit-crest",
      twitchUrl: "https://www.twitch.tv/howling_w",
      accentA: "#7DD3FC",
      accentB: "#7C3AED",
      bio: "Guided by starlight and backed by pack loyalty, howlingW brings an atmospheric, immersive vibe to the Superbia Mentis roster. Balancing thoughtful storytelling, focused gameplay, and rock-solid teamwork, howlingW rounds out the crew with a signature calm that comes alive when the pack runs together.",
      tags: ["Story & Variety", "Night Owl", "Team Anchor"],
    },
    {
      id: "ev3liinaa",
      index: "06",
      name: "ev3liinaa",
      displayTag: "EV3LIINAA",
      handle: "@ev3liinaa",
      role: "Magnetic Energy & Clutch Spark",
      logo: "", // Drop her logo file into SMsite, put filename here & set logoStyle: "transparent"
      logoStyle: "placeholder",
      monogram: "EV",
      twitchUrl: "https://www.twitch.tv/ev3liinaa",
      accentA: "#F472B6",
      accentB: "#9B5CF6",
      bio: "Bringing fresh electricity and effortless charm to the Superbia Mentis lineup, ev3liinaa blends sharp gameplay with engaging, non-stop chat chemistry. Whether she's diving into intense multiplayer sessions or turning chaotic squad nights into instant highlights, ev3liinaa brings unmistakable energy every time she goes live.",
      tags: ["Squad Chaos", "Interactive Chat", "Variety & FPS"],
    },
  ],

  /**
   * Starter Editorial Content (replace with real reviews & articles anytime!)
   */
  editorial: {
    "gaming-reviews": {
      eyebrow: "SUPERBIA MENTIS · GAMING REVIEWS",
      title: "Gaming Reviews",
      subtitle:
        "No fluff, no PR scores—just real hours logged by our squad across competitive shooters, co-op gems, and story-driven hits.",
      categories: ["All", "FPS", "Co-Op", "RPG & Story", "Indie"],
      items: [
        {
          id: "gr-1",
          category: "FPS",
          score: "9.2",
          title: "Counter-Strike 2: One Year Later — Does Competitive Still Rule?",
          excerpt:
            "After hundreds of Premier matches with the Superbia Mentis five-stack, here's where sub-tick shines, where maps evolved, and why the clutch loop still hits harder than anything else.",
          body: [
            "Few shooters survive decades without losing their soul, yet Counter-Strike 2 keeps pulling our entire roster back for 'just one more map' at 2 AM. Over the past year, Valve's tuning of movement feel, spray feedback, and server consistency has closed the gap veterans noticed at launch.",
            "Playing as a coordinated five-stack on the Superbia Mentis channel highlights what makes CS2 special: every smoke break, flash timing, and mid-round call turns into instant cinema for both players and chat.",
            "Verdict: While Premier matchmaking still deserves stricter anti-cheat visibility, the core tactical loop remains unmatched in competitive gaming.",
          ],
          author: "Dets",
          date: "Nov 2026",
          readTime: "6 min read",
          image: "assets/card-gaming.jpg",
        },
        {
          id: "gr-2",
          category: "Co-Op",
          score: "9.5",
          title: "Helldivers 2 Squad Night Review: Pure Orchestrated Chaos",
          excerpt:
            "Friendly fire has never been funnier. We dropped all five of our perspectives into Super Earth's toughest operations to see if the co-op magic still holds up.",
          body: [
            "There's a thin line between a cinematic last stand and accidentally calling a 500kg bomb directly onto your teammate's extraction zone—and Helldivers 2 sprints across that line with a grin.",
            "Every weapon rebalance and new enemy faction keeps loadouts fresh, rewarding squads who communicate (and hilariously punishing squads who get greedy).",
            "Verdict: Easily one of the greatest stream-night co-op games ever built. Essential playing with friends.",
          ],
          author: "Bunnyvixeh",
          date: "Nov 2026",
          readTime: "5 min read",
          image: "assets/card-roster.jpg",
        },
        {
          id: "gr-3",
          category: "RPG & Story",
          score: "8.9",
          title: "Hollowed Realms: Atmospheric Mastery Meets Brutal Boss Craft",
          excerpt:
            "A midnight-blue world dripping with lore, razor-tight combat windows, and a soundtrack that lingers long after the credits roll.",
          body: [
            "Built for late-night streams where chat leans in during every boss phase, Hollowed Realms nails visual storytelling without ever drowning you in exposition dumps.",
            "Combat rewards patience and pattern mastery—every parry feels weighty, and exploration consistently hands you build-defining relics instead of filler loot.",
            "Verdict: A standout atmospheric RPG for players who love earning every victory.",
          ],
          author: "howlingW",
          date: "Oct 2026",
          readTime: "7 min read",
          image: "assets/card-articles.jpg",
        },
        {
          id: "gr-4",
          category: "Indie",
          score: "8.7",
          title: "Neon Velocity: A 120FPS Movement Shooter Made for Highlight Clips",
          excerpt:
            "Wall-runs, grapple chains, and zero downtime—BAZ1NGA put this indie speedrunner shooter through a marathon stress test.",
          body: [
            "Neon Velocity strips away battle passes, bloated menus, and slow intros to drop you straight into lightning-fast arena combat.",
            "Within twenty minutes you're chaining mid-air flicks and shaving seconds off leaderboard ghosts. It's lean, aggressive, and ridiculously replayable.",
            "Verdict: Pure adrenaline in a compact indie package.",
          ],
          author: "BAZ1NGA",
          date: "Oct 2026",
          readTime: "4 min read",
          image: "assets/card-gaming.jpg",
        },
      ],
    },

    "tech-reviews": {
      eyebrow: "SUPERBIA MENTIS · TECH REVIEWS",
      title: "Tech Reviews",
      subtitle:
        "Peripherals, audio gear, monitors, and creator hardware stress-tested during real marathon streams—not just unboxed for ten minutes.",
      categories: ["All", "Mice & Keyboards", "Audio & Mics", "Monitors & GPUs"],
      items: [
        {
          id: "tr-1",
          category: "Mice & Keyboards",
          score: "9.4",
          title: "Ultra-Light 4K Wireless Gaming Mice: Worth the Upgrade in 2026?",
          excerpt:
            "Sub-50g shells, optical switches, and 4000Hz polling rates—Biller breaks down what actually improves aim and what's pure spec-sheet hype.",
          body: [
            "Once you drop below 55 grams with crisp optical clicks and zero cable drag, going back to a brick feels impossible. The real surprise in our blind flick tests wasn't 4000Hz vs 1000Hz—it was shape ergonomics and skate consistency.",
            "Battery life takes a real hit above 2000Hz, so for most competitive players, 2K polling hits the sweet spot between razor-sharp tracking and multi-day endurance.",
            "Verdict: Prioritize shape and sub-55g balance first; treat ultra-high polling as a nice bonus.",
          ],
          author: "Biller",
          date: "Nov 2026",
          readTime: "6 min read",
          image: "assets/card-tech.jpg",
        },
        {
          id: "tr-2",
          category: "Audio & Mics",
          score: "9.1",
          title: "Dynamic XLR Mics for Noisy Gaming Rooms: Creator Shootout",
          excerpt:
            "Mechanical keyboards, GPU fans, and hype screams—how modern dynamic broadcast mics keep your Twitch audio crystal clean.",
          body: [
            "Condenser mics sound gorgeous in treated booths, but in real gaming setups they pick up every keystroke and hallway creak. Switching to a tight-pattern dynamic XLR mic transformed our multi-streamer Discord comms overnight.",
            "Paired with a clean preamp and light noise gate, vocals stay warm and broadcast-ready even when gameplay gets loud.",
            "Verdict: Dynamic XLR remains the single highest-impact audio upgrade for any streamer.",
          ],
          author: "Dets",
          date: "Nov 2026",
          readTime: "5 min read",
          image: "assets/card-articles.jpg",
        },
        {
          id: "tr-3",
          category: "Monitors & GPUs",
          score: "9.6",
          title: "240Hz OLED vs 360Hz IPS: The Honest Competitive Monitor Guide",
          excerpt:
            "Instant pixel response and pitch-black contrast make OLED breathtaking—here's how it holds up under competitive shooters and stream overlays.",
          body: [
            "Motion clarity on 240Hz OLED feels noticeably sharper than higher-refresh IPS panels thanks to near-zero gray-to-gray pixel transitions. Dark corners in tactical shooters gain real depth without washed-out backlight glow.",
            "Modern pixel-shift routines and matte anti-glare coatings have also made desktop burn-in anxiety far less dramatic when paired with sensible sleep timers.",
            "Verdict: If your budget stretches to 240Hz OLED, it's the biggest visual leap in PC gaming.",
          ],
          author: "BAZ1NGA",
          date: "Oct 2026",
          readTime: "7 min read",
          image: "assets/card-tech.jpg",
        },
      ],
    },
  },
};
