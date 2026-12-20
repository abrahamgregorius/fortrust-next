"use client";

// The public consultation form for /contact and /id/contact.
//
// History: both pages shipped a static <form> with no handler — every
// submission did a plain page reload and the lead was lost. This component
// makes the form actually work: insert into public.contact_messages (see
// docs/fortrust/migrations/2026-12-20-contact-messages.sql), then fire the
// GA4 generate_lead conversion event so KPI 6 is measurable (Day-17 task).
//
// Spam: a hidden honeypot field — bots that fill it are silently dropped.

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

const COPY = {
    en: {
        title: "Send us a Message",
        name: "Full Name",
        email: "Email Address",
        phone: "Phone Number",
        city: "City of Residence",
        branch: "Nearest Branch",
        branchPlaceholder: "Select Branch",
        school: "School/University Origin",
        schoolPlaceholder: "e.g., SMA Negeri 1 Jakarta",
        message: "Your Message",
        submit: "Submit",
        sending: "Sending…",
        success: "Thank you! Your message has been received — our counsellor will contact you soon.",
        error: "Sorry, something went wrong while sending your message. Please try again or reach us directly at information@fortrust.com.",
        branches: {
            "central-jakarta": "Central Jakarta",
            "west-jakarta": "West Jakarta",
            "gading-serpong": "Gading Serpong",
            palembang: "Palembang",
            semarang: "Semarang",
            jogjakarta: "Jogjakarta",
            surabaya: "Surabaya",
        },
    },
    id: {
        title: "Kirim Pesan untuk Kami",
        name: "Nama Lengkap",
        email: "Alamat Email",
        phone: "Nomor Telepon",
        city: "Kota Tinggal",
        branch: "Cabang Terdekat",
        branchPlaceholder: "Pilih Cabang",
        school: "Asal Sekolah/Universitas",
        schoolPlaceholder: "contoh: SMA Negeri 1 Jakarta",
        message: "Pesan Anda",
        submit: "Kirim",
        sending: "Mengirim…",
        success: "Terima kasih! Pesan Anda sudah kami terima — konselor kami akan segera menghubungi Anda.",
        error: "Maaf, terjadi kendala saat mengirim pesan Anda. Silakan coba lagi atau hubungi kami langsung di information@fortrust.com.",
        branches: {
            "central-jakarta": "Jakarta Pusat",
            "west-jakarta": "Jakarta Barat",
            "gading-serpong": "Gading Serpong",
            palembang: "Palembang",
            semarang: "Semarang",
            jogjakarta: "Jogjakarta",
            surabaya: "Surabaya",
        },
    },
};

export default function ContactForm({ locale = "en" }) {
    const t = COPY[locale] ?? COPY.en;
    const [status, setStatus] = useState("idle"); // idle | sending | success | error
    const [honeypot, setHoneypot] = useState("");

    async function handleSubmit(e) {
        e.preventDefault();
        if (status === "sending") return;
        const form = e.currentTarget;
        // Honeypot filled → almost certainly a bot. Pretend success, store nothing.
        if (honeypot) {
            setStatus("success");
            return;
        }

        setStatus("sending");
        const data = Object.fromEntries(new FormData(form));

        try {
            const { error } = await supabase.from("contact_messages").insert({
                name: data.name,
                email: data.email,
                phone: data.phone,
                city: data.city,
                branch: data.branch,
                school: data.school,
                message: data.message,
                locale,
                page_url: window.location.href,
                user_agent: navigator.userAgent,
            });
            if (error) throw error;

            // GA4 lead conversion (KPI 6). window.gtag is defined by the
            // gtag.js inline snippet in the root layouts.
            window.gtag?.("event", "generate_lead", {
                form_id: "contact-consultation",
                branch: data.branch,
                locale,
            });

            form.reset();
            setStatus("success");
        } catch (err) {
            console.error("Contact form submission failed:", err.message);
            setStatus("error");
        }
    }

    return (
        <div className="contact-form-wrapper">
            <h3>{t.title}</h3>
            <form className="contact-form" onSubmit={handleSubmit} noValidate={false}>
                {/* Honeypot — visually hidden, only bots tab into it */}
                <input
                    type="text"
                    name="company_website"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    style={{ position: "absolute", left: "-9999px", height: 0, width: 0 }}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                />
                <div className="form-group">
                    <label htmlFor="name">{t.name}</label>
                    <input type="text" id="name" name="name" required />
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="email">{t.email}</label>
                        <input type="email" id="email" name="email" required />
                    </div>
                    <div className="form-group">
                        <label htmlFor="phone">{t.phone}</label>
                        <input type="tel" id="phone" name="phone" required />
                    </div>
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="city">{t.city}</label>
                        <input type="text" id="city" name="city" required />
                    </div>
                    <div className="form-group">
                        <label htmlFor="branch">{t.branch}</label>
                        <select id="branch" name="branch" required>
                            <option value="">{t.branchPlaceholder}</option>
                            {Object.entries(t.branches).map(([value, label]) => (
                                <option key={value} value={label}>
                                    {label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
                <div className="form-group">
                    <label htmlFor="school">{t.school}</label>
                    <input type="text" id="school" name="school" placeholder={t.schoolPlaceholder} required />
                </div>
                <div className="form-group">
                    <label htmlFor="message">{t.message}</label>
                    <textarea id="message" name="message" rows="5" required></textarea>
                </div>
                <button type="submit" className="btn btn--primary" disabled={status === "sending"}>
                    {status === "sending" ? t.sending : t.submit}
                </button>
                {status === "success" && (
                    <p role="status" style={{ marginTop: "12px", color: "var(--brand-700)", fontWeight: 600 }}>
                        {t.success}
                    </p>
                )}
                {status === "error" && (
                    <p role="alert" style={{ marginTop: "12px", color: "#b42318", fontWeight: 600 }}>
                        {t.error}
                    </p>
                )}
            </form>
        </div>
    );
}
