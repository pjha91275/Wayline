"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HeartHandshake, Lock, Sparkles, X } from "lucide-react";
import { CategoryIcon } from "./CategoryIcon";
import {
  CATEGORY_META,
  EFFORT_META,
  type EffortFeel,
  type MoveCategory,
  type MoveKind,
} from "@/types";

export interface LogMovePrefill {
  category?: MoveCategory;
  effortFeel?: EffortFeel;
  durationMinutes?: number;
  note?: string;
  aiSuggested?: boolean;
  kind?: MoveKind;
}

interface LogMoveSheetProps {
  open: boolean;
  onClose: () => void;
  memberName: string;
  prefill?: LogMovePrefill | null;
  submitting: boolean;
  onSubmit: (data: {
    category: MoveCategory;
    effortFeel: EffortFeel;
    durationMinutes: number | null;
    isDurationPrivate: boolean;
    note: string;
    kind: MoveKind;
    aiSuggested: boolean;
  }) => Promise<void>;
  onOpenPivot: () => void;
}

const CATEGORIES: MoveCategory[] = [
  "walk",
  "yoga",
  "stretch",
  "bodyweight",
  "gym",
  "play",
];

const DURATIONS = [5, 10, 20, 30] as const;

export function LogMoveSheet({
  open,
  onClose,
  memberName,
  prefill,
  submitting,
  onSubmit,
  onOpenPivot,
}: LogMoveSheetProps) {
  const [kind, setKind] = useState<MoveKind>("move");
  const [category, setCategory] = useState<MoveCategory>("walk");
  const [effortFeel, setEffortFeel] = useState<EffortFeel>("easy");
  const [duration, setDuration] = useState<number>(10);
  const [isPrivate, setIsPrivate] = useState<boolean>(true);
  const [note, setNote] = useState<string>("");
  const [aiSuggested, setAiSuggested] = useState<boolean>(false);

  useEffect(() => {
    if (!open) return;
    setKind(prefill?.kind ?? "move");
    setCategory(prefill?.category ?? "walk");
    setEffortFeel(prefill?.effortFeel ?? "easy");
    setDuration(prefill?.durationMinutes ?? 10);
    setNote(prefill?.note ?? "");
    setAiSuggested(Boolean(prefill?.aiSuggested));
  }, [open, prefill]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      category,
      effortFeel,
      durationMinutes: kind === "rest" ? null : duration,
      isDurationPrivate: isPrivate,
      note,
      kind,
      aiSuggested,
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-[3px]"
          onClick={onClose}
        >
          <motion.form
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-h-[90%] overflow-y-auto no-scrollbar rounded-t-[26px] border-t border-x border-white/12 bg-gradient-to-b from-[#131C14] to-[#080C09] px-5 pt-4 pb-6 shadow-2xl"
          >
            {/* Grab bar */}
            <div className="mx-auto mb-3.5 h-1 w-10 rounded-full bg-white/20" />

            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[20px] font-extrabold tracking-tight text-[#F4F7F2]">
                  {kind === "rest" ? "Take a mindful rest" : "Add today's move"}
                </h2>
                <p className="text-[12px] text-[#A4AEA5] mt-0.5">
                  Logging as <span className="text-[#F4F7F2] font-semibold">{memberName}</span> · Every move counts equally.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full border border-white/10 text-[#A4AEA5] hover:text-[#F4F7F2] cursor-pointer"
                aria-label="Close check-in"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Subtle toggle: Move vs Rest day */}
            <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-[14px] border border-white/10 bg-[#0A0F0B] p-1">
              <button
                type="button"
                onClick={() => setKind("move")}
                className={`rounded-[10px] py-2 text-[12px] font-bold transition cursor-pointer ${
                  kind === "move"
                    ? "bg-[#B7FF00] text-[#101800]"
                    : "text-[#A4AEA5] hover:text-[#F4F7F2]"
                }`}
              >
                Move forward (+1)
              </button>
              <button
                type="button"
                onClick={() => setKind("rest")}
                className={`rounded-[10px] py-2 text-[12px] font-bold transition cursor-pointer ${
                  kind === "rest"
                    ? "bg-[#1C2A1E] text-[#7CE8B5] border border-[#7CE8B5]/35"
                    : "text-[#A4AEA5] hover:text-[#F4F7F2]"
                }`}
              >
                Rest / Life day
              </button>
            </div>

            {kind === "move" ? (
              <>
                {/* Equal-dignity activity grid */}
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5]">
                      What did you do?
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenPivot();
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B7FF00] hover:underline cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" />
                      Help me pick (AI)
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {CATEGORIES.map((cat) => {
                      const active = category === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategory(cat)}
                          className={`rounded-[14px] border px-2 py-2.5 flex flex-col items-center gap-1.5 text-center transition cursor-pointer ${
                            active
                              ? "border-[#B7FF00]/70 bg-[#B7FF00]/12 text-[#B7FF00]"
                              : "border-white/9 bg-[#0E1410] text-[#A4AEA5] hover:border-white/20 hover:text-[#F4F7F2]"
                          }`}
                        >
                          <CategoryIcon category={cat} className="w-4 h-4" />
                          <span className="text-[11px] font-bold leading-none">
                            {CATEGORY_META[cat].shortLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Effort feel (no calories / weight!) */}
                <div className="mt-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5] block mb-2">
                    How did it feel?
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {(["easy", "steady", "strong"] as EffortFeel[]).map((feel) => {
                      const active = effortFeel === feel;
                      return (
                        <button
                          key={feel}
                          type="button"
                          onClick={() => setEffortFeel(feel)}
                          className={`rounded-[12px] border py-2 px-2 text-center transition cursor-pointer ${
                            active
                              ? "border-[#B7FF00]/60 bg-[#1B281B] text-[#F4F7F2]"
                              : "border-white/9 bg-[#0E1410] text-[#A4AEA5]"
                          }`}
                        >
                          <div className="text-[12px] font-bold">
                            {EFFORT_META[feel].label}
                          </div>
                          <div className="text-[9.5px] text-[#A4AEA5] mt-0.5">
                            {EFFORT_META[feel].hint}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Optional private duration */}
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5]">
                      Minutes (optional)
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsPrivate((v) => !v)}
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold transition cursor-pointer ${
                        isPrivate
                          ? "border-[#7CE8B5]/40 bg-[#7CE8B5]/10 text-[#7CE8B5]"
                          : "border-white/12 text-[#A4AEA5]"
                      }`}
                    >
                      <Lock className="w-2.5 h-2.5" />
                      {isPrivate ? "Private to you" : "Visible to crew"}
                    </button>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {DURATIONS.map((min) => (
                      <button
                        key={min}
                        type="button"
                        onClick={() => setDuration(min)}
                        className={`rounded-[12px] border py-1.5 text-[12px] font-bold transition cursor-pointer ${
                          duration === min
                            ? "border-[#B7FF00]/60 bg-[#B7FF00]/12 text-[#B7FF00]"
                            : "border-white/9 bg-[#0E1410] text-[#A4AEA5]"
                        }`}
                      >
                        {min === 30 ? "30+" : `${min}m`}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="mt-4 rounded-[16px] border border-[#7CE8B5]/25 bg-[#0E1A14] p-4 flex items-start gap-3">
                <HeartHandshake className="w-5 h-5 text-[#7CE8B5] shrink-0 mt-0.5" />
                <div className="text-[12px] leading-relaxed text-[#D8E5DA]">
                  <div className="font-bold text-[#F4F7F2] mb-0.5">
                    Rest keeps you in the game.
                  </div>
                  Your Living Line bends gently and never resets to zero. Let your
                  crew know you&apos;re recharging — no apology needed.
                </div>
              </div>
            )}

            {/* Optional 1-line note */}
            <div className="mt-4">
              <label
                htmlFor="log-move-note"
                className="text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5] block mb-1.5"
              >
                Tiny note (optional)
              </label>
              <input
                id="log-move-note"
                name="note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={140}
                placeholder={
                  kind === "rest"
                    ? "e.g., Busy family evening — back soon"
                    : "e.g., Walked after dinner, felt lighter"
                }
                className="w-full rounded-[13px] border border-white/10 bg-[#0A0F0B] px-3.5 py-2.5 text-[13px] text-[#F4F7F2] placeholder:text-[#A4AEA5]/55 focus:border-[#B7FF00]/55 focus:outline-none"
              />
            </div>

            {aiSuggested && kind === "move" && (
              <div className="mt-2.5 inline-flex items-center gap-1.5 text-[10.5px] text-[#B7FF00] font-semibold">
                <Sparkles className="w-3 h-3" />
                Tailored with Wayline Quick Start
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="wl-btn-primary mt-5"
            >
              {submitting
                ? "Adding spark..."
                : kind === "rest"
                  ? "Hold my spot softly"
                  : "Move the line"}
            </button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
