import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Noto_Serif } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";

//Each font sets a CSS variable that app/globals.css turns into a Tailwind font family
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});
const notoSerif = Noto_Serif({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-noto-serif",
});

export const metadata: Metadata = {
  title: {
    default: "API.Bible Demo",
    //Pages set their own title, which becomes "GEN.1 · engKJV | API.Bible Demo"
    template: "%s | API.Bible Demo",
  },
  description: "API.Bible NextJS Demo Application",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

/**
 * Global layout for the application. Renders a link that skips to the page's content,
 * then the site header above every page.
 *
 * There is deliberately no `<Suspense>` boundary around the page. With one, Next.js
 * sends the 200 status before a page finishes rendering, so a page that calls
 * `notFound()` shows the 404 page with a 200 status. Without it, the status is set
 * after the page renders, and unknown IDs return a real 404.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetBrainsMono.variable} ${notoSerif.variable} antialiased`}
    >
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900">
        {/* The first thing the keyboard reaches. It shows only while it has the focus. Its padding
            is set on focus too, since `not-sr-only` resets padding to 0. */}
        <a
          href="#main-content"
          className="sr-only rounded-lg bg-slate-900 text-sm font-semibold text-white focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2.5"
        >
          Skip to content
        </a>
        <SiteHeader />
        {/* `tabIndex={-1}` lets the skip link move the focus here */}
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto max-w-[1360px] px-4 pt-6 pb-24 sm:px-8"
        >
          {children}
        </main>
      </body>
    </html>
  );
}
