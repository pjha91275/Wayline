"use client";

import React from "react";

interface BrandMarkProps {
  size?: number;
  withWordmark?: boolean;
  subtitle?: string;
}

export function BrandMark({
  size = 30,
  withWordmark = true,
  subtitle,
}: BrandMarkProps) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className="relative flex items-center justify-center rounded-[10px] border border-white/10 bg-[#0E1410] overflow-hidden shrink-0"
        style={{ width: size, height: size }}
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="bmGlow" cx="76%" cy="32%" r="52%">
              <stop offset="0%" stopColor="#B7FF00" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#B7FF00" stopOpacity="0" />
            </radialGradient>
            <linearGradient
              id="bmLine"
              x1="10"
              y1="42"
              x2="52"
              y2="20"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#B7FF00" stopOpacity="0.3" />
              <stop offset="60%" stopColor="#B7FF00" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#B7FF00" stopOpacity="1" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" fill="url(#bmGlow)" />
          <path
            d="M11 41C16 41 18.5 46 23 46C28.5 46 31 32 36.5 32C41 32 42.5 23 49 21"
            stroke="url(#bmLine)"
            strokeWidth="4.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="49" cy="21" r="6" fill="#B7FF00" fillOpacity="0.24" />
          <circle cx="49" cy="21" r="3.4" fill="#B7FF00" />
        </svg>
      </div>
      {withWordmark && (
        <div className="leading-none">
          <div className="font-extrabold tracking-tight text-[15px] text-[#F4F7F2]">
            wayline
          </div>
          {subtitle && (
            <div className="text-[10px] text-[#A4AEA5] mt-0.5 tracking-tight">
              {subtitle}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
