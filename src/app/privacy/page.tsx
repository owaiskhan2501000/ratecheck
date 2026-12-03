import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import { SITE_CONFIG } from "@/lib/monetization";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `${SITE_CONFIG.siteName} runs entirely in your browser. No financial data is ever sent to any server.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <>
      <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
        <Link href="/" className="text-sm font-semibold text-emerald-700 hover:underline">
          &larr; Back to {SITE_CONFIG.siteName}
        </Link>
        <h1 className="mt-6 text-3xl font-extrabold text-slate-900">Privacy Policy</h1>
        <p className="mt-2 text-sm text-slate-500">Last updated: December 2026</p>

        <div className="mt-8 space-y-6 text-base leading-relaxed text-slate-700">
          <section>
            <h2 className="text-xl font-bold text-slate-900">100% browser-only calculation</h2>
            <p className="mt-2">
              {SITE_CONFIG.siteName} performs every calculation locally in your web browser. The income, rate, tax, expense and time figures you enter are
              never sent to any server, never stored in a database, and never shared with any third party. There is no account, no login and no backend that
              could receive your financial data.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900">Reality Card images</h2>
            <p className="mt-2">
              The downloadable PNG Rate Reality Card is drawn on an HTML canvas inside your browser and saved directly to your device. It is not uploaded
              anywhere. If you choose to post it on Reddit, LinkedIn, X or elsewhere, that sharing is your decision and is governed by those platforms.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900">Anonymous analytics</h2>
            <p className="mt-2">
              This site uses Vercel Web Analytics to count page views and understand general usage. It is privacy-friendly: it does not use cookies for
              tracking and does not collect the values you type into the calculator. Analytics may record anonymous information such as page URL, referrer,
              country and browser type.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900">Cookies and local storage</h2>
            <p className="mt-2">
              {SITE_CONFIG.siteName} does not set advertising or tracking cookies and does not save your inputs in cookies or local storage. Refreshing the
              page resets the calculator to its defaults.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900">Third-party links</h2>
            <p className="mt-2">
              The Recommended Resources section links to third-party websites. Some links may be affiliate or promotional links. Those sites have their own
              privacy policies, and we are not responsible for their content or practices.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900">Contact</h2>
            <p className="mt-2">
              Questions about this policy? Email{" "}
              <a className="font-semibold text-emerald-700 hover:underline" href={`mailto:${SITE_CONFIG.contactEmail}`}>
                {SITE_CONFIG.contactEmail}
              </a>
              .
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
