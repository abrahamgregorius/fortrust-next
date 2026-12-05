// Generated robots.txt — replaces the static public/robots.txt so crawler
// rules live next to the app routes and stay in sync with them.
const SITEMAP = "https://fortrust.com/sitemap.xml";

// Paths that must never be crawled: the admin dashboard, auth screens,
// the dev editor page, and API routes.
const PRIVATE_PATHS = ["/admin", "/login", "/simple", "/api"];

// Legacy WordPress query strings surfaced by GSC ("Alternate page with
// proper canonical tag" examples) — they all land on the homepage with
// duplicate content; keep them out of the crawl budget.
const LEGACY_WP_QUERIES = [
    "/*?page_id=",
    "/*?tribe_events=",
    "/*?post_type=tribe_events",
];

// AI/LLM crawlers we want reading the site (GEO: visibility in AI answers).
// OAI-SearchBot powers ChatGPT Search citations; PerplexityBot the
// Perplexity answers — both are measured in the monthly KPI run.
const AI_CRAWLERS = [
    "GPTBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "ClaudeBot",
    "PerplexityBot",
    "Google-Extended",
    "Applebot-Extended",
];

// Bandwidth-heavy scrapers with no search/SEO value.
const BLOCKED_CRAWLERS = ["PetalBot", "Amazonbot", "Bytespider"];

export default function robots() {
    return {
        rules: [
            {
                userAgent: "*",
                allow: "/",
                disallow: [...PRIVATE_PATHS, ...LEGACY_WP_QUERIES],
            },
            ...AI_CRAWLERS.map((userAgent) => ({
                userAgent,
                allow: "/",
                disallow: PRIVATE_PATHS,
            })),
            ...BLOCKED_CRAWLERS.map((userAgent) => ({
                userAgent,
                disallow: "/",
            })),
        ],
        sitemap: SITEMAP,
    };
}
