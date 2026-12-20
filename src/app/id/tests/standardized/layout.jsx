// The page itself is a client component ("use client"), which cannot export
// metadata — this passthrough server layout provides the title, description,
// canonical, and hreflang pair instead of the site defaults.
export const metadata = {
    title: "Persiapan Tes Standar",
    description:
        "Persiapan tes SAT, GMAT, IGCSE, dan CSCA — siapkan ujian standar Anda bersama Fortrust.",
    alternates: {
        canonical: "/id/tests/standardized",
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
