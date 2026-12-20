// The page itself is a client component ("use client"), which cannot export
// metadata — this passthrough server layout provides the title, description,
// canonical, and hreflang pair instead of the site defaults.
export const metadata = {
    title: "Standardized Test Preparation",
    description:
        "SAT, GMAT, IGCSE, and CSCA test preparation — get exam-ready with Fortrust education consultants.",
    alternates: {
        canonical: "/tests/standardized",
        languages: {
            "en-US": "/tests/standardized",
            "x-default": "/tests/standardized",
            "id-ID": "/id/tests/standardized",
        },
    },
};

export default function StandardizedTestLayout({ children }) {
    return children;
}
