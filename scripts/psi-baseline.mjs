// Day-10 CWV baseline: PageSpeed Insights on 5 priority URLs, mobile + desktop.
// Uses the free PSI API (no key, ~1 req/15s to stay under the anonymous quota).
// Output: JSON + a markdown snippet under docs/fortrust/kpi/.
const API = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";
const URLS = [
    "https://fortrust.com/",
    "https://fortrust.com/id",
    "https://fortrust.com/blog",
    "https://fortrust.com/destinations/australia",
    "https://fortrust.com/blog/biaya-kuliah-di-singapura-2027-harus-siapkan-uang-berapa",
];
const STRATEGIES = ["mobile", "desktop"];

const results = [];
for (const url of URLS) {
    for (const strategy of STRATEGIES) {
        process.stdout.write(`PSI ${strategy} ${url} ... `);
        try {
            const res = await fetch(
                `${API}?url=${encodeURIComponent(url)}&strategy=${strategy}&category=performance`
            );
            const data = await res.json();
            if (data.error) {
                console.log(`ERROR: ${data.error.message}`);
                results.push({ url, strategy, error: data.error.message });
                continue;
            }
            const lh = data.lighthouseResult ?? {};
            const audits = lh.audits ?? {};
            const field = data.loadingExperience?.metrics ?? {};
            const pick = (a) => a?.displayValue ?? null;
            results.push({
                url,
                strategy,
                perfScore: Math.round((lh.categories?.performance?.score ?? 0) * 100),
                lab: {
                    lcp: pick(audits["largest-contentful-paint"]),
                    cls: pick(audits["cumulative-layout-shift"]),
                    tbt: pick(audits["total-blocking-time"]),
                    fcp: pick(audits["first-contentful-paint"]),
                    inp: pick(audits["interaction-to-next-paint"]) ?? "n/a (lab)",
                },
                field: {
                    lcp: field.LARGEST_CONTENTFUL_PAINT_MS?.percentile ?? null,
                    inp: field.INTERACTION_TO_NEXT_PAINT?.percentile ?? null,
                    cls: field.CUMULATIVE_LAYOUT_SHIFT_SCORE?.percentile ?? null,
                    category: data.loadingExperience?.overall_category ?? null,
                },
                fetchedAt: new Date().toISOString(),
            });
            console.log(`score ${results[results.length - 1].perfScore}`);
        } catch (e) {
            console.log(`FETCH FAILED: ${e.cause?.code ?? e.message}`);
            results.push({ url, strategy, error: String(e.cause?.code ?? e.message) });
        }
        await new Promise((r) => setTimeout(r, 15000)); // anonymous quota pacing
    }
}

const path = new URL("../docs/fortrust/kpi/psi-2026-12.json", import.meta.url);
const { writeFileSync } = await import("node:fs");
writeFileSync(path, JSON.stringify(results, null, 2));
console.log(`\nSaved ${results.length} rows -> ${path.pathname}`);
