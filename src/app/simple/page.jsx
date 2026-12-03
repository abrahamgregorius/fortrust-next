import { SimpleEditor } from "@/components/tiptap-templates/simple/simple-editor"

// Dev tool page — keep it out of search results.
export const metadata = {
    robots: {
        index: false,
        follow: false,
    },
};

export default function Page() {
  return <SimpleEditor />;
}
