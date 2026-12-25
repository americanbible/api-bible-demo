import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Noto_Serif } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { FUMS_SCRIPT_URL, FUMS_SHIM } from "@/utils/fums";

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
  title: "API.Bible Demo",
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
 * Global layout for the application. Renders the site header above every page, and
 * loads API.Bible's FUMS script, which pages that show Scripture report their views to
 * (see utils/fums.ts).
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
        <SiteHeader />
        <main className="mx-auto max-w-[1360px] px-4 pt-6 pb-24 sm:px-8">
          {children}
        </main>
        {/* FUMS: the shim queues reports until the script has loaded */}
        <Script id="fums-shim" strategy="beforeInteractive">
          {FUMS_SHIM}
        </Script>
        <Script src={FUMS_SCRIPT_URL} />
      </body>
    </html>
  );
}
