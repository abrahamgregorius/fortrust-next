// Global 404 page for unmatched URLs. The app uses multiple root layouts
// ((main), id, (admin)) with no top-level app/layout.jsx, so this file must
// render its own complete <html>/<body> document — Next.js
// "global-not-found" convention, enabled via experimental.globalNotFound in
// next.config.mjs. Keep it a server component with plain <a> links: this
// page must stay small and never pull in interactive site chrome.
import "./(main)/globals.css";
import { Montserrat } from "next/font/google";

// Same self-hosted font setup as the root layouts — the 404 document does
// not inherit them, so --font-montserrat must be provided here.
const montserrat = Montserrat({
    variable: "--font-montserrat",
    subsets: ["latin"],
    style: ["normal", "italic"],
    display: "swap",
});

export const metadata = {
    title: "Halaman Tidak Ditemukan | Fortrust",
    description:
        "Halaman yang Anda cari tidak tersedia. Jelajahi kembali layanan Fortrust atau hubungi konsultan kami untuk bantuan studi ke luar negeri.",
    robots: {
        index: false,
        follow: true,
    },
};

export default function GlobalNotFound() {
    return (
        <html lang="id" className={montserrat.variable}>
            <body>
                <div
                    style={{
                        minHeight: "100svh",
                        display: "flex",
                        flexDirection: "column",
                    }}
                >
                    <header
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "20px 24px",
                            maxWidth: "1200px",
                            margin: "0 auto",
                            width: "100%",
                        }}
                    >
                        <a href="/" aria-label="Beranda Fortrust">
                            <img
                                src="/logo-fortrust.png"
                                alt="FORTRUST Education Services"
                                style={{ height: "42px", width: "auto" }}
                            />
                        </a>
                        <a
                            href="/contact"
                            style={{
                                color: "var(--brand-700)",
                                textDecoration: "none",
                                fontWeight: 600,
                                fontSize: "14px",
                            }}
                        >
                            Hubungi Kami →
                        </a>
                    </header>

                    <main
                        style={{
                            flex: 1,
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
                            Halaman tidak ditemukan
                        </h1>
                        <p
                            style={{
                                maxWidth: "520px",
                                color: "var(--neutral-700)",
                                fontSize: "16px",
                                lineHeight: 1.7,
                            }}
                        >
                            Alamat yang Anda buka mungkin salah ketik atau
                            halamannya sudah dipindahkan.
                            <br />
                            <span style={{ color: "var(--neutral-400)" }}>
                                The page you&apos;re looking for may have been
                                moved or the address might be mistyped.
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
                                Kembali ke Beranda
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
                                Konsultasi Gratis
                            </a>
                        </div>
                    </main>

                    <footer
                        style={{
                            textAlign: "center",
                            padding: "24px",
                            color: "var(--neutral-400)",
                            fontSize: "13px",
                        }}
                    >
                        <a
                            href="mailto:information@fortrust.com"
                            style={{ color: "var(--neutral-700)" }}
                        >
                            information@fortrust.com
                        </a>
                        {" · "}
                        <a href="tel:+622123585686" style={{ color: "var(--neutral-700)" }}>
                            (021) 2358 5686
                        </a>
                        {" · "}
                        <span>© {new Date().getFullYear()} FORTRUST Education Services</span>
                    </footer>
                </div>
            </body>
        </html>
    );
}
