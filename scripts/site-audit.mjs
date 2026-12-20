// Day-16 sitewide technical audit: fetch every URL in the live sitemap and
// check SEO-critical tags on each page.
//
// Checks per URL: HTTP status, <title>, meta description, canonical
// (presence + does it self-reference this URL), og:title/og:image,
// hreflang set (en-US + id-ID + x-default), <html lang>, noindex.
//
// Output: docs/fortrust/audit-YYYY-MM-DD.md (not committed — /docs is
// gitignored; it is evidence for the client report, not site code).
//
// Usage: node scripts/site-audit.mjs [baseUrl]   (default https://fortrust.com)

const BASE = (process.argv[2] ?? "https://fortrust.com").replace(/\/$/, "");
const CONCURRENCY = 6;
const TIMEOUT_MS = 20000;
const UA = "FortrustAuditBot/1.0 (site health check)";

// ---- 1. read sitemap (handles <sitemapindex> too) ----
async function getSitemapUrls() {
    const res = await fetch(`${BASE}/sitemap.xml`, { headers: { "User-Agent": UA } });
    if (!res.ok) throw new Error(`sitemap.xml HTTP ${res.status}`);
    const xml = await res.text();
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
    // If it's a sitemap index, expand child sitemaps.
    if (/<sitemapindex/i.test(xml)) {
        const out = [];
        for (const loc of locs) {
            const r = await fetch(loc, { headers: { "User-Agent": UA } });
            const t = await r.text();
            out.push(...[...t.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim()));
        }
        return out;
    }
    return locs;
}

// ---- 2. fetch one page + extract signals ----
async function auditUrl(url) {
    const row = { url, status: null, error: null, title: null, description: null,
        canonical: null, canonicalSelf: null, ogTitle: false, ogImage: false,
        hreflang: [], lang: null, noindex: false, ttfbMs: null };

    const started = Date.now();
    try {
        const res = await fetch(url, {
            headers: { "User-Agent": UA },
            redirect: "follow",
            signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        row.status = res.status;
        row.ttfbMs = Date.now() - started;
        row.finalUrl = res.url;
        row.redirected = res.url.replace(/\/$/, "") !== url.replace(/\/$/, "");

        const html = await res.text();
        row.title = html.match(/<title>([^<]*)<\/title>/)?.[1]?.trim() ?? null;
        row.description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? null;
        row.canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] ?? null;
        row.canonicalSelf = row.canonical
            ? row.canonical.replace(/\/$/, "") === url.replace(/\/$/, "")
            : null;
        row.ogTitle = /<meta property="og:title"/.test(html);
        row.ogImage = /<meta property="og:image"/.test(html);
        row.hreflang = [...html.matchAll(/<link rel="alternate" hrefLang="([^"]*)"/g)].map((m) => m[1]);
        row.lang = html.match(/<html[^>]* lang="([^"]*)"/)?.[1] ?? null;
        row.noindex = /<meta name="robots"[^>]*noindex/.test(html);
    } catch (e) {
        row.error = String(e.cause?.code ?? e.message).slice(0, 80);
    }
    return row;
}

// ---- 3. run with limited concurrency ----
async function runAll(urls) {
    const rows = [];
    let i = 0;
    async function worker() {
        while (i < urls.length) {
            const idx = i++;
            rows[idx] = await auditUrl(urls[idx]);
            process.stdout.write(`[${idx + 1}/${urls.length}] ${rows[idx].status ?? "ERR"} ${urls[idx]}\n`);
        }
    }
    await Promise.all(Array.from({ length: CONCURRENCY }, worker));
    return rows;
}

// ---- 4. triage ----
function triage(rows) {
    const issues = [];
    for (const r of rows) {
        if (r.error) issues.push(["FETCH-ERROR", r.url, r.error]);
        else if (r.status === 404 || r.status === 410) issues.push(["BROKEN-404", r.url, `HTTP ${r.status}`]);
        else if (r.status >= 300) issues.push(["HTTP-" + r.status, r.url, `final: ${r.finalUrl}`]);

        if (r.status === 200) {
            if (r.noindex) issues.push(["NOINDEX", r.url, "page carries noindex"]);
            if (!r.title) issues.push(["NO-TITLE", r.url, ""]);
            if (!r.description) issues.push(["NO-DESCRIPTION", r.url, ""]);
            if (!r.canonical) issues.push(["NO-CANONICAL", r.url, ""]);
            else if (!r.canonicalSelf) issues.push(["CANONICAL-MISMATCH", r.url, `points to ${r.canonical}`]);
            if (!r.ogTitle || !r.ogImage) issues.push(["OG-INCOMPLETE", r.url, `og:title:${r.ogTitle} og:image:${r.ogImage}`]);
            const hs = new Set(r.hreflang);
            if (!hs.has("en-US")) issues.push(["HREFLANG-NO-EN", r.url, r.hreflang.join(",")]);
            if (!hs.has("id-ID")) issues.push(["HREFLANG-NO-ID", r.url, r.hreflang.join(",")]);
            if (!hs.has("x-default")) issues.push(["HREFLANG-NO-XDEFAULT", r.url, r.hreflang.join(",")]);
            if (r.hreflang.length === 0) issues.push(["HREFLANG-NONE", r.url, ""]);
            if (!r.lang) issues.push(["NO-LANG-ATTR", r.url, ""]);
            else if (/^\/id(\/|$)/.test(new URL(r.url).pathname) && r.lang !== "id")
                issues.push(["LANG-MISMATCH-ID", r.url, `lang="${r.lang}"`]);
            else if (!/^\/id(\/|$)/.test(new URL(r.url).pathname) && r.lang !== "en")
                issues.push(["LANG-MISMATCH-EN", r.url, `lang="${r.lang}"`]);
        }
    }
    return issues;
}

// ---- main ----
const urls = await getSitemapUrls();
console.log(`\nSitemap URLs: ${urls.length}\n`);
const rows = await runAll(urls);
const issues = triage(rows);

// Aggregate issue counts by type
const byType = {};
for (const [type] of issues) byType[type] = (byType[type] ?? 0) + 1;

const date = new Date().toISOString().slice(0, 10);
const report = `# Sitewide Technical Audit — ${date}

Base: ${BASE} · URLs audited: ${urls.length} · Issues: ${issues.length}

## Issue counts by type

${Object.entries(byType).sort((a, b) => b[1] - a[1]).map(([t, n]) => `- ${t}: ${n}`).join("\n") || "- none 🎉"}

## All issues

| Type | URL | Detail |
|---|---|---|
${issues.map(([t, u, d]) => `| ${t} | ${u} | ${d} |`).join("\n")}

## Per-URL detail

| URL | HTTP | lang | canonical=self | hreflang | title |
|---|---|---|---|---|---|
${rows.map((r) => `| ${r.url} | ${r.status ?? r.error} | ${r.lang ?? "—"} | ${r.canonicalSelf} | ${r.hreflang.join(", ") || "—"} | ${(r.title ?? "—").slice(0, 60)} |`).join("\n")}
`;

const out = new URL(`../docs/fortrust/audit-${date}.md`, import.meta.url);
const { writeFileSync } = await import("node:fs");
writeFileSync(out, report);
console.log(`\n${issues.length} issues across ${urls.length} URLs`);
console.log(`Report -> ${out.pathname}`);
