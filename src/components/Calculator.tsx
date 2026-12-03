"use client";

import { useCallback, useId, useMemo, useState } from "react";
import { AlertTriangle, Check, Copy, Flame, Smile, TrendingUp } from "lucide-react";
import {
  CURRENCIES,
  CURRENCY_LIST,
  DEFAULT_INPUTS,
  ROLE_PRESETS,
  buildQuotes,
  buildVerdict,
  calculate,
  convertInputs,
  formatMoney,
  presetInputs,
  sliderRanges,
  type CurrencyCode,
  type RateInputs,
  type RateStatus,
  type ToneMode,
} from "@/lib/rateEngine";
import { SITE_CONFIG } from "@/lib/monetization";
import { copyText } from "@/lib/clipboard";
import ShareCard from "@/components/ShareCard";

/* ------------------------------------------------------------------ */
/* Small inputs                                                        */
/* ------------------------------------------------------------------ */

interface SliderFieldProps {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  prefix?: string;
  suffix?: string;
  /** Hard lower bound for typed values. */
  floor: number;
  /** Hard upper bound for typed values. */
  ceiling: number;
}

function SliderField({ label, hint, value, min, max, step, onChange, prefix, suffix, floor, ceiling }: SliderFieldProps) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);

  const fill = max > min ? Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100)) : 0;

  const commitTyped = (text: string) => {
    setDraft(text);
    if (text.trim() === "") return;
    const n = Number(text);
    if (Number.isFinite(n)) onChange(Math.min(ceiling, Math.max(floor, n)));
  };

  return (
    <div className="py-3">
      <div className="flex items-start justify-between gap-3">
        <label htmlFor={`${id}-num`} className="min-w-0 text-sm font-semibold leading-snug text-slate-800">
          {label}
        </label>
        <div className="flex shrink-0 items-center overflow-hidden rounded-lg border border-slate-300 bg-white focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-600/20">
          {prefix && <span className="select-none pl-2.5 text-sm text-slate-500">{prefix}</span>}
          <input
            id={`${id}-num`}
            type="number"
            inputMode="decimal"
            className="rc-number w-28 bg-transparent px-2 py-1.5 text-right text-sm font-semibold text-slate-900 focus:outline-none"
            value={draft ?? String(value)}
            min={floor}
            max={ceiling}
            step={step}
            onChange={(e) => commitTyped(e.target.value)}
            onBlur={() => setDraft(null)}
          />
          {suffix && <span className="select-none pr-2.5 text-sm text-slate-500">{suffix}</span>}
        </div>
      </div>
      <input
        type="range"
        aria-label={label}
        className="rc-slider mt-2"
        style={{ ["--fill" as string]: `${fill}%` }}
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, value))}
        onChange={(e) => {
          setDraft(null);
          onChange(Number(e.target.value));
        }}
      />
      {hint && <p className="mt-1 text-xs leading-relaxed text-slate-500">{hint}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Status styling                                                      */
/* ------------------------------------------------------------------ */

const STATUS_STYLES: Record<RateStatus, { wrap: string; badge: string; figure: string; icon: "alert" | "ok" }> = {
  critical: {
    wrap: "border-rose-200 bg-rose-50",
    badge: "bg-rose-600 text-white",
    figure: "text-rose-700",
    icon: "alert",
  },
  under: {
    wrap: "border-amber-200 bg-amber-50",
    badge: "bg-amber-500 text-white",
    figure: "text-amber-700",
    icon: "alert",
  },
  target: {
    wrap: "border-emerald-200 bg-emerald-50",
    badge: "bg-emerald-600 text-white",
    figure: "text-emerald-700",
    icon: "ok",
  },
  pro: {
    wrap: "border-emerald-200 bg-emerald-50",
    badge: "bg-emerald-600 text-white",
    figure: "text-emerald-700",
    icon: "ok",
  },
};

/* ------------------------------------------------------------------ */
/* Calculator                                                          */
/* ------------------------------------------------------------------ */

export default function Calculator() {
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [inputs, setInputs] = useState<RateInputs>(DEFAULT_INPUTS);
  const [mode, setMode] = useState<ToneMode>("brutal");
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [copiedQuote, setCopiedQuote] = useState<string | null>(null);

  const result = useMemo(() => calculate(inputs), [inputs]);
  const verdict = useMemo(
    () => buildVerdict(result, currency, mode, SITE_CONFIG.siteUrl),
    [result, currency, mode],
  );
  const quotes = useMemo(() => buildQuotes(result, currency), [result, currency]);
  const ranges = useMemo(() => sliderRanges(currency), [currency]);

  const money = useCallback((n: number) => formatMoney(n, currency), [currency]);
  const symbol = CURRENCIES[currency].symbol;
  const style = STATUS_STYLES[verdict.status];

  const update = useCallback(<K extends keyof RateInputs>(key: K, value: RateInputs[K]) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
    setActivePreset(null);
  }, []);

  const handleCurrency = (next: CurrencyCode) => {
    if (next === currency) return;
    setInputs((prev) => convertInputs(prev, currency, next));
    setCurrency(next);
  };

  const handlePreset = (id: string) => {
    const preset = ROLE_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setInputs(presetInputs(preset, currency));
    setActivePreset(id);
  };

  const handleCopyQuote = async (id: string, text: string) => {
    const ok = await copyText(text);
    if (!ok) return;
    setCopiedQuote(id);
    window.setTimeout(() => setCopiedQuote((cur) => (cur === id ? null : cur)), 2000);
  };

  const { breakdown } = result;
  const slices = [
    { key: "net", label: "Net Take-Home", color: "bg-emerald-500", dot: "bg-emerald-500", data: breakdown.net },
    { key: "tax", label: "Taxes", color: "bg-rose-500", dot: "bg-rose-500", data: breakdown.tax },
    { key: "exp", label: "Business Expenses", color: "bg-amber-400", dot: "bg-amber-400", data: breakdown.expenses },
    { key: "admin", label: "Unpaid Admin Time", color: "bg-slate-300", dot: "bg-slate-300", data: breakdown.admin },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-4 sm:px-6 lg:px-8">
      {/* Role presets */}
      <section id="role-presets" aria-labelledby="presets-title" className="mb-6">
        <h2 id="presets-title" className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
          Quick-fill by role
        </h2>
        <div className="flex flex-wrap gap-2">
          {ROLE_PRESETS.map((p) => {
            const active = activePreset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handlePreset(p.id)}
                aria-pressed={active}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 ${
                  active
                    ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:border-emerald-500 hover:text-emerald-700"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
        {/* LEFT: inputs */}
        <section id="calculator-inputs" aria-labelledby="inputs-title" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="inputs-title" className="text-lg font-bold text-slate-900">
              Your numbers
            </h2>
            <div className="flex items-center gap-2">
              <label htmlFor="currency-select" className="text-sm font-medium text-slate-600">
                Currency
              </label>
              <select
                id="currency-select"
                value={currency}
                onChange={(e) => handleCurrency(e.target.value as CurrencyCode)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              >
                {CURRENCY_LIST.map((c) => (
                  <option key={c} value={c}>
                    {CURRENCIES[c].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Tone toggle */}
          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div className="min-w-0">
              <p id="tone-label" className="text-sm font-semibold text-slate-800">
                {mode === "brutal" ? "Brutal Reality Mode" : "Polite Mode"}
              </p>
              <p className="text-xs text-slate-500">Changes the verdict copy and the PNG card tone.</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Smile className={`h-4 w-4 ${mode === "polite" ? "text-emerald-600" : "text-slate-400"}`} aria-hidden="true" />
              <button
                type="button"
                role="switch"
                aria-checked={mode === "brutal"}
                aria-labelledby="tone-label"
                id="tone-toggle"
                onClick={() => setMode((m) => (m === "brutal" ? "polite" : "brutal"))}
                className={`relative inline-flex h-7 w-12 items-center rounded-full transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 ${
                  mode === "brutal" ? "bg-rose-600" : "bg-emerald-600"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    mode === "brutal" ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
              <Flame className={`h-4 w-4 ${mode === "brutal" ? "text-rose-600" : "text-slate-400"}`} aria-hidden="true" />
            </div>
          </div>

          <div className="mt-2 divide-y divide-slate-100">
            <SliderField
              label="Desired Annual Take-Home Income"
              hint="Net, after tax and business expenses."
              value={inputs.desiredNetIncome}
              {...ranges.desiredNetIncome}
              floor={0}
              ceiling={1e9}
              prefix={symbol}
              onChange={(v) => update("desiredNetIncome", v)}
            />
            <SliderField
              label="Current Hourly Rate"
              hint="What you charge clients today."
              value={inputs.currentRate}
              {...ranges.currentRate}
              floor={0}
              ceiling={1e7}
              prefix={symbol}
              onChange={(v) => update("currentRate", v)}
            />
            <SliderField
              label="Billable Utilization"
              hint="Default 60%: the other 40% goes to sales, emails, invoicing and learning."
              value={inputs.utilizationPct}
              min={10}
              max={100}
              step={1}
              floor={1}
              ceiling={100}
              suffix="%"
              onChange={(v) => update("utilizationPct", v)}
            />
            <SliderField
              label="Working Hours per Week"
              value={inputs.hoursPerWeek}
              min={5}
              max={80}
              step={1}
              floor={1}
              ceiling={112}
              suffix="hrs"
              onChange={(v) => update("hoursPerWeek", v)}
            />
            <SliderField
              label="Unpaid Weeks Off per Year"
              hint="Vacation + sick days + public holidays."
              value={inputs.weeksOff}
              min={0}
              max={20}
              step={1}
              floor={0}
              ceiling={51}
              suffix="wks"
              onChange={(v) => update("weeksOff", v)}
            />
            <SliderField
              label="Estimated Tax Rate"
              hint="Include self-employment tax. Applied to profit after expenses."
              value={inputs.taxRatePct}
              min={0}
              max={50}
              step={1}
              floor={0}
              ceiling={90}
              suffix="%"
              onChange={(v) => update("taxRatePct", v)}
            />
            <SliderField
              label="Monthly Business Expenses"
              hint="Software, laptop, internet, health insurance, coworking."
              value={inputs.monthlyExpenses}
              {...ranges.monthlyExpenses}
              floor={0}
              ceiling={1e8}
              prefix={symbol}
              onChange={(v) => update("monthlyExpenses", v)}
            />
          </div>

          <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">
            You work {result.workingWeeks} weeks and {Math.round(result.totalHoursPerYear).toLocaleString("en-US")} hours a year, but
            only about {Math.round(result.billableHoursPerYear).toLocaleString("en-US")} of them are billable. Estimates only; not tax or financial
            advice.
          </p>
        </section>

        {/* RIGHT: sticky live results */}
        <div className="rc-scroll space-y-6 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto lg:pr-1">
          {/* Hero verdict */}
          <section
            id="verdict-banner"
            aria-labelledby="verdict-title"
            aria-live="polite"
            className={`rounded-2xl border p-5 shadow-sm ${style.wrap}`}
          >
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wide ${style.badge}`}>
                {style.icon === "alert" ? (
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {verdict.badge}
              </span>
            </div>
            <h2 id="verdict-title" className={`mt-3 text-2xl font-extrabold leading-tight sm:text-3xl ${style.figure}`}>
              {verdict.headline}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{verdict.subline}</p>

            <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-500">True Minimum</dt>
                <dd className="mt-1 text-xl font-extrabold text-slate-900">
                  {money(result.minimumRate)}
                  <span className="text-xs font-semibold text-slate-500">/hr</span>
                </dd>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-white p-3 ring-1 ring-emerald-100">
                <dt className="text-[11px] font-bold uppercase tracking-wide text-emerald-700">Recommended</dt>
                <dd className="mt-1 text-xl font-extrabold text-emerald-700">
                  {money(result.recommendedRate)}
                  <span className="text-xs font-semibold text-emerald-700/70">/hr</span>
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Current Rate</dt>
                <dd className="mt-1 text-xl font-extrabold text-slate-900">
                  {money(result.currentRate)}
                  <span className="text-xs font-semibold text-slate-500">/hr</span>
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Real Hourly Wage</dt>
                <dd className={`mt-1 text-xl font-extrabold ${result.effectiveHourlyWage < 0 ? "text-rose-700" : "text-slate-900"}`}>
                  {money(result.effectiveHourlyWage)}
                  <span className="text-xs font-semibold text-slate-500">/hr</span>
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              <strong className="font-semibold">Real Hourly Wage</strong> is what your current rate pays you per total hour worked after tax, expenses and
              unpaid admin time.{" "}
              {result.gapPerYear > 0
                ? `Annual gap: ${money(result.gapPerYear)}.`
                : `Annual surplus over your target: ${money(result.surplusPerYear)}.`}
            </p>
          </section>

          {/* Breakdown */}
          <section id="breakdown" aria-labelledby="breakdown-title" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 id="breakdown-title" className="text-lg font-bold text-slate-900">
              Where Every Dollar Goes
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Every hour you work, valued at your current rate ({money(result.currentRate)}/hr), split by where it ends up.
            </p>
            <div
              role="img"
              aria-label={slices.map((s) => `${s.label} ${s.data.pct.toFixed(0)} percent`).join(", ")}
              className="mt-4 flex h-8 w-full overflow-hidden rounded-full bg-slate-100"
            >
              {slices.map((s) =>
                s.data.pct > 0 ? (
                  <div
                    key={s.key}
                    className={`${s.color} h-full transition-all duration-300`}
                    style={{ width: `${s.data.pct}%` }}
                    title={`${s.label}: ${s.data.pct.toFixed(1)}%`}
                  />
                ) : null,
              )}
            </div>
            <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {slices.map((s) => (
                <li key={s.key} className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-sm">
                  <span className="flex min-w-0 items-center gap-2 text-slate-700">
                    <span className={`h-3 w-3 shrink-0 rounded-full ${s.dot}`} aria-hidden="true" />
                    <span className="truncate">{s.label}</span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="font-bold text-slate-900">{s.data.pct.toFixed(0)}%</span>
                    <span className="ml-1.5 text-xs text-slate-500">{money(s.data.amount)}/yr</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              Unpaid admin time is the {Math.round(result.unpaidHoursPerYear).toLocaleString("en-US")} hours a year you work but cannot invoice.
            </p>
          </section>

          <ShareCard result={result} verdict={verdict} currency={currency} />
        </div>
      </div>

      {/* Quotes */}
      <section id="quotes" aria-labelledby="quotes-title" className="mt-10">
        <h2 id="quotes-title" className="text-2xl font-extrabold text-slate-900">
          Instant Project &amp; Retainer Quotes
        </h2>
        <p className="mt-1 max-w-3xl text-sm text-slate-600">
          Built from your Recommended Rate of {money(result.recommendedRate)}/hr, so every quote already covers taxes, admin time and a profit buffer.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {quotes.map((q) => {
            const copied = copiedQuote === q.id;
            return (
              <article key={q.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">{q.title}</h3>
                <p className="mt-2 text-3xl font-extrabold text-emerald-700">
                  {money(q.total)}
                  {q.id === "retainer" && <span className="text-sm font-semibold text-slate-500">/mo</span>}
                </p>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{q.detail}</p>
                <button
                  type="button"
                  onClick={() => handleCopyQuote(q.id, q.copyText)}
                  className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                >
                  {copied ? <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                  {copied ? "Copied!" : "Copy quote"}
                </button>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
