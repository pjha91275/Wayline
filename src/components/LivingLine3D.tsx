"use client";

import React, { useEffect, useRef, useState } from "react";
import type { LivingLinePoint } from "@/types";

interface LivingLine3DProps {
  points: LivingLinePoint[];
  pulseTrigger: number;
  height?: number;
  compact?: boolean;
}

interface AmbientParticle {
  x: number;
  y: number;
  z: number;
  speed: number;
  size: number;
  alpha: number;
}

/**
 * Interactive subtle-3D Living Line Horizon rendered on HTML5 Canvas at 60fps.
 * - Zero heavy WebGL context crashes on older phones or evaluator laptops
 * - Smooth 3D perspective depth plane + floating ambient particles
 * - Pointer/touch parallax tilt + interactive day inspection
 * - Celebration shockwave burst whenever a new Move is added
 */
export function LivingLine3D({
  points,
  pulseTrigger,
  height = 228,
  compact = false,
}: LivingLine3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0, active: false });
  const burstRef = useRef(0);
  const screenCoordsRef = useRef<Array<{ x: number; y: number; point: LivingLinePoint }>>([]);
  const selectedRef = useRef<LivingLinePoint | null>(null);
  const [selected, setSelected] = useState<LivingLinePoint | null>(null);

  useEffect(() => {
    selectedRef.current = selected;
  }, [selected]);

  useEffect(() => {
    if (pulseTrigger > 0) {
      burstRef.current = 1;
    }
  }, [pulseTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const particles: AmbientParticle[] = Array.from({ length: compact ? 22 : 34 }, (_, i) => ({
      x: (Math.sin(i * 19.3) * 0.5 + 0.5) * 1.1 - 0.05,
      y: (Math.cos(i * 11.7) * 0.5 + 0.5) * 0.88 + 0.06,
      z: (i % 5) * 0.2 + 0.2,
      speed: 0.00025 + (i % 4) * 0.00012,
      size: 0.8 + (i % 3) * 0.65,
      alpha: 0.14 + (i % 5) * 0.06,
    }));

    let animId = 0;
    let time = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const draw = () => {
      time += 0.018;
      const w = canvas.getBoundingClientRect().width || 340;
      const h = canvas.getBoundingClientRect().height || height;

      // Smooth pointer parallax easing
      const p = pointerRef.current;
      p.x += (p.targetX - p.x) * 0.08;
      p.y += (p.targetY - p.y) * 0.08;

      if (burstRef.current > 0) {
        burstRef.current = Math.max(0, burstRef.current - 0.018);
      }

      ctx.clearRect(0, 0, w, h);

      // Subtle atmospheric ambient glow behind the leading spark
      const bgGlow = ctx.createRadialGradient(
        w * 0.78 + p.x * 18,
        h * 0.34 + p.y * 12,
        4,
        w * 0.78 + p.x * 18,
        h * 0.34 + p.y * 12,
        w * 0.52
      );
      bgGlow.addColorStop(0, `rgba(183, 255, 0, ${0.14 + burstRef.current * 0.18})`);
      bgGlow.addColorStop(0.55, "rgba(16, 26, 16, 0.16)");
      bgGlow.addColorStop(1, "rgba(5, 7, 6, 0)");
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, w, h);

      // Subtle 3D perspective horizon floor grid (gives clear tactile 3D depth)
      ctx.save();
      const horizonY = h * 0.62 + p.y * 6;
      const vanishX = w * 0.52 + p.x * 24;
      ctx.strokeStyle = "rgba(183, 255, 0, 0.055)";
      ctx.lineWidth = 1;

      for (let i = 0; i <= 4; i++) {
        const t = i / 4;
        const y = horizonY + Math.pow(t, 1.45) * (h - horizonY + 12);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      const cols = 8;
      for (let c = -cols / 2; c <= cols / 2; c++) {
        const topX = vanishX + c * (w * 0.065);
        const bottomX = vanishX + c * (w * 0.24);
        ctx.beginPath();
        ctx.moveTo(topX, horizonY);
        ctx.lineTo(bottomX, h + 10);
        ctx.stroke();
      }
      ctx.restore();

      // Floating 3D parallax depth particles
      for (const pt of particles) {
        pt.x += pt.speed;
        if (pt.x > 1.06) pt.x = -0.06;
        const px = pt.x * w + p.x * pt.z * 26;
        const py = pt.y * h + Math.sin(time * pt.z * 1.4 + pt.x * 6) * 4 + p.y * pt.z * 16;
        ctx.beginPath();
        ctx.arc(px, py, pt.size, 0, Math.PI * 2);
        ctx.fillStyle =
          pt.z > 0.7
            ? `rgba(183, 255, 0, ${pt.alpha * 0.9})`
            : `rgba(244, 247, 242, ${pt.alpha * 0.6})`;
        ctx.fill();
      }

      if (points.length === 0) {
        animId = requestAnimationFrame(draw);
        return;
      }

      const padX = compact ? 18 : 22;
      const padTop = compact ? 24 : 30;
      const padBottom = compact ? 30 : 38;
      const usableW = w - padX * 2;
      const usableH = h - padTop - padBottom;

      const minY = Math.min(...points.map((pt) => pt.y), 12);
      const maxY = Math.max(...points.map((pt) => pt.y), 68);
      const spanY = Math.max(24, maxY - minY);

      // Compute 3D-tilted curve coordinates
      const coords = points.map((pt, idx) => {
        const progress = points.length === 1 ? 0.5 : idx / (points.length - 1);
        const normY = (pt.y - minY) / spanY;
        const depthTilt = (progress - 0.5) * 10;
        const x = padX + progress * usableW + p.x * (progress - 0.3) * 10;
        const wave = Math.sin(time * 0.85 + idx * 0.45) * 1.6;
        const y =
          padTop +
          usableH * (1 - normY * 0.88 - 0.06) +
          wave +
          p.y * (0.4 + progress * 0.6) * 8 -
          depthTilt * 0.28;
        return { x, y, point: pt };
      });
      screenCoordsRef.current = coords;

      // Soft ribbon shadow cast onto the 3D floor below the curve
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(coords[0].x, coords[0].y + 18);
      for (let i = 1; i < coords.length; i++) {
        const prev = coords[i - 1];
        const curr = coords[i];
        const cx = (prev.x + curr.x) / 2;
        ctx.quadraticCurveTo(prev.x, prev.y + 18, cx, (prev.y + curr.y) / 2 + 18);
      }
      const lastS = coords[coords.length - 1];
      ctx.lineTo(lastS.x, lastS.y + 18);
      ctx.strokeStyle = "rgba(183, 255, 0, 0.14)";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.filter = "blur(8px)";
      ctx.stroke();
      ctx.restore();

      // Subtle filled aurora under the Living Line
      const fillGrad = ctx.createLinearGradient(0, padTop, 0, h);
      fillGrad.addColorStop(0, "rgba(183, 255, 0, 0.19)");
      fillGrad.addColorStop(0.65, "rgba(183, 255, 0, 0.04)");
      fillGrad.addColorStop(1, "rgba(5, 7, 6, 0)");

      ctx.beginPath();
      ctx.moveTo(coords[0].x, h);
      ctx.lineTo(coords[0].x, coords[0].y);
      for (let i = 1; i < coords.length; i++) {
        const prev = coords[i - 1];
        const curr = coords[i];
        const cx = (prev.x + curr.x) / 2;
        const cy = (prev.y + curr.y) / 2;
        ctx.quadraticCurveTo(prev.x, prev.y, cx, cy);
      }
      ctx.lineTo(lastS.x, lastS.y);
      ctx.lineTo(lastS.x, h);
      ctx.closePath();
      ctx.fillStyle = fillGrad;
      ctx.fill();

      // Main continuous luminous Living Line
      const strokeGrad = ctx.createLinearGradient(padX, 0, w - padX, 0);
      strokeGrad.addColorStop(0, "rgba(183, 255, 0, 0.3)");
      strokeGrad.addColorStop(0.45, "rgba(183, 255, 0, 0.82)");
      strokeGrad.addColorStop(1, "#B7FF00");

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(coords[0].x, coords[0].y);
      for (let i = 1; i < coords.length; i++) {
        const prev = coords[i - 1];
        const curr = coords[i];
        const cx = (prev.x + curr.x) / 2;
        const cy = (prev.y + curr.y) / 2;
        ctx.quadraticCurveTo(prev.x, prev.y, cx, cy);
      }
      ctx.lineTo(lastS.x, lastS.y);
      ctx.strokeStyle = strokeGrad;
      ctx.lineWidth = compact ? 2.6 : 3.2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.shadowColor = "rgba(183, 255, 0, 0.72)";
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.restore();

      // Subtle dashed baseline labeled softly at far right to reinforce "never resets to 0"
      ctx.save();
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      ctx.moveTo(padX, h - padBottom + 10);
      ctx.lineTo(w - padX, h - padBottom + 10);
      ctx.strokeStyle = "rgba(244, 247, 242, 0.1)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // Draw day spark nodes
      for (let i = 0; i < coords.length; i++) {
        const c = coords[i];
        const isLast = i === coords.length - 1;
        const isSelected = selectedRef.current?.dayKey === c.point.dayKey;

        if (c.point.kind === "move") {
          ctx.beginPath();
          ctx.arc(c.x, c.y, isSelected ? 5.2 : isLast ? 4.8 : 2.6, 0, Math.PI * 2);
          ctx.fillStyle = isLast || isSelected ? "#B7FF00" : "rgba(183, 255, 0, 0.9)";
          ctx.fill();
          if (isSelected) {
            ctx.beginPath();
            ctx.arc(c.x, c.y, 10, 0, Math.PI * 2);
            ctx.strokeStyle = "rgba(183, 255, 0, 0.65)";
            ctx.lineWidth = 1.4;
            ctx.stroke();
          }
        } else if (c.point.kind === "rest") {
          // Soft amber/mint halo dot for guilt-free mindful rest day
          ctx.beginPath();
          ctx.arc(c.x, c.y, isSelected ? 5 : 3.3, 0, Math.PI * 2);
          ctx.fillStyle = "#101A10";
          ctx.fill();
          ctx.strokeStyle = "rgba(124, 232, 181, 0.85)";
          ctx.lineWidth = 1.6;
          ctx.stroke();
        } else if (isSelected) {
          ctx.beginPath();
          ctx.arc(c.x, c.y, 4, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(244, 247, 242, 0.65)";
          ctx.fill();
        }
      }

      // Pulsing 3D frontier orb at the leading edge
      const pulse = (Math.sin(time * 2.2) + 1) / 2;
      const orbX = lastS.x;
      const orbY = lastS.y;

      const haloGrad = ctx.createRadialGradient(orbX, orbY, 2, orbX, orbY, 26 + pulse * 10);
      haloGrad.addColorStop(0, "rgba(183, 255, 0, 0.72)");
      haloGrad.addColorStop(0.4, "rgba(183, 255, 0, 0.2)");
      haloGrad.addColorStop(1, "rgba(183, 255, 0, 0)");
      ctx.beginPath();
      ctx.arc(orbX, orbY, 26 + pulse * 10, 0, Math.PI * 2);
      ctx.fillStyle = haloGrad;
      ctx.fill();

      // Celebration shockwave when logging a Move!
      if (burstRef.current > 0) {
        const radius = 10 + (1 - burstRef.current) * 68;
        ctx.beginPath();
        ctx.arc(orbX, orbY, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(183, 255, 0, ${burstRef.current * 0.9})`;
        ctx.lineWidth = 2.4 * burstRef.current;
        ctx.stroke();
      }

      // Inner bright core
      ctx.beginPath();
      ctx.arc(orbX, orbY, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = "#B7FF00";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(orbX - 1.3, orbY - 1.3, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = "#F4F7F2";
      ctx.fill();

      // Subtle axis labels
      ctx.font = "600 10px Manrope, system-ui, sans-serif";
      ctx.fillStyle = "rgba(164, 174, 165, 0.68)";
      ctx.textAlign = "left";
      ctx.fillText(points[0]?.label ?? "Start", padX, h - 10);
      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(183, 255, 0, 0.85)";
      ctx.fillText("Today", w - padX, h - 10);

      if (!compact) {
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(164, 174, 165, 0.42)";
        ctx.fillText("Bends on quiet days · Never resets to 0", w / 2, h - 10);
      }

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
    };
  }, [points, height, compact]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    pointerRef.current.targetX = nx;
    pointerRef.current.targetY = ny;
    pointerRef.current.active = true;

    const px = e.clientX - rect.left;
    const closest = screenCoordsRef.current.reduce<{
      dist: number;
      point: LivingLinePoint | null;
    }>(
      (acc, curr) => {
        const d = Math.abs(curr.x - px);
        return d < acc.dist ? { dist: d, point: curr.point } : acc;
      },
      { dist: 34, point: null }
    );
    if (closest.point) setSelected(closest.point);
  };

  const handlePointerLeave = () => {
    pointerRef.current.targetX = 0;
    pointerRef.current.targetY = 0;
    pointerRef.current.active = false;
    setSelected(null);
  };

  return (
    <div className="relative w-full select-none">
      <canvas
        ref={canvasRef}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ height }}
        className="w-full block cursor-crosshair touch-none"
        aria-label="Interactive 3D Living Line showing the crew's shared progress"
      />

      {/* Live interactive hover/tap tooltip pill */}
      {selected ? (
        <div className="pointer-events-none absolute top-2 left-3 right-3 flex justify-center">
          <div className="rounded-full border border-white/15 bg-[#0A100B]/92 backdrop-blur-md px-3 py-1 text-[11px] flex items-center gap-2 shadow-lg">
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{
                backgroundColor:
                  selected.kind === "move"
                    ? "#B7FF00"
                    : selected.kind === "rest"
                      ? "#7CE8B5"
                      : "#A4AEA5",
              }}
            />
            <span className="font-bold text-[#F4F7F2]">{selected.label}</span>
            <span className="text-[#A4AEA5] truncate max-w-[180px]">
              {selected.headline}
            </span>
          </div>
        </div>
      ) : (
        !compact && (
          <div className="pointer-events-none absolute top-2.5 left-3.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0A100B]/70 px-2.5 py-0.5 text-[10px] font-semibold text-[#A4AEA5]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B7FF00] animate-gentle-pulse" />
              Drag line to explore
            </span>
          </div>
        )
      )}
    </div>
  );
}
