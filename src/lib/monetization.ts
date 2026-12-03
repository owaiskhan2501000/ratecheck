/**
 * Central site + monetization configuration.
 * Edit the values here (or set NEXT_PUBLIC_SITE_URL) to rebrand or swap links.
 */

export const SITE_CONFIG = {
  siteName: "RateCheck",
  siteUrl: ([invalid URL]_PUBLIC_SITE_URL || "https://ratecheck-six.vercel.app").replace(/\/+$/, ""),
  supportUrl: "https://owaiskhan84.gumroad.com/l/freelance-pricing-pack",
  contactEmail: "owaiskhan2501000@gmail.com",
  tagline: "Am I Undercharging? The Freelance Rate Reality Calculator",
  description:
    "Find your true minimum freelance hourly rate after self-employment taxes, unpaid admin time, time off and overhead. See how much you are leaving on the table each year, get day, project and retainer quotes, and download a shareable Rate Reality Card. 100% browser-only.",
} as const;

/** Hostname (plus any path) of the site, without protocol. Used in the PNG watermark. */
export function siteHost(): string {
  return SITE_CONFIG.siteUrl.replace(/^https?:\/\//, "");
}

export interface RecommendedTool {
  id: string;
  title: string;
  description: string;
  href: string;
  cta: string;
  badge: string;
}

export const RECOMMENDED_TOOLS: RecommendedTool[] = [
  {
    id: "pricing-pack",
    title: "Freelance Pricing, Proposal & Contract Pack ($12)",
    description:
      "3 editable Word templates (Winning Proposal, Plain-English Contract, Rate-Increase & Scope-Creep Scripts) plus an auto-calculating Excel Pricing & Quote Builder.",
    href: "https://owaiskhan84.gumroad.com/l/freelance-pricing-pack",
    cta: "Get the $12 Pack",
    badge: "Templates",
  },
  {
    id: "wise-business",
    title: "Wise Business / Multi-Currency Account",
    description:
      "Invoice international clients in their own currency and keep more of every payment with low-cost transfers and local account details.",
    href: "https://wise.com",
    cta: "Explore Wise",
    badge: "Banking",
  },
  {
    id: "wave-invoicing",
    title: "Wave Free Invoicing",
    description:
      "Send professional invoices, track who has paid and keep your books tidy at zero cost, so unpaid admin time stays small.",
    href: "https://www.waveapps.com",
    cta: "Try Wave",
    badge: "Invoicing",
  },
];
