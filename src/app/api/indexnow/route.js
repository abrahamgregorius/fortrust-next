// IndexNow ping endpoint — notifies Bing/Yandex/Seznam (and via IndexNow
// alliance, other engines) that blog URLs changed. Fired from the admin blog
// create/edit flows after a successful save of a PUBLISHED post.
//
// The key is not a secret: it is served publicly at /<key>.txt to prove
// ownership (IndexNow protocol requirement). Verification file lives at
// public/b48b38b417325d96e5b27b5dccebf7af.txt.
import { NextResponse } from "next/server";

const KEY = "b48b38b417325d96e5b27b5dccebf7af";
const HOST = "fortrust.com";

const ALLOWED_ORIGINS = new Set(["https://fortrust.com", "https://www.fortrust.com"]);

export async function POST(request) {
    let body;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const urls = (Array.isArray(body?.urls) ? body.urls : [])
        .filter((u) => {
            try {
                return ALLOWED_ORIGINS.has(new URL(u).origin);
            } catch {
                return false;
            }
        })
        .slice(0, 100); // IndexNow limit: 10,000 — we only ever ping a couple.

    if (!urls.length) {
        return NextResponse.json({ error: "No valid fortrust.com URLs" }, { status: 400 });
    }

    try {
        const res = await fetch("https://api.indexnow.org/indexnow", {
            method: "POST",
            headers: { "Content-Type": "application/json; charset=utf-8" },
            body: JSON.stringify({
                host: HOST,
                key: KEY,
                keyLocation: `https://${HOST}/${KEY}.txt`,
                urlList: urls,
            }),
        });
        // 200/202 = accepted; other codes mean key/protocol issues — log them.
        if (!res.ok && res.status !== 202) {
            console.error(`IndexNow ping returned ${res.status}`);
        }
        return NextResponse.json({ ok: res.ok || res.status === 202, status: res.status });
    } catch (e) {
        // Ping failure must never block the editor's save flow.
        console.error("IndexNow ping failed:", e.message);
        return NextResponse.json({ ok: false, error: "Ping failed" }, { status: 502 });
    }
}
