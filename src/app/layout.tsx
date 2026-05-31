import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://algolens-cyan.vercel.app"),
  title: "AlgoLens — Visualize Algorithms & System Design Step by Step",
  description:
    "Master data structures, sorting, searching, binary search trees, dynamic programming, and system design flows like LRU Cache through premium interactive visual steps.",
  keywords: [
    "algorithm visualizer",
    "dsa visualization",
    "binary search visualizer",
    "sorting algorithms animations",
    "dynamic programming learning tool",
    "system design interactive",
    "lru cache visualization"
  ],
  alternates: {
    canonical: "https://algolens-cyan.vercel.app/"
  },
  openGraph: {
    title: "AlgoLens — Interactive Algorithm Visualizer Lab",
    description: "Learn complex engineering structures and data flows by watching them move. Includes real-time comparison grids and system design flows.",
    url: "https://algolens-cyan.vercel.app/",
    siteName: "AlgoLens",
    type: "website",
    locale: "en_US"
  },
  twitter: {
    card: "summary_large_image",
    title: "AlgoLens — Interactive Algorithm Visualizer Lab",
    description: "Learn complex engineering structures and data flows by watching them move."
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b0d10"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "EducationalWebSite",
    "name": "AlgoLens",
    "description": "Interactive step-by-step visual learning lab for algorithms, data structures, and system design.",
    "url": "https://algolens-cyan.vercel.app/",
    "educationalUse": "Interactive DSA Learning Portal",
    "audience": {
      "@type": "Audience",
      "audienceType": "Software Engineers, Computer Science Students"
    },
    "inLanguage": "en"
  };

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const theme = localStorage.getItem("algolens-theme") || "obsidian";
                if (theme !== "obsidian") {
                  document.documentElement.setAttribute("data-theme", theme);
                }
              } catch (_) {}
            `
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
