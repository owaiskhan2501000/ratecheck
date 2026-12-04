import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/react";
import { SITE_CONFIG } from "@/lib/monetization";
import { FAQS } from "@/lib/content";
import "./globals.css";

const title = `${SITE_CONFIG.siteName}: Am I Undercharging? Freelance Rate Reality Calculator`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  title: {
    default: title,
    template: `%s | ${SITE_CONFIG.siteName}`,
  },
  description: SITE_CONFIG.description,
  applicationName: SITE_CONFIG.siteName,
  keywords: [
    "freelance rate calculator",
    "freelance hourly rate calculator",
    "am I undercharging",
    "how much should I charge as a freelancer",
    "billable utilization",
    "self-employment tax",
    "freelance day rate",
    "project pricing",
    "retainer pricing",
  ],
  authors: [{ name: SITE_CONFIG.siteName }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE_CONFIG.siteUrl,
    siteName: SITE_CONFIG.siteName,
    title,
    description: SITE_CONFIG.description,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: SITE_CONFIG.description,
  },
  robots: { index: true, follow: true },
  verification: {
    google: "-tNEnkjKWQf1a3cbUtebD-yzATB1tYFf3m_UkpWSpCk",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f8fafc",
};

const webApplicationJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: SITE_CONFIG.siteName,
  url: SITE_CONFIG.siteUrl,
  description: SITE_CONFIG.description,
  applicationCategory: "FinanceApplication",
  operatingSystem: "Any (web browser)",
  browserRequirements: "Requires JavaScript",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  featureList: [
    "True minimum freelance hourly rate",
    "Annual money left on the table",
    "Day rate, sprint, project and retainer quotes",
    "Downloadable 1200x630 PNG Rate Reality Card",
    "100% browser-only calculation",
  ],
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.question,
    acceptedAnswer: { "@type": "Answer", text: f.answer },
  })),
};

/** Escapes "<" so JSON can never close the script tag. */
function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f8fafc] text-[#0f172a] antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(webApplicationJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqJsonLd) }} />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
