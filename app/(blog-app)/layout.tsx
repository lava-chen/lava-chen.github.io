import "katex/dist/katex.min.css";
import "@/components/ui/globals.css";
import type { Metadata } from "next";
import Script from "next/script";
import Header from "@/components/ui/header";
import { ThemeProviders } from "./theme-provider";
import SectionContainer from "@/components/ui/SectionContainer";
import { siteMetadata } from "@/data/siteMetaData";
import Footer from "@/components/ui/footer";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";

export const metadata: Metadata = {
  title: {
    template: "%s | Lava Chen",
    default: "Lava Chen | Hydrology, Machine Learning & Agent Systems",
  },
  description: siteMetadata.description,
  metadataBase: new URL(siteMetadata.siteUrl),
  alternates: { types: { "application/rss+xml": "/rss.xml" } },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang={siteMetadata.language} suppressHydrationWarning={true}>
      <body className="academic-site antialiased">
        <a className="academic-skip" href="#main-content">Skip to content</a>
        <ThemeProviders>
          <SectionContainer>
            <Header />
            <main id="main-content">{children}</main>
            <Script
              src="https://cloud.umami.is/script.js"
              data-website-id="75bcfa41-73a0-4fd4-a6fe-4d18220d5c57"
              strategy="afterInteractive"
            />
            <Analytics />
            <SpeedInsights />
            <Footer />
          </SectionContainer>
        </ThemeProviders>
      </body>
    </html>
  );
}