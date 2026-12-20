// The page itself is a client component ("use client"), which cannot export
// metadata — this passthrough server layout provides the title, description,
// canonical, and hreflang pair instead of the site defaults.
export const metadata = {
    title: "Persiapan Tes Bahasa",
    description:
        "Persiapan tes IELTS, TOEFL, dan HSK — siapkan ujian bahasa Anda bersama Fortrust.",
    alternates: {
        canonical: "/id/tests/language-prep",
        languages: {
            "en-US": "/tests/language-prep",
            "x-default": "/tests/language-prep",
            "id-ID": "/id/tests/language-prep",
        },
    },
};

export default function LanguagePrepLayout({ children }) {
    return children;
}
