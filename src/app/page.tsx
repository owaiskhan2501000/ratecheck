import { ExternalLink, ShieldCheck } from "lucide-react";
import Calculator from "@/components/Calculator";
import FaqAccordion from "@/components/FaqAccordion";
import SiteFooter from "@/components/SiteFooter";
import { FAQS } from "@/lib/content";
import { RECOMMENDED_TOOLS, SITE_CONFIG } from "@/lib/monetization";

export default function HomePage() {
  return (
    <>
      <header className="mx-auto w-full max-w-7xl px-4 pb-6 pt-8 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12.5l4.5 4.5L19 7" />
            </svg>
          </span>
          <span className="text-xl font-extrabold tracking-tight text-slate-900">{SITE_CONFIG.siteName}</span>
        </div>
        <h1 className="mt-6 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
          Am I undercharging? Find your <span className="text-emerald-600">true minimum freelance rate</span>.
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">
          Dividing your dream salary by 2,080 hours ignores self-employment taxes, unpaid admin and sales time, vacation and sick days, and software and
          hardware costs. RateCheck shows the real number, how much you are leaving on the table each year, and the day, project and retainer quotes
          that follow.
        </p>
        <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-800">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          100% browser-only. No signup, no uploads, no data stored.
        </p>
      </header>

      <main id="main-content">
        <Calculator />

        <section id="resources" aria-labelledby="resources-title" className="mx-auto mt-14 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="resources-title" className="text-2xl font-extrabold text-slate-900">
            Recommended Resources
          </h2>
          <p className="mt-1 max-w-3xl text-sm text-slate-600">
            Tools to help you send the new rate, get paid in the right currency and keep admin time low. Some links may be affiliate or promotional links.
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {RECOMMENDED_TOOLS.map((tool) => (
              <article key={tool.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="w-fit rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-slate-600">{tool.badge}</span>
                <h3 className="mt-3 text-base font-bold leading-snug text-slate-900">{tool.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{tool.description}</p>
                <a
                  href={tool.href}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2"
                >
                  {tool.cta}
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>
        </section>

        <section id="faq" aria-labelledby="faq-title" className="mx-auto mt-14 w-full max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 id="faq-title" className="text-2xl font-extrabold text-slate-900">
            Freelance Rate FAQ
          </h2>
          <p className="mt-1 text-sm text-slate-600">Straight answers on hourly rates, billable utilization, taxes and project pricing.</p>
          <div className="mt-4">
            <FaqAccordion faqs={FAQS} />
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
