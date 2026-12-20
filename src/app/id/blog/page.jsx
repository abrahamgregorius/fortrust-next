export const dynamic = "force-dynamic";

export const metadata = {
    title: "Blog & Artikel",
    description:
        "Panduan dan insight kuliah di luar negeri — apply universitas, beasiswa, visa, dan kehidupan mahasiswa. Ditulis oleh konsultan Fortrust.",
    alternates: {
        canonical: "/id/blog",
        languages: {
            "en-US": "/blog",
            "x-default": "/blog",
            "id-ID": "/id/blog",
        },
    },
};

import Footer from "@/components/Footer"
import Navbar from "@/components/Navbar"
import { supabase } from "@/lib/supabaseClient"
import TagFilter from "@/components/TagFilter"
import BlogSearch from "@/components/BlogSearch"

export default async function Blog() {
    const [{ data: posts, error }, { data: categories }] = await Promise.all([
        supabase.from("blogs").select("*").eq("status", "PUBLISHED")
            .order("featured_rank", { ascending: true, nullsFirst: false })
            .order("created_at", { ascending: false }),
        supabase.from("categories").select("id, name").order("name"),
    ]);

    if (error) {
        console.error(error);
    }

    return (
        <>
            <Navbar></Navbar>
            <section className="page-header">
                <div className="container">
                    <h1>Dari Mimpi Jadi Kenyataan</h1>
                    <p>
                        Simak pengalaman yang telah sukses menjalani perjalanan studi mereka di luar negeri bersama kami.
                    </p>
                    <a href="/blog" className="lang-toggle-btn">Read in English</a>
                    <BlogSearch posts={posts || []} categories={categories || []} locale="id" />
                    </div>
            </section>

            <TagFilter posts={posts || []} categories={categories || []} locale="id" />
            <Footer></Footer>
        </>
    )
}
