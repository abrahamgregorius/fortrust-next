// Day-18: pick the 10-12 priority articles (highest commercial intent) from
// all published posts. Prints a ranked list; full write-up goes to
// docs/fortrust/07-content-priorities.md (manual editorial layer on top).
import { readFileSync } from "node:fs";

const d = JSON.parse(readFileSync(".blogs-tmp.json", "utf8"));

// Commercial-intent keywords: decision-stage readers (cost, requirements,
// application how-to) convert; pure news/policy pieces inform but convert less.
const KW = [
    ["biaya/tuition/cost", /(biaya|tuition|cost|fee|harga|mahal|murah)/i, 3],
    ["syarat/requirement/visa", /(syarat|requirement|visa|student.?pass|permit|aturan|rule)/i, 3],
    ["cara-daftar/apply", /(cara.?daftar|cara.?mendaftar|how.?to.?apply|admission|pendaftaran)/i, 3],
    ["beasiswa/scholarship", /(beasiswa|scholarship)/i, 2],
    ["jurusan/major", /(jurusan|major|program.?studi)/i, 2],
    ["universitas/kampus", /(universitas|university|kampus|campus|institute)/i, 1],
    ["compare/alternatif", /(banding|compare|perbandingan|alternatif|worth.?it|layak)/i, 2],
];

const scored = d.map((b) => {
    const text = `${b.title_en || ""} ${b.title || ""}`;
    let score = 0;
    const hits = [];
    for (const [name, re, w] of KW) {
        if (re.test(text)) {
            score += w;
            hits.push(name);
        }
    }
    const len = (b.content_en || b.content || "").length;
    if (len > 4000) score += 1; // substantial EN content to optimize
    return {
        slug: b.slug_en || b.slug,
        title: b.title_en || b.title,
        score,
        hits: hits.join(", ") || "—",
        len,
        ok: !!b.content_en && !!b.slug_en,
    };
});
scored.sort((a, b) => b.score - a.score || b.len - a.len);
scored.slice(0, 15).forEach((s, i) =>
    console.log(`${i + 1}. [${s.score}] ${s.title.slice(0, 74)}\n   (${s.hits}; ${s.len}c; EN-content ${s.ok ? "OK" : "MISSING"})`)
);
console.log("---");
console.log(
    "problem rows:",
    d.filter((b) => !b.content_en || !b.slug_en).map((b) => b.slug)
);
