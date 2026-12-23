import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import appMeta from "../app-meta.json";
import "../site.css";

// Link previews need an absolute address. Change this if the public domain changes.
const SITE_URL = "https://vertilo.tech";
const title = appMeta.og_title;
const description = appMeta.og_description;
const image = `${SITE_URL}${appMeta.og_image_url}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  authors: [{ name: "Vertilo" }],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    siteName: "Vertilo",
    url: `${SITE_URL}/`,
    title,
    description,
    type: "website",
    images: [{ url: image }],
  },
  twitter: {
    card: "summary_large_image",
    images: [image],
  },
  icons: {
    icon: appMeta.favicon_url,
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#FAF3E8",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link
          rel="preload"
          href="/fonts/jakarta.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}

