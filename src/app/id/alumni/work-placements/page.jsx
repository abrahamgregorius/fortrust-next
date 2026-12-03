import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { CheckCircle } from "lucide-react";

// Page currently has no content (Navbar + Footer only) — keep it out of
// search results until real content is added.
export const metadata = {
    title: "Work Placements",
    robots: {
        index: false,
        follow: true,
    },
};

export default function WorkPlacements() {
    return (
        <>
            <Navbar></Navbar>

            <Footer></Footer>
        </>
    )
}