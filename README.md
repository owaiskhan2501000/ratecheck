# RateCheck

**Freelance Rate & "Am I Undercharging?" Reality Calculator** - 100% browser-only.

Finds your true minimum viable hourly rate after self-employment tax, unpaid admin/sales time, time off and overhead; shows how much you leave on the table per year; converts it into Day / Sprint / Project / Retainer quotes; and renders a shareable 1200x630 PNG "Rate Reality Card" with pure HTML5 canvas.

## Stack
Next.js 14.2.35 (App Router), React 18, TypeScript (strict), Tailwind CSS 3, `lucide-react`, `@vercel/analytics`.
No API routes, no database, no auth, no external AI calls. All math runs in the browser.

## Scripts
```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # tsc --noEmit
npm run lint
npm run build
npm start
```

## Deploy to Vercel
1. Push this folder to GitHub.
2. Import the repo at vercel.com/new (framework auto-detected as Next.js; no config needed).
3. Optional: set `NEXT_PUBLIC_SITE_URL` (e.g. `https://yourdomain.com`) in Project Settings -> Environment Variables. It drives canonical URLs, OpenGraph, sitemap, robots and the PNG watermark.
4. Enable **Web Analytics** in the Vercel project dashboard (the `<Analytics />` component is already installed).

## Structure
```
src/lib/rateEngine.ts     Pure calc engine, role presets, currency formatter, quotes, verdict copy
src/lib/monetization.ts   SITE_CONFIG + RECOMMENDED_TOOLS (edit links here)
src/lib/content.ts        6 SEO FAQs (also feed FAQPage JSON-LD)
src/lib/clipboard.ts      Clipboard helper with fallback
src/components/Calculator.tsx   Interactive inputs + live results
src/components/ShareCard.tsx    Canvas 1200x630 PNG generator
src/components/FaqAccordion.tsx, SiteFooter.tsx
src/app/layout.tsx        Metadata, OpenGraph/Twitter, JSON-LD, <Analytics />
src/app/page.tsx, privacy/, terms/, robots.ts, sitemap.ts
```

## The math
```
workingWeeks  = 52 - weeksOff
totalHours    = workingWeeks * hoursPerWeek
billableHours = totalHours * utilization
requiredGross = desiredNet / (1 - taxRate) + monthlyExpenses * 12
minimumRate   = requiredGross / billableHours
recommended   = minimumRate * 1.20
gapPerYear    = max(0, (minimumRate - currentRate) * billableHours)
effectiveWage = netAtCurrentRate / totalHours   (after tax, expenses, unpaid admin)
```
Tax is applied to profit (revenue minus expenses). Changing currency rescales money fields using approximate reference rates (not live FX).

## Placeholders to replace
- `RECOMMENDED_TOOLS[0]` links to `https://owaiskhan84.gumroad.com` (placeholder product).
- Wise / Wave links may be swapped for your affiliate links.

Estimates only; not tax or financial advice.
