import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Noto_Serif } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { Suspense } from "react";
import PageLoader from "@/components/PageLoader";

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
 * Global layout for the application. Renders the site header above every page.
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
          <Suspense fallback={<PageLoader />}>{children}</Suspense>
        </main>
      </body>
    </html>
  );
}
