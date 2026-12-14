"use client";
import { supabase } from "@/lib/supabaseClient";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import RichTextEditor from "@/components/admin/RichTextEditor";
import TranslateButton from "@/components/TranslateButton";
import BlogImagesUploader from "@/components/admin/BlogImagesUploader";
import MultiCategorySelect from "@/components/admin/MultiCategorySelect";
import { stripUploadPlaceholders } from "@/lib/stripUploadPlaceholders";

const Icon = ({ path, className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d={path} />
    </svg>
);

const ICONS = {
    back: "M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z",
    upload: "M9 16h6v-6h4l-7-7-7 7h4v6zm-4 2h14v2H5v-2z",
    close: "M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z",
    user: "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
    category: "M12 2l-5.5 9h11L12 2z",
};

// FILE UPLOAD
const uploadFile = async (file, filePath) => {
    const { data, error } = await supabase.storage.from("public-assets").upload(filePath, file);
    // Thrown so the editor can show the failure instead of silently
    // inserting a broken image URL.
    if (error) throw new Error(error.message || "Image upload failed.");
    return data;
};

const slugify = (text) => {
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-')
        || `temp-${Date.now()}`;
};

// MAIN COMPONENT
export default function EditBlogPage({ params }) {
    const router = useRouter();
    const unwrappedParams = React.use(params);
    const { id } = unwrappedParams;
    const [formData, setFormData] = useState({
        title: "",
        author: "",
        designation: "",
        category_ids: [],
        tag: [],
        tag_en: [],
        status: "DRAFT",
        content: "",
        youtube_url: "",
        slug: "",
        title_en: "",
        slug_en: "",
        content_en: "",
    });
    const [activeTab, setActiveTab] = useState('id');
    const [tagsInput, setTagsInput] = useState('');
    const [tagsEnInput, setTagsEnInput] = useState('');
    const [categories, setCategories] = useState([]);
    const [images, setImages] = useState([]);
    const [existingImages, setExistingImages] = useState([]);
    // Hero-image prompt stored with the post; shown read-only below YouTube URL.
    const [imagePrompt, setImagePrompt] = useState("");
    const [promptCopied, setPromptCopied] = useState(false);
    const [submissionStatus, setSubmissionStatus] = useState(null);

    // FETCH EXISTING BLOG DATA
    useEffect(() => {
        const fetchData = async () => {
            const [{ data: blogData, error: blogError }, { data: catData, error: catError }] = await Promise.all([
                supabase.from("blogs").select("*").eq("id", id).single(),
                supabase.from("categories").select("id, name").order("name"),
            ]);
            if (blogError) {
                console.error("❌ Error fetching blog post:", blogError);
            } else {
                const slugFromTitle = slugify(blogData.title || '');
                const existingTags = blogData.tag || [];
                const existingTagsEn = blogData.tag_en || [];
                setFormData({
                    title: blogData.title,
                    author: blogData.author,
                    designation: blogData.designation || "",
                    category_ids: blogData.category_ids
                        || (blogData.category_id ? [blogData.category_id] : []),
                    tag: existingTags,
                    tag_en: existingTagsEn,
                    status: blogData.status || "DRAFT",
                    content: blogData.content,
                    youtube_url: blogData.youtube_url || "",
                    slug: blogData.slug || slugFromTitle,
                    title_en: blogData.title_en || "",
                    slug_en: blogData.slug_en || "",
                    content_en: blogData.content_en || "",
                });
                setTagsInput(existingTags.join(', '));
                setTagsEnInput(existingTagsEn.join(', '));
                setExistingImages(blogData.image_urls || []);
                setImagePrompt(blogData.image_prompt || "");
            }
            if (catError) {
                console.error("❌ Error fetching categories:", catError);
            } else {
                setCategories(catData || []);
            }
        };
        fetchData();
    }, [id]);

    // HANDLE INPUT CHANGE
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => {
            const updated = { ...prev, [name]: value };
            if (name === 'title') {
                updated.slug = slugify(value);
            }
            if (name === 'title_en') {
                updated.slug_en = slugify(value);
            }
            return updated;
        });
    };

    const handleImageUpload = async (file) => {
        const slug = formData.slug || `temp-${Date.now()}`;
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const filePath = `blogs/${slug}/${Date.now()}-${safeName}`;
        const { data: publicUrlData } = supabase.storage.from('public-assets').getPublicUrl(filePath);
        await uploadFile(file, filePath);
        return publicUrlData.publicUrl;
    };

    const handleRemoveImage = (indexToRemove) => {
        setImages((prev) => prev.filter((_, index) => index !== indexToRemove));
    };

    const handleRemoveExistingImage = (indexToRemove) => {
        setExistingImages((prev) => prev.filter((_, index) => index !== indexToRemove));
    };

    const handleTranslated = (data) => {
        setFormData(prev => ({
            ...prev,
            title_en: data.title_en || prev.title_en,
            slug_en: data.slug_en || prev.slug_en,
            content_en: data.content_en || prev.content_en,
        }));
    };

    // HANDLE SUBMIT (UPDATE EXISTING POST)
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmissionStatus({ message: "Updating post...", type: "info" });

        try {
            // Auto-translate Indonesian keywords to English when Tags (EN) is
            // empty, so the English pages never fall back to Indonesian tags.
            // Best-effort: the post still saves if the translation fails.
            let tagEn = formData.tag_en;
            if (formData.tag.length && !tagEn.length) {
                try {
                    setSubmissionStatus({ message: "Translating keywords to English...", type: "info" });
                    const res = await fetch("/api/translate", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ tags: formData.tag }),
                    });
                    if (res.ok) {
                        const data = await res.json();
                        if (Array.isArray(data.tag_en) && data.tag_en.length) tagEn = data.tag_en;
                    }
                } catch {
                    // keep going with an empty tag_en
                }
            }

            // Only upload new images, preserve existing ones
            const uploadedImageUrls = await Promise.all(
                images.map(async (file) => {
                    const filePath = `blogs/${Date.now()}-${file.name}`;
                    await uploadFile(file, filePath);
                    const { data: publicUrlData } = supabase.storage.from("public-assets").getPublicUrl(filePath);
                    return publicUrlData.publicUrl;
                })
            );

            // Combine existing images with newly uploaded ones
            const allImageUrls = [...existingImages, ...uploadedImageUrls];

            const updatedBlog = {
                title: formData.title,
                author: formData.author,
                designation: formData.designation,
                category_ids: formData.category_ids,
                // Keep the legacy single-category column in sync (first
                // selection = primary) for anything not yet migrated.
                category_id: formData.category_ids[0] ?? null,
                tag: formData.tag,
                tag_en: tagEn,
                status: formData.status,
                content: stripUploadPlaceholders(formData.content),
                youtube_url: formData.youtube_url,
                slug: formData.slug,
                image_urls: allImageUrls,
                title_en: formData.title_en,
                slug_en: formData.slug_en,
                content_en: stripUploadPlaceholders(formData.content_en),
                updated_at: new Date().toISOString(),
            };

            const { data, error: updateError } = await supabase
                .from("blogs")
                .update(updatedBlog)
                .eq("id", id)
                .select();

            if (updateError) throw updateError;

            // Fire-and-forget IndexNow ping for freshly changed published
            // posts (Day-9 task). Never blocks or fails the save.
            if (formData.status === "PUBLISHED") {
                const enSlug = formData.slug_en || formData.slug;
                const pingUrls = [];
                if (enSlug) pingUrls.push(`https://fortrust.com/blog/${enSlug}`);
                if (formData.slug) pingUrls.push(`https://fortrust.com/id/blog/${formData.slug}`);
                if (pingUrls.length) {
                    fetch("/api/indexnow", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ urls: pingUrls }),
                    }).catch(() => {});
                }
            }

            setSubmissionStatus({ message: "Blog post updated successfully!", type: "success" });

            setTimeout(() => {
                router.push('/admin/blogs');
            }, 1500);
        } catch (err) {
            console.error("❌ Error updating post:", err);
            setSubmissionStatus({ message: `Error: ${err.message}`, type: "error" });
        }
    };

    return (
        <div className="bg-gray-100 min-h-screen p-4 sm:p-6 lg:p-8 font-sans">
            <div className="max-w-4xl mx-auto">
                <div className="mb-6">
                    <a href="/admin/blogs" className="flex items-center text-sm font-medium text-gray-600 hover:text-indigo-600">
                        <Icon path={ICONS.back} className="w-6 h-6 mr-2" />
                        Back to Blog List
                    </a>
                </div>

                <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-xl shadow-md space-y-6">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Edit Blog Post</h1>
                        <p className="mt-1 text-sm text-gray-500">Update your existing article below.</p>
                    </div>

                    {/* AUTHOR & CATEGORY */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="author" className="block text-sm font-medium text-gray-700 mb-1">Author</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                                    <Icon path={ICONS.user} />
                                </span>
                                <input
                                    type="text"
                                    id="author"
                                    name="author"
                                    value={formData.author}
                                    onChange={handleChange}
                                    required
                                    className="pl-10 pr-3 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="designation" className="block text-sm font-medium text-gray-700 mb-1">Designation</label>
                            <input
                                type="text"
                                id="designation"
                                name="designation"
                                value={formData.designation}
                                onChange={handleChange}
                                className="px-3 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                placeholder="e.g., Senior Developer"
                            />
                        </div>

                        <div>
                            <label htmlFor="category_id" className="block text-sm font-medium text-gray-700 mb-1">Categories</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 z-10">
                                    <Icon path={ICONS.category} />
                                </span>
                                <MultiCategorySelect
                                    categories={categories}
                                    value={formData.category_ids}
                                    onChange={(ids) => setFormData((prev) => ({ ...prev, category_ids: ids }))}
                                    placeholder="Select one or more categories…"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-1">Tags <span className="text-gray-400 font-normal">(SEO)</span></label>
                            <input
                                type="text"
                                id="tags"
                                name="tag"
                                value={tagsInput}
                                onChange={(e) => {
                                    setTagsInput(e.target.value);
                                    const tags = e.target.value.split(',').map(t => t.trim()).filter(t => t);
                                    setFormData(prev => ({ ...prev, tag: tags }));
                                }}
                                className="px-3 py-2 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                placeholder="belajar di luar negeri, beasiswa, usa (comma-separated)"
                            />
                        </div>

                        <div>
                            <label htmlFor="tags_en" className="block text-sm font-medium text-gray-700 mb-1">Tags (EN) <span className="text-gray-400 font-normal">(SEO, shown on the English page)</span></label>
                            <input
                                type="text"
                                id="tags_en"
                                name="tag_en"
                                value={tagsEnInput}
                                onChange={(e) => {
                                    setTagsEnInput(e.target.value);
                                    const tags = e.target.value.split(',').map(t => t.trim()).filter(t => t);
                                    setFormData(prev => ({ ...prev, tag_en: tags }));
                                }}
                                className="px-3 py-2 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                placeholder="study abroad, scholarship, usa (comma-separated)"
                            />
                        </div>

                        <div>
                            <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                            <select
                                id="status"
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="px-3 py-2 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            >
                                <option value="DRAFT">DRAFT</option>
                                <option value="PUBLISHED">PUBLISHED</option>
                                <option value="ARCHIVED">ARCHIVED</option>
                            </select>
                        </div>
                    </div>

                    {/* LANGUAGE TABS */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
                        <div className="border-b border-gray-200 mb-4">
                            <nav className="flex gap-6">
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('id')}
                                    className={`pb-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'id' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                                >
                                    🇮🇩 Indonesian
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('en')}
                                    className={`pb-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'en' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                                >
                                    🇬🇧 English
                                </button>
                            </nav>
                        </div>

                        {activeTab === 'id' && (
                            <div className="space-y-4">
                                <div>
                                    <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                                    <input
                                        type="text"
                                        id="title"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleChange}
                                        required
                                        className="px-3 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="slug" className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
                                    <input
                                        type="text"
                                        id="slug"
                                        name="slug"
                                        value={formData.slug}
                                        onChange={handleChange}
                                        className="px-3 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                        placeholder="auto-generated-from-title"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1">Content</label>
                                    <RichTextEditor
                                        content={formData.content}
                                        onChange={(html) => setFormData(prev => ({ ...prev, content: html }))}
                                        onImageUpload={handleImageUpload}
                                        placeholder="Start writing your blog post..."
                                    />
                                </div>
                            </div>
                        )}

                        {activeTab === 'en' && (
                            <div className="space-y-4">
                                <div>
                                    <label htmlFor="title_en" className="block text-sm font-medium text-gray-700 mb-1">Title (EN)</label>
                                    <input
                                        type="text"
                                        id="title_en"
                                        name="title_en"
                                        value={formData.title_en}
                                        onChange={handleChange}
                                        className="px-3 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                        placeholder="English blog post title"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="slug_en" className="block text-sm font-medium text-gray-700 mb-1">Slug (EN)</label>
                                    <input
                                        type="text"
                                        id="slug_en"
                                        name="slug_en"
                                        value={formData.slug_en}
                                        onChange={handleChange}
                                        className="px-3 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                        placeholder="english-blog-post-slug"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="content_en" className="block text-sm font-medium text-gray-700 mb-1">Content (EN)</label>
                                    <RichTextEditor
                                        content={formData.content_en}
                                        onChange={(html) => setFormData(prev => ({ ...prev, content_en: html }))}
                                        onImageUpload={handleImageUpload}
                                        placeholder="Write the English content..."
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* IMAGE UPLOAD */}
                    <BlogImagesUploader
                        existingImages={existingImages}
                        onRemoveExisting={handleRemoveExistingImage}
                        newImages={images}
                        onAddFiles={(files) => setImages((prev) => [...prev, ...files])}
                        onRemoveNew={handleRemoveImage}
                    />

                    {/* YOUTUBE URL */}
                    <div>
                        <label htmlFor="youtube_url" className="block text-sm font-medium text-gray-700 mb-1">YouTube URL</label>
                        <input
                            type="text"
                            id="youtube_url"
                            name="youtube_url"
                            value={formData.youtube_url}
                            onChange={handleChange}
                            className="px-3 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                            placeholder="Your YouTube video URL"
                        />
                    </div>

                    {/* AI IMAGE PROMPT (read-only, stored with the post) */}
                    {imagePrompt && (
                        <div>
                            <div className="flex items-center justify-between mb-1">
                                <label htmlFor="ai_image_prompt" className="block text-sm font-medium text-gray-700">
                                    AI Image Prompt
                                    <span className="ml-2 text-xs font-normal text-gray-400">saved with the post — copy into your image generator (Midjourney, DALL·E, …)</span>
                                </label>
                                <button
                                    type="button"
                                    onClick={async () => {
                                        try {
                                            await navigator.clipboard.writeText(imagePrompt);
                                            setPromptCopied(true);
                                            setTimeout(() => setPromptCopied(false), 2000);
                                        } catch {
                                            // Clipboard blocked; the textarea stays selectable.
                                        }
                                    }}
                                    className="shrink-0 px-3 py-1 text-xs font-semibold border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
                                >
                                    {promptCopied ? 'Copied!' : 'Copy prompt'}
                                </button>
                            </div>
                            <textarea
                                id="ai_image_prompt"
                                readOnly
                                rows={4}
                                value={imagePrompt}
                                className="px-3 py-2 w-full border border-gray-300 rounded-lg text-sm text-gray-700 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
                            />
                        </div>
                    )}

                    {/* STATUS */}
                    {submissionStatus && (
                        <div
                            className={`p-4 rounded-md text-sm ${submissionStatus.type === "success"
                                ? "bg-green-100 text-green-800"
                                : submissionStatus.type === "error"
                                    ? "bg-red-100 text-red-800"
                                    : "bg-blue-100 text-blue-800"
                                }`}
                        >
                            {submissionStatus.message}
                        </div>
                    )}

                    {/* ACTION BUTTONS */}
                    <div className="flex justify-end items-center gap-4 pt-4 border-t border-gray-200">
                        <a href="/admin/blogs" className="px-6 py-2 border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-100">
                            Cancel
                        </a>
                        <TranslateButton
                            title={formData.title}
                            content={formData.content}
                            onTranslated={handleTranslated}
                        />
                        <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700">
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
