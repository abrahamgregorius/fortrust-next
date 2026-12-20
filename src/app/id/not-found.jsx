// 404 boundary di dalam root layout /id: menangkap notFound() dari halaman
// segmen ID (mis. slug blog yang tidak ditemukan). URL yang tidak cocok ke
// layout mana pun ditangani global-not-found.jsx.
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
                Alamat yang Anda buka mungkin salah ketik atau halamannya
                sudah dipindahkan.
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
                    href="/id"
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
                    href="/id/contact"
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
    );
}
