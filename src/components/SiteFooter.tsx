import Link from "next/link";
import { SITE_CONFIG } from "@/lib/monetization";

export default function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-slate-600 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <p className="font-semibold text-slate-900">{SITE_CONFIG.siteName}</p>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-slate-500">
            100% browser-only. Your numbers never leave your device. Results are estimates, not tax, legal or financial advice.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link href="/privacy" className="hover:text-emerald-700 hover:underline">
            Privacy Policy
          </Link>
          <Link href="/terms" className="hover:text-emerald-700 hover:underline">
            Terms of Use
          </Link>
          <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="hover:text-emerald-700 hover:underline">
            Contact
          </a>
        </nav>
      </div>
    </footer>
  );
}
