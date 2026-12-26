import { Metadata } from "next";
import { LinkButton } from "@/components/LinkButton";

//The tab's title, which the root layout makes "Page not found | API.Bible Demo"
export const metadata: Metadata = { title: "Page not found" };

/**
 * Generic 404 page
 */
export default async function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-start gap-6 py-12">
      <p className="font-mono text-sm text-slate-500">404</p>
      <h1 className="text-4xl font-bold tracking-tight">Page not found</h1>
      <blockquote className="font-serif text-xl text-slate-700 italic">
        &ldquo;For the Son of Man came to seek and to save the lost.&rdquo;
        <footer className="mt-2 font-sans text-sm text-slate-500 not-italic">
          Luke 19:10 (NIV)
        </footer>
      </blockquote>
      <LinkButton title="Go to the home page" href="/" variant="primary" />
    </div>
  );
}
