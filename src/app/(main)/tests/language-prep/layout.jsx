// The page itself is a client component ("use client"), which cannot export
// metadata — this passthrough server layout provides the title, description,
// canonical, and hreflang pair instead of the site defaults.
export const metadata = {
    title: "Language Test Preparation",
    description:
        "IELTS, TOEFL, and HSK test preparation — get exam-ready with Fortrust education consultants.",
    alternates: {
        canonical: "/tests/language-prep",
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
