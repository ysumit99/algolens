import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AlgoLens — Visualize Algorithms Step by Step",
  description:
    "Interactive step-by-step visualizations for sorting, searching, trees, and system design. Watch algorithms come alive.",
  openGraph: {
    title: "AlgoLens",
    description: "Visualize data structures, algorithms, and system design concepts one step at a time.",
    type: "website"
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
