"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { formatMoney, type CurrencyCode, type RateResult, type RateStatus, type Verdict } from "@/lib/rateEngine";
import { siteHost } from "@/lib/monetization";
import { copyText } from "@/lib/clipboard";

export const CARD_WIDTH = 1200;
export const CARD_HEIGHT = 630;

const FONT_STACK = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

const ACCENTS: Record<RateStatus, string> = {
  critical: "#f43f5e",
  under: "#f59e0b",
  target: "#10b981",
  pro: "#10b981",
};

type Ctx = CanvasRenderingContext2D;

function font(weight: number | string, size: number, style = ""): string {
  return `${style ? style + " " : ""}${weight} ${size}px ${FONT_STACK}`;
}

function roundRectPath(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/** Returns the largest font size (<= start) at which `text` fits in `maxWidth`. */
function fitSize(ctx: Ctx, text: string, weight: number, start: number, min: number, maxWidth: number): number {
  let size = start;
  while (size > min) {
    ctx.font = font(weight, size);
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 2;
  }
  return size;
}

function drawBackground(ctx: Ctx, accent: string): void {
  ctx.fillStyle = "#0b1120";
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // subtle grid
  ctx.strokeStyle = "rgba(148, 163, 184, 0.07)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= CARD_WIDTH; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, CARD_HEIGHT);
    ctx.stroke();
  }
  for (let y = 0; y <= CARD_HEIGHT; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(CARD_WIDTH, y + 0.5);
    ctx.stroke();
  }

  // accent glow, top right
  const glow = ctx.createRadialGradient(1060, -20, 0, 1060, -20, 560);
  glow.addColorStop(0, accent + "38");
  glow.addColorStop(1, accent + "00");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // outer frame
  ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
  ctx.lineWidth = 2;
  roundRectPath(ctx, 12, 12, CARD_WIDTH - 24, CARD_HEIGHT - 24, 24);
  ctx.stroke();
}

function drawLogo(ctx: Ctx): void {
  const x = 56;
  const y = 48;
  ctx.fillStyle = "#10b981";
  roundRectPath(ctx, x, y, 44, 44, 11);
  ctx.fill();

  // check mark
  ctx.strokeStyle = "#04251a";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(x + 11, y + 23);
  ctx.lineTo(x + 19, y + 31);
  ctx.lineTo(x + 33, y + 14);
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.font = font(800, 32);
  ctx.fillText("RateCheck", x + 58, y + 23);
}

