"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import type {
  DurationOption,
  MoodOption,
  PivotSuggestion,
  PlaceOption,
} from "@/types";
import type { LogMovePrefill } from "./LogMoveSheet";

interface FrictionPivotSheetProps {
  open: boolean;
  onClose: () => void;
  aiMode: "gemini" | "groq" | "local-vetted";
  onUseSuggestion: (prefill: LogMovePrefill) => void;
}

const MOODS: Array<{ id: MoodOption; label: string }> = [
  { id: "low_energy", label: "Low energy" },
  { id: "short_time", label: "Short on time" },
  { id: "nervous_gym", label: "Nervous at gym" },
  { id: "ready", label: "Ready to move" },
];

const PLACES: Array<{ id: PlaceOption; label: string }> = [
  { id: "home", label: "Home / Desk" },
  { id: "outdoors", label: "Outdoors" },
  { id: "gym", label: "Gym" },
];

const TIMES: DurationOption[] = [5, 10, 20];

export function FrictionPivotSheet({
  open,
  onClose,
  aiMode,
  onUseSuggestion,
}: FrictionPivotSheetProps) {
  const [mood, setMood] = useState<MoodOption>("low_energy");
  const [place, setPlace] = useState<PlaceOption>("home");
  const [duration, setDuration] = useState<DurationOption>(5);
  const [extraNote, setExtraNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<PivotSuggestion | null>(null);
  const [timerSec, setTimerSec] = useState<number | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!open) {
      setTimerRunning(false);
      setTimerSec(null);
    }
  }, [open]);

  useEffect(() => {
    if (!timerRunning || timerSec === null || timerSec <= 0) return;
    const id = window.setInterval(() => {
      setTimerSec((prev) => {
        if (prev === null || prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timerSec]);

  const handleGenerate = async () => {
    setLoading(true);
    setErrorMsg(null);
    setTimerRunning(false);
    setTimerSec(null);
    try {
      const res = await fetch("/api/ai/pivot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mood, place, duration, extraNote }),
      });
      if (res.ok) {
        const data = (await res.json()) as PivotSuggestion;
        setResult(data);
      } else {
        setErrorMsg("Could not build a suggestion just now. Please try again.");
      }
    } catch {
      setErrorMsg("Network issue — please retry in a moment.");
    } finally {
      setLoading(false);
    }
  };

  const formatTimer = (s: number) => {
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  const engineLabel = result
    ? result.source === "gemini"
      ? "Gemini AI · Vetted"
      : result.source === "groq"
        ? "Groq AI · Vetted"
        : result.isSafetyHalt
          ? "Safety gate · Local"
          : "Vetted safe engine"
    : aiMode === "gemini"
      ? "Gemini AI ready"
      : aiMode === "groq"
        ? "Groq AI ready"
        : "Vetted safe engine";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-50 flex items-end justify-center bg-black/72 backdrop-blur-[3px]"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-h-[90%] overflow-y-auto no-scrollbar rounded-t-[26px] border-t border-x border-white/12 bg-gradient-to-b from-[#131C14] to-[#080C09] px-5 pt-4 pb-6 shadow-2xl"
          >
            <div className="mx-auto mb-3.5 h-1 w-10 rounded-full bg-white/20" />

            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-[#B7FF00]/30 bg-[#B7FF00]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#B7FF00] mb-1.5">
                  <Sparkles className="w-3 h-3" />
                  10-second Friction Pivot
                </div>
                <h2 className="text-[20px] font-extrabold tracking-tight text-[#F4F7F2]">
                  Make starting effortless
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full border border-white/10 text-[#A4AEA5] hover:text-[#F4F7F2] cursor-pointer"
                aria-label="Close AI starter"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!result ? (
              <div className="mt-4 space-y-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5] block mb-2">
                    How are you feeling right now?
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {MOODS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMood(m.id)}
                        className={`rounded-[13px] border px-3 py-2.5 text-left text-[12px] font-bold transition cursor-pointer ${
                          mood === m.id
                            ? "border-[#B7FF00]/65 bg-[#B7FF00]/12 text-[#B7FF00]"
                            : "border-white/9 bg-[#0E1410] text-[#A4AEA5] hover:text-[#F4F7F2]"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5] block mb-2">
                    Where are you?
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {PLACES.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPlace(p.id)}
                        className={`rounded-[12px] border py-2 text-[11.5px] font-bold transition cursor-pointer ${
                          place === p.id
                            ? "border-[#B7FF00]/65 bg-[#B7FF00]/12 text-[#B7FF00]"
                            : "border-white/9 bg-[#0E1410] text-[#A4AEA5]"
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5] block mb-2">
                    Time you can spare
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {TIMES.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setDuration(t)}
                        className={`rounded-[12px] border py-2 text-[13px] font-extrabold transition cursor-pointer ${
                          duration === t
                            ? "border-[#B7FF00]/65 bg-[#B7FF00]/12 text-[#B7FF00]"
                            : "border-white/9 bg-[#0E1410] text-[#A4AEA5]"
                        }`}
                      >
                        {t} min
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="pivot-extra-note"
                    className="text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5] block mb-1.5"
                  >
                    Anything else? (optional)
                  </label>
                  <input
                    id="pivot-extra-note"
                    name="extraNote"
                    type="text"
                    value={extraNote}
                    onChange={(e) => setExtraNote(e.target.value)}
                    maxLength={140}
                    placeholder="e.g., shy near machines, stiff neck, rainy outside"
                    className="w-full rounded-[13px] border border-white/10 bg-[#0A0F0B] px-3.5 py-2.5 text-[12.5px] text-[#F4F7F2] placeholder:text-[#A4AEA5]/55 focus:border-[#B7FF00]/55 focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-between text-[10.5px] text-[#A4AEA5]">
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#7CE8B5]" />
                    Bounded & safe · No medical advice
                  </span>
                  <span>{engineLabel}</span>
                </div>

                {errorMsg && (
                  <p className="text-[11.5px] text-[#F5C26B]">{errorMsg}</p>
                )}

                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={loading}
                  className="wl-btn-primary"
                >
                  {loading ? "Finding your easy start..." : "Suggest one small move"}
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-3.5">
                <div
                  className={`rounded-[18px] border p-4 ${
                    result.isSafetyHalt
                      ? "border-[#F5C26B]/40 bg-[#1F1A10]"
                      : "wl-card-highlight card-sheen"
                  }`}
                >
                  <div className="flex items-center justify-between text-[10.5px] mb-1">
                    <span className="font-bold uppercase tracking-wider text-[#B7FF00]">
                      {result.isSafetyHalt
                        ? "Safety first"
                        : `${result.durationMinutes} min · ${result.effortFeel}`}
                    </span>
                    <span className="text-[#A4AEA5]">{engineLabel}</span>
                  </div>
                  <h3 className="text-[18px] font-extrabold text-[#F4F7F2]">
                    {result.title}
                  </h3>
                  <p className="text-[12px] text-[#A4AEA5] mt-1 leading-relaxed">
                    {result.whyItFits}
                  </p>

                  <ol className="mt-3 space-y-2">
                    {result.steps.map((step, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-[12px] text-[#E6ECE7] leading-snug"
                      >
                        <span className="w-5 h-5 rounded-full bg-[#B7FF00]/15 text-[#B7FF00] text-[10px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>

                  <div className="mt-3.5 pt-3 border-t border-white/10 text-[11px] text-[#7CE8B5] flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{result.confidenceTip}</span>
                  </div>
                </div>

                {/* Built-in calm timer so beginners can actually start right now */}
                {!result.isSafetyHalt && (
                  <div className="wl-card px-4 py-3 flex items-center justify-between">
                    <div>
                      <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#A4AEA5]">
                        Gentle timer
                      </div>
                      <div className="text-[20px] font-extrabold tabular-nums text-[#F4F7F2]">
                        {timerSec === null
                          ? `${result.durationMinutes}:00`
                          : formatTimer(timerSec)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (timerSec === null || timerSec === 0) {
                          setTimerSec(result.durationMinutes * 60);
                          setTimerRunning(true);
                        } else {
                          setTimerRunning((v) => !v);
                        }
                      }}
                      className="wl-pill-action inline-flex items-center gap-1.5"
                    >
                      {timerRunning ? (
                        <>
                          <Pause className="w-3 h-3" /> Pause
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3" />
                          {timerSec === null ? "Start timer" : "Resume"}
                        </>
                      )}
                    </button>
                  </div>
                )}

                <p className="text-[10px] text-[#A4AEA5] text-center">
                  {result.safetyNote}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onUseSuggestion(
                      result.isSafetyHalt
                        ? {
                            kind: "rest",
                            note: "Listened to my body and paused safely today.",
                          }
                        : {
                            category: result.category,
                            effortFeel: result.effortFeel,
                            durationMinutes: result.durationMinutes,
                            note: result.title,
                            aiSuggested: true,
                            kind: "move",
                          }
                    );
                  }}
                  className="wl-btn-primary"
                >
                  {result.isSafetyHalt
                    ? "Log a safe rest day"
                    : "Log this move on the line"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setResult(null);
                    setTimerRunning(false);
                    setTimerSec(null);
                  }}
                  className="wl-btn-secondary"
                >
                  Pick a different option
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
