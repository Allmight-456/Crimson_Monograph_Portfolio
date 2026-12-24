import type { Metadata } from "next";
import {
  Anton,
  Bodoni_Moda,
  Cormorant_Garamond,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Shippori_Mincho,
  UnifrakturCook,
} from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { SITE_META } from "@/content/facts";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const shippori = Shippori_Mincho({
  subsets: ["latin"],
  weight: ["500", "700", "800"],
  variable: "--font-shippori",
  display: "swap",
  // Google splits this face into ~120 slices per weight; preloading fetched all of them (7 MB).
  preload: false,
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains",
  display: "swap",
});

// Faces used only on the printed book covers, so they are never preloaded.
const poster = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-poster",
  display: "swap",
  preload: false,
});

const didone = Bodoni_Moda({
  subsets: ["latin"],
  weight: "700",
  style: "italic",
  variable: "--font-didone",
  display: "swap",
  preload: false,
});

const blackletter = UnifrakturCook({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-blackletter",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: `${SITE_META.name} — ${SITE_META.positioning}`,
  description: SITE_META.thesis,
  openGraph: {
    title: `${SITE_META.name} — ${SITE_META.positioning}`,
    description: SITE_META.thesis,
    type: "website",
    locale: "en_IN",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: SITE_META.name,
    jobTitle: SITE_META.positioning,
    url: SITE_META.links.github,
    sameAs: [
      SITE_META.links.github,
      SITE_META.links.linkedin,
      SITE_META.links.x,
    ],
    knowsAbout: [
      "AI Agent Harnesses",
      "Model Context Protocol (MCP)",
      "Distributed Systems",
      "Go",
      "FastAPI",
      "PostgreSQL",
      "Kubernetes",
      "Next.js",
    ],
  };

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${shippori.variable} ${jakarta.variable} ${jetbrains.variable} ${poster.variable} ${didone.variable} ${blackletter.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
