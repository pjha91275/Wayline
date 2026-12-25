"use client";

import React, { useState } from "react";
import { Check, Download } from "lucide-react";
import type { CrewPayload } from "@/types";

/**
 * Generates a Spotify-Wrapped-style dark+lime shareable milestone card PNG
 * directly in the browser — zero servers or API keys needed, guilt-free viral loop.
 */
export function MilestonePoster({ payload }: { payload: CrewPayload }) {
  const [saved, setSaved] = useState(false);

  const handleDownload = () => {
    const W = 1080;
    const H = 1350;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background + signature top glow
    ctx.fillStyle = "#050706";
    ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W * 0.5, 160, 40, W * 0.5, 160, 760);
    glow.addColorStop(0, "rgba(183, 255, 0, 0.2)");
    glow.addColorStop(0.5, "rgba(16, 26, 16, 0.65)");
    glow.addColorStop(1, "rgba(5, 7, 6, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Outer thin border card
    ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    ctx.lineWidth = 3;
    roundRect(ctx, 56, 56, W - 112, H - 112, 48);
    ctx.stroke();

    // Brand mark
    ctx.fillStyle = "#B7FF00";
    ctx.font = "800 34px Manrope, system-ui, sans-serif";
    ctx.fillText("wayline", 112, 148);
    ctx.fillStyle = "#A4AEA5";
    ctx.font = "600 24px Manrope, system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(`CODE: ${payload.crew.code}`, W - 112, 146);
    ctx.textAlign = "left";

    // Headline
    ctx.fillStyle = "#A4AEA5";
    ctx.font = "700 26px Manrope, system-ui, sans-serif";
    ctx.fillText(payload.crew.name.toUpperCase(), 112, 268);

    ctx.fillStyle = "#B7FF00";
    ctx.font = "800 184px Manrope, system-ui, sans-serif";
    ctx.fillText(String(payload.stats.totalMoves), 104, 445);

    ctx.fillStyle = "#F4F7F2";
    ctx.font = "800 54px Manrope, system-ui, sans-serif";
    ctx.fillText("moves forward together.", 112, 520);

    ctx.fillStyle = "#A4AEA5";
    ctx.font = "500 32px Manrope, system-ui, sans-serif";
    ctx.fillText(
      `${payload.members.length} friends  ·  ${payload.stats.activeWeeksCount} of ${payload.stats.totalWeeksWindow} weeks active  ·  0 resets`,
      112,
      582
    );

    // Living line graphic card
    ctx.fillStyle = "#0E1410";
    roundRect(ctx, 108, 660, W - 216, 360, 36);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.09)";
    ctx.lineWidth = 2;
    ctx.stroke();

    const pts = payload.livingLine;
    if (pts.length > 1) {
      const lx0 = 160;
      const lxW = W - 320;
      const lyTop = 735;
      const lyH = 210;
      const minY = Math.min(...pts.map((p) => p.y), 12);
      const maxY = Math.max(...pts.map((p) => p.y), 68);
      const span = Math.max(24, maxY - minY);

      ctx.beginPath();
      pts.forEach((p, idx) => {
        const x = lx0 + (idx / (pts.length - 1)) * lxW;
        const y = lyTop + lyH * (1 - (p.y - minY) / span);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = "#B7FF00";
      ctx.lineWidth = 9;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.shadowColor = "rgba(183,255,0,0.65)";
      ctx.shadowBlur = 24;
      ctx.stroke();
      ctx.shadowBlur = 0;

      const last = pts[pts.length - 1];
      const fx = lx0 + lxW;
      const fy = lyTop + lyH * (1 - (last.y - minY) / span);
      ctx.beginPath();
      ctx.arc(fx, fy, 16, 0, Math.PI * 2);
      ctx.fillStyle = "#B7FF00";
      ctx.fill();
    }

    // Bottom quote + CTA
    ctx.fillStyle = "#F4F7F2";
    ctx.font = "700 40px Manrope, system-ui, sans-serif";
    ctx.fillText("Every rep moves us forward.", 112, 1138);

    ctx.fillStyle = "#A4AEA5";
    ctx.font = "500 28px Manrope, system-ui, sans-serif";
    ctx.fillText("No pressure. Walks, yoga, stretches & gym count equally.", 112, 1192);

    ctx.fillStyle = "#B7FF00";
    ctx.font = "700 26px Manrope, system-ui, sans-serif";
    ctx.fillText("Join our line — zero login required.", 112, 1252);

    try {
      const link = document.createElement("a");
      link.download = `wayline-${payload.crew.code.toLowerCase()}-milestone.png`;
      link.href = canvas.toDataURL("image/png");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setSaved(true);
      setTimeout(() => setSaved(false), 3500);
    }
  };

  return (
    <div className="space-y-3">
      {/* Live preview of the downloadable share card */}
      <div className="wl-card-highlight card-sheen p-5">
        <div className="flex items-center justify-between text-[11px] font-semibold">
          <span className="text-[#B7FF00] tracking-wide uppercase">
            Shareable Milestone Card
          </span>
          <span className="text-[#A4AEA5]">{payload.crew.code}</span>
        </div>
        <div className="mt-3 flex items-baseline gap-2.5">
          <span className="text-[48px] font-extrabold leading-none tracking-tight text-[#B7FF00]">
            {payload.stats.totalMoves}
          </span>
          <span className="text-[16px] font-bold text-[#F4F7F2]">
            moves forward
          </span>
        </div>
        <p className="mt-1.5 text-[12px] text-[#A4AEA5]">
          {payload.members.length} friends · {payload.stats.activeWeeksCount} of{" "}
          {payload.stats.totalWeeksWindow} weeks active · 0 resets
        </p>
        <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-[#A4AEA5]">
          <span>No missed-day shaming.</span>
          <span className="text-[#F4F7F2] font-semibold">IG / WhatsApp ready</span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleDownload}
        className="wl-btn-primary flex items-center justify-center gap-2"
      >
        {saved ? (
          <>
            <Check className="w-4 h-4" />
            Saved milestone card!
          </>
        ) : (
          <>
            <Download className="w-4 h-4" />
            Save milestone card
          </>
        )}
      </button>
    </div>
  );
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
