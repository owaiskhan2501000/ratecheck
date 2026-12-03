/**
 * RateCheck calculation engine.
 *
 * Pure, deterministic TypeScript. No I/O, no randomness, no network.
 * Everything here runs in the visitor's browser (or at build time for SSR).
 *
 * Model
 * -----
 *   workingWeeks   = 52 - weeksOff
 *   totalHours     = workingWeeks * hoursPerWeek
 *   billableHours  = totalHours * utilization
 *   requiredGross  = desiredNet / (1 - taxRate) + annualExpenses
 *   minimumRate    = requiredGross / billableHours
 *   recommended    = minimumRate * 1.20
 *
 * "Take-home" is defined as what is left after business expenses AND tax,
 * with tax applied to profit (revenue minus expenses).
 */

/* ------------------------------------------------------------------ */
/* Currency                                                            */
/* ------------------------------------------------------------------ */

export type CurrencyCode = "USD" | "GBP" | "EUR" | "CAD" | "AUD" | "PKR";

export interface CurrencyInfo {
  code: CurrencyCode;
  symbol: string;
  label: string;
  /** Approximate units of this currency per 1 USD. Used ONLY to rescale presets and slider ranges. */
  scale: number;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyInfo> = {
  USD: { code: "USD", symbol: "$", label: "USD ($)", scale: 1 },
  GBP: { code: "GBP", symbol: "£", label: "GBP (£)", scale: 0.8 },
  EUR: { code: "EUR", symbol: "€", label: "EUR (€)", scale: 0.92 },
  CAD: { code: "CAD", symbol: "$", label: "CAD ($)", scale: 1.37 },
  AUD: { code: "AUD", symbol: "$", label: "AUD ($)", scale: 1.5 },
  PKR: { code: "PKR", symbol: "Rs", label: "PKR (Rs)", scale: 280 },
};

export const CURRENCY_LIST: CurrencyCode[] = ["USD", "GBP", "EUR", "CAD", "AUD", "PKR"];

const groupFormatter = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

/**
 * Formats an amount with the currency symbol, rounded to whole units.
 * Examples: $24,600 | -$24,600 | £1,200 | Rs 21,000
 */
export function formatMoney(amount: number, currency: CurrencyCode): string {
  const { symbol } = CURRENCIES[currency];
  const safe = Number.isFinite(amount) ? amount : 0;
  const rounded = Math.round(Math.abs(safe));
  const sign = safe < 0 && rounded !== 0 ? "-" : "";
  const space = symbol.length > 1 ? " " : "";
  return `${sign}${symbol}${space}${groupFormatter.format(rounded)}`;
}

/** Rounds to `digits` significant digits (float-noise safe). */
function roundSig(value: number, digits = 2): number {
  if (!Number.isFinite(value) || value === 0) return 0;
  return Number(value.toPrecision(digits));
}

/** Rounds a step to a "nice" 1 / 2 / 5 x 10^n value (minimum 1). */
function niceStep(x: number): number {
  if (!Number.isFinite(x) || x <= 1) return 1;
  const exp = Math.floor(Math.log10(x));
  const base = Math.pow(10, exp);
  const f = x / base;
  const nf = f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10;
  return Math.max(1, nf * base);
}

/* ------------------------------------------------------------------ */
/* Inputs                                                              */
/* ------------------------------------------------------------------ */

export interface RateInputs {
  /** Desired annual take-home income (net of tax and business expenses). */
  desiredNetIncome: number;
  /** What the freelancer charges per hour today. */
  currentRate: number;
  /** Share of working hours that are billable, 1-100. */
  utilizationPct: number;
  hoursPerWeek: number;
  /** Unpaid weeks off per year (vacation + sick + holidays). */
  weeksOff: number;
  /** Estimated effective tax rate on profit, 0-90. */
  taxRatePct: number;
  monthlyExpenses: number;
}

export type MoneyField = "desiredNetIncome" | "currentRate" | "monthlyExpenses";
const MONEY_FIELDS: MoneyField[] = ["desiredNetIncome", "currentRate", "monthlyExpenses"];

/** Defaults in USD. Shown on first page load so results appear instantly. */
export const DEFAULT_INPUTS: RateInputs = {
  desiredNetIncome: 70000,
  currentRate: 60,
  utilizationPct: 60,
  hoursPerWeek: 40,
  weeksOff: 4,
  taxRatePct: 25,
  monthlyExpenses: 300,
};

export interface RolePreset {
  id: string;
  label: string;
  /** Values in USD; rescaled for other currencies. */
  inputs: RateInputs;
}

export const ROLE_PRESETS: RolePreset[] = [
  {
    id: "software-engineer",
    label: "Software Engineer",
    inputs: {
      desiredNetIncome: 110000,
      currentRate: 75,
      utilizationPct: 65,
      hoursPerWeek: 40,
      weeksOff: 4,
      taxRatePct: 28,
      monthlyExpenses: 400,
    },
  },
  {
    id: "ui-ux-designer",
    label: "UI/UX Designer",
    inputs: {
      desiredNetIncome: 85000,
      currentRate: 55,
      utilizationPct: 60,
      hoursPerWeek: 40,
      weeksOff: 4,
      taxRatePct: 25,
      monthlyExpenses: 350,
    },
  },
  {
    id: "copywriter",
    label: "Copywriter",
    inputs: {
      desiredNetIncome: 65000,
      currentRate: 35,
      utilizationPct: 55,
      hoursPerWeek: 40,
      weeksOff: 4,
      taxRatePct: 22,
      monthlyExpenses: 250,
    },
  },
  {
    id: "video-editor",
    label: "Video Editor",
    inputs: {
      desiredNetIncome: 70000,
      currentRate: 40,
      utilizationPct: 60,
      hoursPerWeek: 45,
      weeksOff: 3,
      taxRatePct: 24,
      monthlyExpenses: 500,
    },
  },
  {
    id: "marketing-consultant",
    label: "Marketing Consultant",
    inputs: {
      desiredNetIncome: 100000,
      currentRate: 85,
      utilizationPct: 50,
      hoursPerWeek: 40,
      weeksOff: 5,
      taxRatePct: 28,
      monthlyExpenses: 450,
    },
  },
];

/** Converts USD-denominated inputs into another currency using approximate reference rates. */
export function convertInputs(inputs: RateInputs, from: CurrencyCode, to: CurrencyCode): RateInputs {
  if (from === to) return inputs;
  const ratio = CURRENCIES[to].scale / CURRENCIES[from].scale;
  const next: RateInputs = { ...inputs };
  for (const field of MONEY_FIELDS) {
    next[field] = roundSig(inputs[field] * ratio, 2);
  }
  return next;
}

export function presetInputs(preset: RolePreset, currency: CurrencyCode): RateInputs {
  return convertInputs(preset.inputs, "USD", currency);
}

export interface SliderRange {
  min: number;
  max: number;
  step: number;
}

export interface SliderRanges {
  desiredNetIncome: SliderRange;
  currentRate: SliderRange;
  monthlyExpenses: SliderRange;
}

/** Slider ranges scaled to the selected currency so PKR sliders are usable too. */
export function sliderRanges(currency: CurrencyCode): SliderRanges {
  const s = CURRENCIES[currency].scale;
  const build = (min: number, max: number, step: number): SliderRange => ({
    min: s === 1 ? min : roundSig(min * s, 2),
    max: s === 1 ? max : roundSig(max * s, 2),
    step: s === 1 ? step : niceStep(step * s),
  });
  return {
    desiredNetIncome: build(10000, 400000, 1000),
    currentRate: build(5, 500, 1),
    monthlyExpenses: build(0, 5000, 25),
  };
}

/* ------------------------------------------------------------------ */
/* Calculation                                                         */
/* ------------------------------------------------------------------ */

export const PROFIT_BUFFER = 0.2;
export const WEEKS_PER_YEAR = 52;

function clamp(value: number, min: number, max: number): number {
  const v = Number.isFinite(value) ? value : min;
  return Math.min(max, Math.max(min, v));
}

/** Guards the engine against NaN, negatives and divide-by-zero. */
export function sanitizeInputs(raw: RateInputs): RateInputs {
  return {
    desiredNetIncome: clamp(raw.desiredNetIncome, 0, 1e12),
    currentRate: clamp(raw.currentRate, 0, 1e9),
    utilizationPct: clamp(raw.utilizationPct, 1, 100),
    hoursPerWeek: clamp(raw.hoursPerWeek, 1, 112),
    weeksOff: clamp(raw.weeksOff, 0, 51),
    taxRatePct: clamp(raw.taxRatePct, 0, 90),
    monthlyExpenses: clamp(raw.monthlyExpenses, 0, 1e9),
  };
}

export type RateStatus = "critical" | "under" | "target" | "pro";

export interface BreakdownSlice {
  amount: number;
  /** Share (0-100) of the full revenue-potential bar. */
  pct: number;
}

export interface RateResult {
  workingWeeks: number;
  totalHoursPerYear: number;
  billableHoursPerYear: number;
  unpaidHoursPerYear: number;
  annualExpenses: number;
  /** Gross revenue required to reach the desired take-home. */
  requiredGross: number;
  minimumRate: number;
  recommendedRate: number;
  currentRate: number;
  /** currentRate / minimumRate (Infinity-safe). */
  ratio: number;
  /** Math.max(0, (minimumRate - currentRate) * billableHours) */
  gapPerYear: number;
  /** Math.max(0, (currentRate - minimumRate) * billableHours) */
  surplusPerYear: number;
  currentGross: number;
  /** Take-home at the current rate (can be negative). */
  currentNet: number;
  /** Take-home per TOTAL hour worked (billable + unpaid). */
  effectiveHourlyWage: number;
  status: RateStatus;
  breakdown: {
    net: BreakdownSlice;
    tax: BreakdownSlice;
    expenses: BreakdownSlice;
    admin: BreakdownSlice;
    total: number;
  };
}

export function calculate(raw: RateInputs): RateResult {
  const i = sanitizeInputs(raw);

  const workingWeeks = WEEKS_PER_YEAR - i.weeksOff;
  const totalHoursPerYear = workingWeeks * i.hoursPerWeek;
  const billableHoursPerYear = totalHoursPerYear * (i.utilizationPct / 100);
  const unpaidHoursPerYear = totalHoursPerYear - billableHoursPerYear;
  const annualExpenses = i.monthlyExpenses * 12;
  const taxRate = i.taxRatePct / 100;

  const requiredGross = i.desiredNetIncome / (1 - taxRate) + annualExpenses;
  const minimumRate = requiredGross / billableHoursPerYear;
  const recommendedRate = minimumRate * (1 + PROFIT_BUFFER);

  const delta = (minimumRate - i.currentRate) * billableHoursPerYear;
  const gapPerYear = Math.max(0, delta);
  const surplusPerYear = Math.max(0, -delta);

  const currentGross = i.currentRate * billableHoursPerYear;
  const profit = currentGross - annualExpenses;
  const currentTax = Math.max(0, profit) * taxRate;
  const currentNet = profit - currentTax;
  const effectiveHourlyWage = currentNet / totalHoursPerYear;

  const ratio = minimumRate > 0 ? i.currentRate / minimumRate : i.currentRate > 0 ? Infinity : 1;
  const status: RateStatus =
    ratio < 0.8 ? "critical" : ratio < 1 ? "under" : ratio < 1 + PROFIT_BUFFER ? "target" : "pro";

  // "Where every dollar goes" at the CURRENT rate. The bar represents the revenue
  // potential if every hour worked were billed; unpaid admin time is the slice that never gets billed.
  const adminAmount = i.currentRate * unpaidHoursPerYear;
  const expensesShown = Math.min(annualExpenses, currentGross);
  const profitShown = Math.max(0, currentGross - annualExpenses);
  const taxShown = profitShown * taxRate;
  const netShown = profitShown - taxShown;
  const barTotal = currentGross + adminAmount;
  const pct = (n: number): number => (barTotal > 0 ? (n / barTotal) * 100 : 0);

  return {
    workingWeeks,
    totalHoursPerYear,
    billableHoursPerYear,
    unpaidHoursPerYear,
    annualExpenses,
    requiredGross,
    minimumRate,
    recommendedRate,
    currentRate: i.currentRate,
    ratio,
    gapPerYear,
    surplusPerYear,
    currentGross,
    currentNet,
    effectiveHourlyWage,
    status,
    breakdown: {
      net: { amount: netShown, pct: pct(netShown) },
      tax: { amount: taxShown, pct: pct(taxShown) },
      expenses: { amount: expensesShown, pct: pct(expensesShown) },
      admin: { amount: adminAmount, pct: pct(adminAmount) },
      total: barTotal,
    },
  };
}

/* ------------------------------------------------------------------ */
/* Quotes                                                              */
/* ------------------------------------------------------------------ */

export interface Quote {
  id: "day" | "sprint" | "project" | "retainer";
  title: string;
  total: number;
  detail: string;
  /** Plain-text version for the clipboard. */
  copyText: string;
}

export const RETAINER_HOURS_PER_WEEK = 20;
export const RETAINER_DISCOUNT = 0.1;
export const PROJECT_BUFFER = 0.2;

/**
 * Builds the four quotes from the Recommended Rate. The rate is rounded to
 * whole currency units first so the visible math (hours x rate) always matches the total.
 */
export function buildQuotes(result: RateResult, currency: CurrencyCode): Quote[] {
  const rate = Math.round(result.recommendedRate);
  const rateText = `${formatMoney(rate, currency)}/hr`;

  const dayTotal = rate * 8;
  const sprintTotal = rate * 32;
  const projectHours = Math.round(40 * (1 + PROJECT_BUFFER));
  const projectTotal = rate * projectHours;
  const retainerHours = Math.round((RETAINER_HOURS_PER_WEEK * WEEKS_PER_YEAR) / 12);
  const retainerTotal = Math.round(rate * retainerHours * (1 - RETAINER_DISCOUNT));

  return [
    {
      id: "day",
      title: "Day Rate",
      total: dayTotal,
      detail: `8 billable hours x ${rateText}`,
      copyText: `Day rate: ${formatMoney(dayTotal, currency)} (8 billable hours at ${rateText}).`,
    },
    {
      id: "sprint",
      title: "1-Week Sprint",
      total: sprintTotal,
      detail: `32 billable hours x ${rateText}`,
      copyText: `1-week sprint: ${formatMoney(sprintTotal, currency)} (32 billable hours at ${rateText}).`,
    },
    {
      id: "project",
      title: "Fixed Project Quote",
      total: projectTotal,
      detail: `40 hrs + 20% scope-creep buffer = ${projectHours} hrs x ${rateText}`,
      copyText: `Fixed project quote: ${formatMoney(projectTotal, currency)} (40 estimated hours + 20% scope buffer = ${projectHours} hours at ${rateText}).`,
    },
    {
      id: "retainer",
      title: "Monthly Retainer",
      total: retainerTotal,
      detail: `${RETAINER_HOURS_PER_WEEK} hrs/week (~${retainerHours} hrs/mo) with 10% loyalty discount`,
      copyText: `Monthly retainer: ${formatMoney(retainerTotal, currency)}/month (${RETAINER_HOURS_PER_WEEK} hours/week, about ${retainerHours} hours/month at ${rateText}, minus a 10% loyalty discount).`,
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Verdict copy (Polite vs Brutal)                                     */
/* ------------------------------------------------------------------ */

export type ToneMode = "polite" | "brutal";

export interface Verdict {
  status: RateStatus;
  /** Short badge text, also used on the PNG card. */
  badge: string;
  headline: string;
  subline: string;
  /** Giant figure on the PNG card, e.g. "-$24,600". */
  cardFigure: string;
  /** Text next to the figure, e.g. "/ YEAR LOST". */
  cardFigureSuffix: string;
  /** Two short lines for the PNG card. */
  quote: [string, string];
  shareText: string;
}

const QUOTES: Record<ToneMode, Record<RateStatus, [string, string]>> = {
  brutal: {
    critical: ["Dividing salary by 2,080 hours is how", "freelancers end up paying clients to work."],
    under: ["Almost paying yourself, until taxes, admin", "days and software eat what is left."],
    target: ["You hit the number. Zero buffer for scope", "creep, late invoices or a sick week."],
    pro: ["Priced for the real world: taxes, admin,", "downtime and all. Keep charging it."],
  },
  polite: {
    critical: ["A modest rate increase is the fastest", "raise a freelancer can give themselves."],
    under: ["You are close. A small rate bump closes the", "gap to a sustainable freelance income."],
    target: ["Your rate covers your goals. A small buffer", "would protect you from scope creep."],
    pro: ["Your pricing covers taxes, admin time and", "overhead with room to spare. Well done."],
  },
};

const BADGES: Record<RateStatus, string> = {
  critical: "UNDERCHARGING ALERT",
  under: "UNDERCHARGING ALERT",
  target: "ON TARGET, NO BUFFER",
  pro: "PRICING LIKE A PRO",
};

export function buildVerdict(
  result: RateResult,
  currency: CurrencyCode,
  mode: ToneMode,
  siteUrlText: string,
): Verdict {
  const m = (n: number): string => formatMoney(n, currency);
  const gap = m(result.gapPerYear);
  const surplus = m(result.surplusPerYear);
  const minRate = `${m(result.minimumRate)}/hr`;
  const recRate = `${m(result.recommendedRate)}/hr`;
  const curRate = `${m(result.currentRate)}/hr`;
  const eff = `${m(result.effectiveHourlyWage)}/hr`;
  const { status } = result;
  const undercharging = status === "critical" || status === "under";

  let headline: string;
  let subline: string;

  if (undercharging) {
    if (mode === "brutal") {
      headline = `You are leaving ${gap}/year on the table`;
      subline =
        status === "critical"
          ? `Your ${curRate} rate actually pays you ${eff} once tax, expenses and unpaid admin hours are counted. You need at least ${minRate}. This is a very expensive hobby.`
          : `Your ${curRate} rate actually pays you ${eff} after tax, expenses and unpaid admin hours. You need at least ${minRate}, so you are close but still subsidizing your clients.`;
    } else {
      headline = `There is about ${gap}/year of room to grow`;
      subline = `After tax, expenses and unpaid admin time, your ${curRate} rate works out to ${eff}. To reach your take-home goal you need ${minRate}; ${recRate} adds a healthy buffer.`;
    }
  } else if (status === "target") {
    headline = `Solid pricing — you are beating your target by ${surplus}/yr`;
    subline =
      mode === "brutal"
        ? `You clear the minimum of ${minRate}, but with no buffer. One scope-creeping client or a late invoice and you are underwater. Aim for ${recRate}.`
        : `You cover the minimum of ${minRate}. Moving toward ${recRate} would add a buffer for scope creep and slow months.`;
  } else {
    headline = `Solid pricing — you are beating your target by ${surplus}/yr`;
    subline =
      mode === "brutal"
        ? `You are above the recommended ${recRate}. Your effective wage is ${eff}. Now stop apologizing for your invoices.`
        : `You are above the recommended ${recRate}, and your effective wage works out to ${eff}. Keep it up and review your rate yearly.`;
  }

  const cardFigure = undercharging ? `-${gap}` : `+${surplus}`;
  const cardFigureSuffix = undercharging ? "/ YEAR LOST" : "/ YEAR AHEAD";

  const shareText = undercharging
    ? `I just ran my freelance rate through RateCheck. I charge ${curRate} but need at least ${minRate} to hit my take-home goal, which is ${gap}/year left on the table. How much are you really leaving behind? ${siteUrlText}`
    : `I just ran my freelance rate through RateCheck. I charge ${curRate} against a true minimum of ${minRate}, beating my target by ${surplus}/year. Check your real rate free: ${siteUrlText}`;

  return {
    status,
    badge: BADGES[status],
    headline,
    subline,
    cardFigure,
    cardFigureSuffix,
    quote: QUOTES[mode][status],
    shareText,
  };
}
