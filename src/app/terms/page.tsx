import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import { SITE_CONFIG } from "@/lib/monetization";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: `Terms of use for ${SITE_CONFIG.siteName}, a free browser-only freelance rate calculator. Estimates only; not financial or tax advice.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <>
      <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
        <Link href="/" className="text-sm font-semibold text-emerald-700 hover:underline">
          &larr; Back to {SITE_CONFIG.siteName}
        </Link>
        <h1 className="mt-6 text-3xl font-extrabold text-slate-900">Terms of Use</h1>
        <p className="mt-2 text-sm text-slate-500">Last updated: December 2026</p>

        <div className="mt-8 space-y-6 text-base leading-relaxed text-slate-700">
          <section>
            <h2 className="text-xl font-bold text-slate-900">Acceptance</h2>
            <p className="mt-2">
              By using {SITE_CONFIG.siteName} you agree to these terms. If you do not agree, please do not use the site.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900">Estimates only, not advice</h2>
            <p className="mt-2">
              {SITE_CONFIG.siteName} provides general educational estimates based on the numbers you enter and simplified assumptions. It is not tax, legal,
              accounting or financial advice. Real taxes, deductions, client demand and market rates vary. Consult a qualified professional before making
              financial decisions or setting prices.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900">Browser-only processing</h2>
            <p className="mt-2">
              All calculations run in your browser. No financial data you enter is sent to any server. See the{" "}
              <Link href="/privacy" className="font-semibold text-emerald-700 hover:underline">
                Privacy Policy
              </Link>{" "}
              for details.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900">Currency conversion</h2>
            <p className="mt-2">
              When you change currency, example values are rescaled using approximate reference rates for convenience only. They are not live exchange rates
              and should be adjusted to your own situation.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900">No warranty and limitation of liability</h2>
            <p className="mt-2">
              The service is provided &quot;as is&quot; and &quot;as available&quot; without warranties of any kind. To the fullest extent permitted by law,
              the operator of {SITE_CONFIG.siteName} is not liable for any loss or damage arising from your use of the calculator, its results, or any
              downloaded images.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900">Third-party links</h2>
            <p className="mt-2">
              Recommended Resources link to third-party products. Some links may be affiliate or promotional links. We do not control and are not responsible
              for third-party sites, products or services.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900">Your content</h2>
            <p className="mt-2">
              You are free to share the Rate Reality Card you generate. You are responsible for what you choose to publish about your own finances.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900">Changes and contact</h2>
            <p className="mt-2">
              We may update these terms from time to time. Questions? Email{" "}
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