function drawBadge(ctx: Ctx, text: string, accent: string): void {
  ctx.font = font(800, 20);
  const padX = 24;
  const h = 46;
  const w = ctx.measureText(text).width + padX * 2 + 20;
  const x = CARD_WIDTH - 56 - w;
  const y = 49;

  ctx.fillStyle = accent + "26";
  roundRectPath(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  roundRectPath(ctx, x, y, w, h, h / 2);
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(x + padX - 2, y + h / 2, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(text, x + padX + 14, y + h / 2 + 1);
}

function drawGap(ctx: Ctx, verdict: Verdict, accent: string, undercharging: boolean): void {
  const left = 56;
  const maxTotal = CARD_WIDTH - 112;

  ctx.font = font(700, 36);
  const suffix = verdict.cardFigureSuffix;
  const suffixWidth = ctx.measureText(suffix).width;
  const gap = 20;

  const size = fitSize(ctx, verdict.cardFigure, 900, 132, 56, maxTotal - suffixWidth - gap);
  ctx.font = font(900, size);
  const figureWidth = ctx.measureText(verdict.cardFigure).width;

  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  const baseline = 240;
  ctx.fillStyle = accent;
  ctx.fillText(verdict.cardFigure, left, baseline);

  ctx.font = font(700, 36);
  ctx.fillStyle = "#e2e8f0";
  ctx.fillText(suffix, left + figureWidth + gap, baseline);

  ctx.font = font(500, 21);
  ctx.fillStyle = "#94a3b8";
  ctx.fillText(
    undercharging
      ? "Gap between what you charge and what you need to hit your take-home goal"
      : "Extra income beyond what you need to hit your take-home goal",
    left,
    baseline + 42,
  );
}

interface StatBox {
  label: string;
  rate: number;
  color: string;
  border: string;
  fill: string;
}

function drawBoxes(ctx: Ctx, result: RateResult, currency: CurrencyCode, accent: string): void {
  const boxes: StatBox[] = [
    { label: "CURRENT RATE", rate: result.currentRate, color: accent, border: accent, fill: accent + "14" },
    {
      label: "TRUE MINIMUM RATE",
      rate: result.minimumRate,
      color: "#ffffff",
      border: "rgba(148,163,184,0.35)",
      fill: "rgba(15,23,42,0.75)",
    },
    {
      label: "RECOMMENDED RATE",
      rate: result.recommendedRate,
      color: "#34d399",
      border: "rgba(16,185,129,0.55)",
      fill: "rgba(16,185,129,0.10)",
    },
  ];

  const margin = 56;
  const gapX = 24;
  const boxW = (CARD_WIDTH - margin * 2 - gapX * 2) / 3;
  const boxH = 124;
  const y = 334;

  boxes.forEach((box, idx) => {
    const x = margin + idx * (boxW + gapX);
    ctx.fillStyle = box.fill;
    roundRectPath(ctx, x, y, boxW, boxH, 18);
    ctx.fill();
    ctx.strokeStyle = box.border;
    ctx.lineWidth = 2;
    roundRectPath(ctx, x, y, boxW, boxH, 18);
    ctx.stroke();

    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.font = font(700, 16);
    ctx.fillStyle = "#94a3b8";
    ctx.fillText(box.label, x + 26, y + 38);

    const value = formatMoney(box.rate, currency);
    const unit = "/hr";
    const innerW = boxW - 72;
    let size = 54;
    while (size > 24) {
      ctx.font = font(800, size);
      const vw = ctx.measureText(value).width;
      ctx.font = font(600, Math.round(size * 0.45));
      const uw = ctx.measureText(unit).width;
      if (vw + uw + 8 <= innerW) break;
      size -= 2;
    }
    ctx.font = font(800, size);
    const valueWidth = ctx.measureText(value).width;
    ctx.fillStyle = box.color;
    ctx.fillText(value, x + 26, y + 98);
    ctx.font = font(600, Math.round(size * 0.45));
    ctx.fillStyle = "#94a3b8";
    ctx.fillText(unit, x + 26 + valueWidth + 8, y + 98);
  });
}

function drawQuote(ctx: Ctx, verdict: Verdict, accent: string): void {
  ctx.fillStyle = accent;
  roundRectPath(ctx, 56, 490, 5, 62, 3);
  ctx.fill();

  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillStyle = "#cbd5e1";
  const lines = verdict.quote;
  lines.forEach((line, i) => {
    const size = fitSize(ctx, line, 600, 27, 16, CARD_WIDTH - 56 - 84);
    ctx.font = font(600, size, "italic");
    ctx.fillText(line, 82, 519 + i * 36);
  });
}

function drawFooter(ctx: Ctx): void {
  ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(56, 574.5);
  ctx.lineTo(CARD_WIDTH - 56, 574.5);
  ctx.stroke();

  ctx.textBaseline = "alphabetic";
  const watermark = "Check your real rate free at " + siteHost();
  ctx.textAlign = "left";
  ctx.font = font(700, 20);
  ctx.fillStyle = "#e2e8f0";
  ctx.fillText(watermark, 56, 606);

  ctx.textAlign = "right";
  ctx.font = font(500, 17);
  ctx.fillStyle = "#94a3b8";
  ctx.fillText("100% browser-only. Zero data uploaded.", CARD_WIDTH - 56, 606);
  ctx.textAlign = "left";
}

/** Renders the full 1200x630 Rate Reality Card onto the given canvas. */
export function drawRealityCard(
  canvas: HTMLCanvasElement,
  result: RateResult,
  verdict: Verdict,
  currency: CurrencyCode,
): void {
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const accent = ACCENTS[result.status];
  drawBackground(ctx, accent);
  drawLogo(ctx);
  drawBadge(ctx, verdict.badge, accent);
  drawGap(ctx, verdict, accent, result.status === "critical" || result.status === "under");
  drawBoxes(ctx, result, currency, accent);
  drawQuote(ctx, verdict, accent);
  drawFooter(ctx);
}

interface ShareCardProps {
  result: RateResult;
  verdict: Verdict;
  currency: CurrencyCode;
}

export default function ShareCard({ result, verdict, currency }: ShareCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [downloadFailed, setDownloadFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawRealityCard(canvas, result, verdict, currency);
  }, [result, verdict, currency]);

  const handleDownload = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawRealityCard(canvas, result, verdict, currency);
    canvas.toBlob((blob) => {
      if (!blob) {
        setDownloadFailed(true);
        return;
      }
      setDownloadFailed(false);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "ratecheck-rate-reality-card.png";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  }, [result, verdict, currency]);

  const handleCopy = useCallback(async () => {
    const ok = await copyText(verdict.shareText);
    setCopied(ok);
    setCopyFailed(!ok);
    window.setTimeout(() => {
      setCopied(false);
      setCopyFailed(false);
    }, 2200);
  }, [verdict.shareText]);

  return (
    <section id="share-card" aria-labelledby="share-card-title" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 id="share-card-title" className="text-lg font-bold text-slate-900">
        Your Rate Reality Card
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        A 1200x630 image sized for Reddit, LinkedIn and X. Generated in your browser; nothing is uploaded.
      </p>

      <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-[#0b1120]">
        <canvas
          ref={canvasRef}
          width={CARD_WIDTH}
          height={CARD_HEIGHT}
          role="img"
          aria-label={`Rate Reality Card: ${verdict.badge}. ${verdict.cardFigure} ${verdict.cardFigureSuffix}.`}
          className="block h-auto w-full"
        />
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          id="download-card-button"
          onClick={handleDownload}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Download PNG Reality Card
        </button>
        <button
          type="button"
          id="copy-share-text-button"
          onClick={handleCopy}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
        >
          {copied ? <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          {copied ? "Copied!" : copyFailed ? "Copy failed" : "Copy Share Text"}
        </button>
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {copied ? "Share text copied to clipboard" : ""}
        {downloadFailed ? "Could not generate the image" : ""}
      </p>
      {downloadFailed && <p className="mt-2 text-sm text-rose-600">Your browser could not generate the PNG. Try a different browser.</p>}
    </section>
  );
}
