// 404 boundary INSIDE the (main) root layout: catches notFound() thrown by
// segment pages (e.g. a blog slug that doesn't resolve). Unmatched URLs with
// no layout at all are handled by global-not-found.jsx instead.
export default function NotFound() {
    return (
        <main
            style={{
                minHeight: "60svh",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                padding: "48px 24px",
            }}
        >
            <div
                style={{
                    fontSize: "clamp(96px, 18vw, 160px)",
                    fontWeight: 800,
                    lineHeight: 1,
                    color: "var(--brand-700)",
                    letterSpacing: "-0.04em",
                }}
            >
                404
            </div>
            <div
                style={{
                    width: "72px",
                    height: "5px",
                    borderRadius: "999px",
                    backgroundColor: "var(--accent)",
                    margin: "20px auto 28px",
                }}
            />
            <h1
                style={{
                    fontSize: "clamp(22px, 4vw, 30px)",
                    fontWeight: 700,
                    color: "var(--brand-700)",
                    marginBottom: "12px",
                }}
            >
                Page not found
            </h1>
            <p
                style={{
                    maxWidth: "520px",
                    color: "var(--neutral-700)",
                    fontSize: "16px",
                    lineHeight: 1.7,
                }}
            >
                The page you&apos;re looking for may have been moved or the
                address might be mistyped.
                <br />
                <span style={{ color: "var(--neutral-400)" }}>
                    Halaman yang Anda cari mungkin sudah dipindahkan atau
                    alamatnya salah ketik.
                </span>
            </p>
            <div
                style={{
                    display: "flex",
                    gap: "16px",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    marginTop: "32px",
                }}
            >
                <a
                    href="/"
                    style={{
                        display: "inline-block",
                        padding: "12px 28px",
                        borderRadius: "999px",
                        backgroundColor: "var(--brand-700)",
                        color: "#fff",
                        textDecoration: "none",
                        fontWeight: 600,
                        fontSize: "15px",
                    }}
                >
                    Back to Home
                </a>
                <a
                    href="/contact"
                    style={{
                        display: "inline-block",
                        padding: "12px 28px",
                        borderRadius: "999px",
                        border: "1.5px solid var(--brand-700)",
                        color: "var(--brand-700)",
                        textDecoration: "none",
                        fontWeight: 600,
                        fontSize: "15px",
                    }}
                >
                    Free Consultation
                </a>
            </div>
        </main>
    );
}
