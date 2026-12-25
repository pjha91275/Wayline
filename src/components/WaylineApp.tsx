"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  Check,
  Copy,
  Database,
  HeartHandshake,
  Home,
  Lock,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  User,
  Users,
} from "lucide-react";
import { BrandMark } from "./BrandMark";
import { CategoryIcon } from "./CategoryIcon";
import { CrewSwitchSheet } from "./CrewSwitchSheet";
import { FrictionPivotSheet } from "./FrictionPivotSheet";
import { LivingLine3D } from "./LivingLine3D";
import { LogMoveSheet, type LogMovePrefill } from "./LogMoveSheet";
import { MilestonePoster } from "./MilestonePoster";
import { formatRelativeTime, getLocalClockLabel } from "@/lib/line-math";
import {
  CATEGORY_META,
  SPARK_TEMPLATES,
  type CrewPayload,
  type EffortFeel,
  type InsightResponse,
  type MemberDTO,
  type MoveCategory,
  type MoveKind,
} from "@/types";

type TabId = "trail" | "crew" | "arc" | "you";

interface WaylineAppProps {
  initialPayload: CrewPayload;
  initialJoinCode?: string;
}

export function WaylineApp({
  initialPayload,
  initialJoinCode = "",
}: WaylineAppProps) {
  const [payload, setPayload] = useState<CrewPayload>(initialPayload);
  const [tab, setTab] = useState<TabId>("trail");
  const [activeMemberId, setActiveMemberId] = useState<string>(
    initialPayload.members[0]?.id ?? "mem-priya"
  );
  const [showDemoBanner, setShowDemoBanner] = useState(
    initialPayload.crew.isDemo
  );
  const [pulseTrigger, setPulseTrigger] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const mainScrollRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    mainScrollRef.current?.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [tab]);

  // Sheets
  const [logOpen, setLogOpen] = useState(false);
  const [logPrefill, setLogPrefill] = useState<LogMovePrefill | null>(null);
  const [pivotOpen, setPivotOpen] = useState(false);
  const [crewSheetOpen, setCrewSheetOpen] = useState(Boolean(initialJoinCode));
  const [crewSheetMode, setCrewSheetMode] = useState<"switch" | "create" | "join">(
    initialJoinCode ? "join" : "switch"
  );

  // Busy states
  const [loggingMove, setLoggingMove] = useState(false);
  const [sparkingMoveId, setSparkingMoveId] = useState<string | null>(null);
  const [openSparkPickerId, setOpenSparkPickerId] = useState<string | null>(null);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [insight, setInsight] = useState<InsightResponse | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);
  const [pauseReason, setPauseReason] = useState("Busy week — back soon");
  const [updatingPause, setUpdatingPause] = useState(false);

  const activeMember = useMemo(
    () =>
      payload.members.find((m) => m.id === activeMemberId) ??
      payload.members[0],
    [payload.members, activeMemberId]
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Load saved crew/member from localStorage for returning visitors (no login wall!)
  useEffect(() => {
    if (initialJoinCode) return;
    try {
      const savedCode = window.localStorage.getItem("wayline_crew_code");
      const savedMember = window.localStorage.getItem("wayline_member_id");
      if (savedCode && savedCode !== payload.crew.code) {
        fetch(`/api/crew?code=${encodeURIComponent(savedCode)}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((data: CrewPayload | null) => {
            if (data) {
              setPayload(data);
              setShowDemoBanner(data.crew.isDemo);
              if (savedMember && data.members.some((m) => m.id === savedMember)) {
                setActiveMemberId(savedMember);
              } else if (data.members[0]) {
                setActiveMemberId(data.members[0].id);
              }
            }
          })
          .catch(() => {});
      } else if (
        savedMember &&
        payload.members.some((m) => m.id === savedMember)
      ) {
        setActiveMemberId(savedMember);
      }
    } catch {
      // ignore storage errors in private browsing
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persistSession = (code: string, memberId: string) => {
    try {
      window.localStorage.setItem("wayline_crew_code", code);
      window.localStorage.setItem("wayline_member_id", memberId);
    } catch {
      // ignore
    }
  };

  const refreshInsight = useCallback(
    async (code: string) => {
      setLoadingInsight(true);
      try {
        const res = await fetch("/api/ai/insight", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ crewCode: code }),
        });
        if (res.ok) {
          setInsight((await res.json()) as InsightResponse);
        }
      } finally {
        setLoadingInsight(false);
      }
    },
    []
  );

  useEffect(() => {
    if (tab === "arc" && !insight) {
      refreshInsight(payload.crew.code);
    }
  }, [tab, insight, payload.crew.code, refreshInsight]);

  const handleLogMove = async (data: {
    category: MoveCategory;
    effortFeel: EffortFeel;
    durationMinutes: number | null;
    isDurationPrivate: boolean;
    note: string;
    kind: MoveKind;
    aiSuggested: boolean;
  }) => {
    if (!activeMember) return;
    setLoggingMove(true);
    try {
      const res = await fetch("/api/moves", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crewCode: payload.crew.code,
          memberId: activeMember.id,
          ...data,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setPayload(json.payload);
        setLogOpen(false);
        setLogPrefill(null);
        setInsight(null);
        setTab("trail");
        setPulseTrigger((v) => v + 1);
        showToast(
          data.kind === "rest"
            ? "Spot held warmly. Zero guilt."
            : "Your spark lifted the line!"
        );
      } else {
        showToast("Could not save just now. Please retry.");
      }
    } catch {
      showToast("Connection issue — please try again.");
    } finally {
      setLoggingMove(false);
    }
  };

  const handleSendSpark = async (moveId: string, message: string) => {
    if (!activeMember) return;
    setSparkingMoveId(moveId);
    try {
      const res = await fetch(`/api/moves/${encodeURIComponent(moveId)}/spark`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crewCode: payload.crew.code,
          memberId: activeMember.id,
          memberName: activeMember.name,
          message,
        }),
      });
      if (res.ok) {
        const nextPayload = (await res.json()) as CrewPayload;
        setPayload(nextPayload);
        setOpenSparkPickerId(null);
        setPulseTrigger((v) => v + 1);
        showToast(`Sent "${message}"`);
      } else {
        showToast("Could not send spark right now.");
      }
    } catch {
      showToast("Connection issue — please retry.");
    } finally {
      setSparkingMoveId(null);
    }
  };

  const handleCopyInvite = async () => {
    const base =
      typeof window !== "undefined" ? window.location.origin : "";
    const url = `${base}/?join=${encodeURIComponent(payload.crew.code)}`;
    const shareText = `Join our Wayline crew "${payload.crew.name}" (${payload.crew.code}) — no signup, no pressure, every small move counts equally: ${url}`;
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await Promise.race([
          navigator.clipboard.writeText(shareText),
          new Promise((_, reject) =>
            window.setTimeout(() => reject(new Error("timeout")), 800)
          ),
        ]);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied && typeof document !== "undefined") {
      try {
        const ta = document.createElement("textarea");
        ta.value = shareText;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {
        copied = false;
      }
    }

    setCopiedInvite(true);
    showToast(
      copied
        ? "Invite link copied — share in WhatsApp!"
        : `Share code: ${payload.crew.code}`
    );
    window.setTimeout(() => setCopiedInvite(false), 3000);
  };

  const handleTogglePause = async () => {
    if (!activeMember) return;
    setUpdatingPause(true);
    try {
      const nextPaused = !activeMember.isPaused;
      const res = await fetch("/api/members/pause", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crewCode: payload.crew.code,
          memberId: activeMember.id,
          isPaused: nextPaused,
          reason: pauseReason,
        }),
      });
      if (res.ok) {
        const nextPayload = (await res.json()) as CrewPayload;
        setPayload(nextPayload);
        setInsight(null);
        showToast(
          nextPaused
            ? "Life Pause on — your line waits calmly."
            : "Welcome back! Ready whenever you are."
        );
      } else {
        showToast("Could not update pause status.");
      }
    } catch {
      showToast("Connection issue — please retry.");
    } finally {
      setUpdatingPause(false);
    }
  };

  const handleCrewLoaded = (nextPayload: CrewPayload, member: MemberDTO) => {
    setPayload(nextPayload);
    setActiveMemberId(member.id);
    setShowDemoBanner(nextPayload.crew.isDemo);
    setInsight(null);
    persistSession(nextPayload.crew.code, member.id);
    setTab("trail");
    setPulseTrigger((v) => v + 1);
    showToast(`Welcome to ${nextPayload.crew.name}!`);
  };

  const activeMovesCount = payload.stats.movesToday;
  const pausedFriends = payload.members.filter((m) => m.isPaused);
  const categoryEntries = Object.entries(payload.stats.categoryMix)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1]);

  return (
    <div className="desktop-stage min-h-dvh w-full flex flex-col items-center justify-center sm:py-6 sm:px-4">
      {/* Subtle mobile-only phone frame per Round 2 design directive */}
      <div className="phone-frame phone-screen-bg relative w-full sm:max-w-[412px] h-dvh sm:h-[824px] sm:max-h-[94dvh] sm:rounded-[40px] flex flex-col overflow-hidden">
        {/* Subtle decorative phone notch pill on desktop */}
        <div className="hidden sm:flex justify-center pt-2.5 pb-1 shrink-0 pointer-events-none">
          <div className="w-[74px] h-[5px] rounded-full bg-white/15" />
        </div>

        {/* Clean Top App Header */}
        <header className="px-5 pt-3 sm:pt-1.5 pb-2.5 flex items-center justify-between gap-2 shrink-0">
          <BrandMark size={28} />
          <button
            type="button"
            onClick={() => {
              setCrewSheetMode("switch");
              setCrewSheetOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0E1410]/85 pl-1.5 pr-2.5 py-1 text-[11px] font-bold text-[#F4F7F2] hover:border-[#B7FF00]/40 transition cursor-pointer"
          >
            <span
              className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-extrabold text-[#101800]"
              style={{ backgroundColor: activeMember?.avatarColor ?? "#B7FF00" }}
            >
              {activeMember?.initials ?? "W"}
            </span>
            <span className="truncate max-w-[96px]">{payload.crew.name}</span>
          </button>
        </header>

        {/* Quiet dismissible Demo Crew indicator (Devil's Advocate fix: honest + no clutter) */}
        {showDemoBanner && (
          <div className="px-5 pb-2 shrink-0">
            <div className="rounded-full border border-[#B7FF00]/22 bg-[#B7FF00]/8 px-3 py-1 flex items-center justify-between text-[10.5px]">
              <span className="text-[#D8E7CB] font-medium truncate">
                Playable demo crew · No login needed
              </span>
              <div className="flex items-center gap-2 shrink-0 ml-2">
                <button
                  type="button"
                  onClick={() => {
                    setCrewSheetMode("create");
                    setCrewSheetOpen(true);
                  }}
                  className="font-extrabold text-[#B7FF00] hover:underline cursor-pointer"
                >
                  Create yours
                </button>
                <button
                  type="button"
                  onClick={() => setShowDemoBanner(false)}
                  className="text-[#A4AEA5] hover:text-[#F4F7F2] cursor-pointer"
                  aria-label="Dismiss demo note"
                >
                  ×
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Scrollable Screen Content */}
        <main
          ref={mainScrollRef}
          className="flex-1 overflow-y-auto no-scrollbar px-5 pb-28"
        >
          <AnimatePresence mode="wait">
            {/* ==================== TAB 1: TRAIL (HOME) ==================== */}
            {tab === "trail" && (
              <motion.section
                key="trail"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-3 pt-0.5"
              >
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B7FF00]">
                    Every rep moves us forward
                  </p>
                  <h1 className="text-[24px] leading-[1.15] font-extrabold tracking-tight text-[#F4F7F2] mt-0.5">
                    {activeMovesCount > 0
                      ? "Your crew's line is glowing today"
                      : "One small step lifts the line"}
                  </h1>
                </div>

                {/* Hero Subtle-3D Living Line Card */}
                <div className="wl-card card-sheen overflow-hidden">
                  <div className="px-4 pt-3.5 pb-1 flex items-end justify-between gap-2">
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-[40px] leading-none font-extrabold tracking-tight text-[#F4F7F2] tabular-nums">
                          {payload.stats.totalMoves}
                        </span>
                        <span className="text-[14px] font-bold text-[#A4AEA5]">
                          / {payload.stats.nextMilestone} moves
                        </span>
                      </div>
                      <p className="text-[11.5px] text-[#A4AEA5] mt-1">
                        {payload.stats.activeWeeksCount} of{" "}
                        {payload.stats.totalWeeksWindow} weeks active · Never resets
                      </p>
                    </div>
                    <span className="rounded-full bg-[#B7FF00]/14 border border-[#B7FF00]/30 px-2.5 py-1 text-[11px] font-extrabold text-[#B7FF00] tabular-nums shrink-0">
                      {payload.stats.progressPct}%
                    </span>
                  </div>

                  {/* Interactive 3D Canvas */}
                  <LivingLine3D
                    points={payload.livingLine}
                    pulseTrigger={pulseTrigger}
                    height={168}
                  />

                  {/* Soft milestone progress rail */}
                  <div className="px-4 pb-3.5 pt-1">
                    <div className="h-1.5 w-full rounded-full bg-white/8 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${payload.stats.progressPct}%` }}
                        transition={{ duration: 0.7, ease: "easeOut" }}
                        className="h-full rounded-full bg-[#B7FF00] shadow-[0_0_12px_rgba(183,255,0,0.65)]"
                      />
                    </div>
                  </div>
                </div>

                {/* Compact Async Global Crew Strip */}
                <div className="wl-card px-3.5 py-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="flex -space-x-2 shrink-0">
                      {payload.members.slice(0, 4).map((m) => (
                        <div
                          key={m.id}
                          title={`${m.name} (${m.city})`}
                          className={`w-8 h-8 rounded-full border-2 border-[#0E1410] flex items-center justify-center text-[10px] font-extrabold text-[#101800] ${
                            m.isPaused ? "opacity-70 ring-1 ring-[#F5C26B]/70" : ""
                          }`}
                          style={{ backgroundColor: m.avatarColor }}
                        >
                          {m.initials}
                        </div>
                      ))}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-bold text-[#F4F7F2] truncate">
                        {payload.stats.uniqueMoversThisWeek} of {payload.members.length}{" "}
                        moved this week
                      </div>
                      <div className="text-[10.5px] text-[#A4AEA5] truncate">
                        {pausedFriends.length > 0
                          ? `${pausedFriends[0].name} paused guilt-free`
                          : "Walks, yoga & gym count equally"}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab("crew")}
                    className="wl-pill-action shrink-0"
                  >
                    Crew
                  </button>
                </div>

                {/* Latest single quiet spark from crew (no scroll clutter) */}
                {payload.moves[0] && (
                  <div className="wl-card px-3.5 py-3 flex items-start gap-3">
                    <div className="w-8 h-8 rounded-[11px] border border-white/10 bg-[#151F16] flex items-center justify-center text-[#B7FF00] shrink-0 mt-0.5">
                      <CategoryIcon category={payload.moves[0].category} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] font-bold text-[#F4F7F2] truncate">
                          {payload.moves[0].memberName}{" "}
                          <span className="text-[#A4AEA5] font-medium">
                            {payload.moves[0].kind === "rest"
                              ? "took a mindful rest"
                              : `· ${CATEGORY_META[payload.moves[0].category].shortLabel}`}
                          </span>
                        </span>
                        <span className="text-[10px] text-[#A4AEA5] shrink-0">
                          {formatRelativeTime(payload.moves[0].createdAt)}
                        </span>
                      </div>
                      <p className="text-[11.5px] text-[#A4AEA5] mt-0.5 line-clamp-1">
                        {payload.moves[0].note || "Added 1 calm move forward."}
                      </p>
                    </div>
                  </div>
                )}

                {/* ONE CLEAR MAIN ACTION + Quiet secondary AI pivot */}
                <div className="pt-1 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setLogPrefill(null);
                      setLogOpen(true);
                    }}
                    className="wl-btn-primary"
                  >
                    Add today&apos;s move
                  </button>
                  <button
                    type="button"
                    onClick={() => setPivotOpen(true)}
                    className="wl-btn-secondary flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 text-[#B7FF00]" />
                    Tired or shy? Get a 5-min start
                  </button>
                </div>
              </motion.section>
            )}

            {/* ==================== TAB 2: CREW & SPARKS ==================== */}
            {tab === "crew" && (
              <motion.section
                key="crew"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-4 pt-1"
              >
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B7FF00]">
                      Async · Zero rankings
                    </p>
                    <h1 className="text-[26px] font-extrabold tracking-tight text-[#F4F7F2] leading-tight mt-0.5">
                      {payload.crew.name}
                    </h1>
                  </div>
                  <span className="rounded-full border border-white/10 bg-[#0E1410] px-2.5 py-1 text-[10.5px] font-extrabold text-[#B7FF00] tracking-wider">
                    {payload.crew.code}
                  </span>
                </div>

                {/* Members strip with async local clocks (India / UK / US magic!) */}
                <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                  {payload.members.map((m) => {
                    const clock = getLocalClockLabel(m.timezone);
                    return (
                      <div
                        key={m.id}
                        className="wl-card shrink-0 w-[112px] p-3 flex flex-col gap-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-extrabold text-[#101800]"
                            style={{ backgroundColor: m.avatarColor }}
                          >
                            {m.initials}
                          </div>
                          {m.isPaused && (
                            <span className="text-[9px] font-bold rounded-full bg-[#F5C26B]/18 text-[#F5C26B] px-1.5 py-0.5">
                              Pause
                            </span>
                          )}
                        </div>
                        <div className="text-[12.5px] font-bold text-[#F4F7F2] truncate">
                          {m.name}
                        </div>
                        <div
                          className="text-[10px] text-[#A4AEA5] truncate"
                          suppressHydrationWarning
                        >
                          {m.city}
                          {clock ? ` · ${clock}` : ""}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* ONE Main Action on Crew: Invite */}
                <button
                  type="button"
                  onClick={handleCopyInvite}
                  className="wl-btn-primary flex items-center justify-center gap-2"
                >
                  {copiedInvite ? (
                    <>
                      <Check className="w-4 h-4" />
                      Invite link copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Invite a friend
                    </>
                  )}
                </button>

                {/* Equal-dignity shared timeline */}
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5]">
                    <span>Shared timeline</span>
                    <span>No calories · No rank</span>
                  </div>

                  {payload.moves.length === 0 ? (
                    <div className="wl-card p-6 text-center space-y-2">
                      <p className="text-[14px] font-bold text-[#F4F7F2]">
                        Your line is ready for Spark #1
                      </p>
                      <p className="text-[12px] text-[#A4AEA5]">
                        Even a 5-minute walk starts the curve together.
                      </p>
                    </div>
                  ) : (
                    payload.moves.slice(0, 16).map((mv) => {
                      const isRest = mv.kind === "rest";
                      const pickerOpen = openSparkPickerId === mv.id;
                      return (
                        <div
                          key={mv.id}
                          className={`p-3.5 rounded-[18px] border transition ${
                            isRest
                              ? "border-[#7CE8B5]/22 bg-[#0C1712]"
                              : "wl-card"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className="w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-extrabold text-[#101800] shrink-0"
                              style={{ backgroundColor: mv.memberColor }}
                            >
                              {mv.memberInitials}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[13px] font-bold text-[#F4F7F2] truncate">
                                  {mv.memberName}
                                  <span className="text-[#A4AEA5] font-medium text-[11px] ml-1.5">
                                    {mv.memberCity}
                                  </span>
                                </span>
                                <span className="text-[10px] text-[#A4AEA5] shrink-0">
                                  {formatRelativeTime(mv.createdAt)}
                                </span>
                              </div>

                              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                {isRest ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#7CE8B5]/12 text-[#7CE8B5] px-2 py-0.5 text-[10.5px] font-bold">
                                    <HeartHandshake className="w-3 h-3" />
                                    Mindful rest
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#B7FF00]/12 text-[#B7FF00] px-2 py-0.5 text-[10.5px] font-bold">
                                    <CategoryIcon
                                      category={mv.category}
                                      className="w-3 h-3"
                                    />
                                    1 Move · {CATEGORY_META[mv.category].shortLabel}
                                  </span>
                                )}
                                {!isRest && !mv.isDurationPrivate && mv.durationMinutes && (
                                  <span className="text-[10.5px] text-[#A4AEA5]">
                                    {mv.durationMinutes} min
                                  </span>
                                )}
                                {!isRest && mv.isDurationPrivate && (
                                  <span className="inline-flex items-center gap-0.5 text-[10px] text-[#A4AEA5]/75">
                                    <Lock className="w-2.5 h-2.5" /> time private
                                  </span>
                                )}
                                {mv.aiSuggested && (
                                  <span className="text-[10px] text-[#B7FF00]/80">
                                    · AI pivot
                                  </span>
                                )}
                              </div>

                              {mv.note && (
                                <p className="mt-2 text-[12.5px] text-[#E4ECE5] leading-snug">
                                  {mv.note}
                                </p>
                              )}

                              {/* Warm Sparks row */}
                              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                                {mv.sparks.map((sp) => (
                                  <span
                                    key={sp.id}
                                    className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-[#D8E5DA]"
                                  >
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#B7FF00]" />
                                    <strong className="font-bold">{sp.memberName}:</strong>{" "}
                                    {sp.message}
                                  </span>
                                ))}
                                <button
                                  type="button"
                                  onClick={() =>
                                    setOpenSparkPickerId(pickerOpen ? null : mv.id)
                                  }
                                  className="inline-flex items-center gap-1 rounded-full border border-[#B7FF00]/30 bg-[#B7FF00]/8 px-2.5 py-0.5 text-[10px] font-bold text-[#B7FF00] hover:bg-[#B7FF00]/18 transition cursor-pointer"
                                >
                                  <Sparkles className="w-2.5 h-2.5" />
                                  Spark
                                </button>
                              </div>

                              {pickerOpen && (
                                <div className="mt-2 flex flex-wrap gap-1.5 pt-2 border-t border-white/8">
                                  {SPARK_TEMPLATES.map((tpl) => (
                                    <button
                                      key={tpl}
                                      type="button"
                                      disabled={sparkingMoveId === mv.id}
                                      onClick={() => handleSendSpark(mv.id, tpl)}
                                      className="rounded-full border border-white/14 bg-[#151F16] px-2.5 py-1 text-[10.5px] font-semibold text-[#F4F7F2] hover:border-[#B7FF00]/60 hover:text-[#B7FF00] transition cursor-pointer"
                                    >
                                      {tpl}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </motion.section>
            )}

            {/* ==================== TAB 3: ARC (PROGRESS & SHARE) ==================== */}
            {tab === "arc" && (
              <motion.section
                key="arc"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-4 pt-1"
              >
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B7FF00]">
                    Bend, don&apos;t break
                  </p>
                  <h1 className="text-[26px] font-extrabold tracking-tight text-[#F4F7F2] leading-tight mt-0.5">
                    Your shared arc
                  </h1>
                </div>

                {/* Rolling 5-Week Rhythm (replaces brittle zero-out streaks!) */}
                <div className="wl-card p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <div className="text-[13px] font-bold text-[#F4F7F2]">
                        Rolling weekly rhythm
                      </div>
                      <div className="text-[11px] text-[#A4AEA5]">
                        Missed days never erase past weeks
                      </div>
                    </div>
                    <span className="text-[13px] font-extrabold text-[#B7FF00] tabular-nums">
                      {payload.stats.activeWeeksCount}/{payload.stats.totalWeeksWindow}
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {payload.stats.weeklyRhythm.map((wk) => {
                      const heightPct = wk.hasActivity
                        ? Math.min(100, 32 + wk.moves * 14)
                        : 14;
                      return (
                        <div
                          key={wk.weekLabel}
                          className="flex flex-col items-center gap-1.5"
                        >
                          <div className="w-full h-16 rounded-[10px] bg-white/5 flex items-end p-1 overflow-hidden">
                            <div
                              className="w-full rounded-[6px] transition-all duration-500"
                              style={{
                                height: `${heightPct}%`,
                                backgroundColor: wk.hasActivity
                                  ? "#B7FF00"
                                  : "rgba(164,174,165,0.22)",
                              }}
                            />
                          </div>
                          <span className="text-[10px] font-semibold text-[#A4AEA5]">
                            {wk.weekLabel}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* AI Calm Crew Rhythm Insight */}
                <div className="wl-card p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#B7FF00]">
                      <Sparkles className="w-3.5 h-3.5" />
                      Crew rhythm insight
                    </span>
                    <button
                      type="button"
                      onClick={() => refreshInsight(payload.crew.code)}
                      disabled={loadingInsight}
                      className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#A4AEA5] hover:text-[#F4F7F2] cursor-pointer"
                    >
                      <RefreshCw
                        className={`w-3 h-3 ${loadingInsight ? "animate-spin" : ""}`}
                      />
                      Refresh
                    </button>
                  </div>

                  {loadingInsight || !insight ? (
                    <p className="text-[12px] text-[#A4AEA5] py-1">
                      Reading your crew&apos;s gentle rhythm...
                    </p>
                  ) : (
                    <>
                      <h3 className="text-[15px] font-extrabold text-[#F4F7F2]">
                        {insight.headline}
                      </h3>
                      <p className="text-[12px] text-[#A4AEA5] leading-relaxed">
                        {insight.observation}
                      </p>
                      <div className="pt-2 border-t border-white/8 text-[11.5px] text-[#D8E7CB]">
                        <strong className="text-[#B7FF00]">Next tiny step:</strong>{" "}
                        {insight.nextTinyStep}
                      </div>
                      <div className="text-[10px] text-[#A4AEA5]/75">
                        Source:{" "}
                        {insight.source === "gemini"
                          ? "Gemini AI"
                          : insight.source === "groq"
                            ? "Groq AI"
                            : "Local pattern engine"}
                      </div>
                    </>
                  )}
                </div>

                {/* Movement diversity mix */}
                {categoryEntries.length > 0 && (
                  <div className="wl-card p-4">
                    <div className="text-[12px] font-bold text-[#F4F7F2] mb-2.5">
                      Every style counted equally
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {categoryEntries.map(([cat, count]) => (
                        <span
                          key={cat}
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0A100B] px-2.5 py-1 text-[11px] font-semibold text-[#E6ECE7]"
                        >
                          <CategoryIcon
                            category={cat as MoveCategory}
                            className="w-3 h-3 text-[#B7FF00]"
                          />
                          {CATEGORY_META[cat as MoveCategory].shortLabel} · {count}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Shareable Spotify-Wrapped-style Milestone Poster + ONE Main CTA */}
                <MilestonePoster payload={payload} />
              </motion.section>
            )}

            {/* ==================== TAB 4: YOU (PROFILE, PAUSE & AI) ==================== */}
            {tab === "you" && (
              <motion.section
                key="you"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-4 pt-1"
              >
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B7FF00]">
                    Zero pressure controls
                  </p>
                  <h1 className="text-[26px] font-extrabold tracking-tight text-[#F4F7F2] leading-tight mt-0.5">
                    {activeMember?.name ?? "You"}
                  </h1>
                </div>

                {/* Active profile card */}
                {activeMember && (
                  <div className="wl-card p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-11 h-11 rounded-full flex items-center justify-center text-[14px] font-extrabold text-[#101800] shrink-0"
                        style={{ backgroundColor: activeMember.avatarColor }}
                      >
                        {activeMember.initials}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[14px] font-extrabold text-[#F4F7F2] truncate">
                          {activeMember.name} · {activeMember.city}
                        </div>
                        <div className="text-[11.5px] text-[#A4AEA5] truncate">
                          {activeMember.goalStyle}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCrewSheetMode("switch");
                        setCrewSheetOpen(true);
                      }}
                      className="wl-pill-action shrink-0"
                    >
                      Switch
                    </button>
                  </div>
                )}

                {/* Guilt-free Life Happened / Pause Mode */}
                <div className="wl-card p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      {activeMember?.isPaused ? (
                        <PauseCircle className="w-5 h-5 text-[#F5C26B] shrink-0 mt-0.5" />
                      ) : (
                        <PlayCircle className="w-5 h-5 text-[#7CE8B5] shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="text-[13.5px] font-bold text-[#F4F7F2]">
                          Life Happened / Pause Mode
                        </div>
                        <p className="text-[11.5px] text-[#A4AEA5] mt-0.5 leading-snug">
                          Exams, travel, caregiving, or tired weeks? Pause softly so
                          friends never think you quit.
                        </p>
                      </div>
                    </div>
                  </div>
                  {!activeMember?.isPaused && (
                    <input
                      id="pause-reason"
                      name="pauseReason"
                      aria-label="Optional pause note"
                      value={pauseReason}
                      onChange={(e) => setPauseReason(e.target.value)}
                      maxLength={80}
                      placeholder="Short note (optional)"
                      className="w-full rounded-[12px] border border-white/10 bg-[#0A0F0B] px-3 py-2 text-[12px] text-[#F4F7F2] placeholder:text-[#A4AEA5]/55 focus:border-[#B7FF00]/45 focus:outline-none"
                    />
                  )}
                  <button
                    type="button"
                    onClick={handleTogglePause}
                    disabled={updatingPause}
                    className="wl-btn-secondary !py-2.5 !text-[12.5px]"
                  >
                    {updatingPause
                      ? "Updating..."
                      : activeMember?.isPaused
                        ? "Resume calmly"
                        : "Pause my spot (no guilt)"}
                  </button>
                </div>

                {/* ONE Main Action on You: AI Quick Start */}
                <button
                  type="button"
                  onClick={() => setPivotOpen(true)}
                  className="wl-btn-primary flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  Open 10s AI Quick Start
                </button>

                {/* Create or join another crew */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCrewSheetMode("create");
                      setCrewSheetOpen(true);
                    }}
                    className="wl-btn-secondary !text-[12px] !py-2.5"
                  >
                    New crew
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCrewSheetMode("join");
                      setCrewSheetOpen(true);
                    }}
                    className="wl-btn-secondary !text-[12px] !py-2.5"
                  >
                    Join by code
                  </button>
                </div>

                {/* Honest Stack & Safety Transparency Card */}
                <div className="wl-card p-3.5 space-y-2 text-[11px] text-[#A4AEA5]">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5 text-[#B7FF00]" />
                      Storage
                    </span>
                    <span className="font-bold text-[#F4F7F2]">
                      {payload.storageMode === "mongodb"
                        ? "MongoDB Atlas (live)"
                        : "Local demo store"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#B7FF00]" />
                      AI Engine
                    </span>
                    <span className="font-bold text-[#F4F7F2]">
                      {payload.aiMode === "gemini"
                        ? "Google Gemini API"
                        : payload.aiMode === "groq"
                          ? "Groq LLM API"
                          : "Vetted safe fallback"}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-white/8 flex items-start gap-2 leading-relaxed">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#7CE8B5] shrink-0 mt-0.5" />
                    <span>
                      Wayline offers gentle wellness nudges only — never medical advice,
                      extreme diets, fines, or shaming leaderboards. Fictional demo profiles.
                    </span>
                  </div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </main>

        {/* Celebration Toast */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              className="pointer-events-none absolute bottom-[84px] left-5 right-5 z-40 flex justify-center"
            >
              <div className="rounded-full border border-[#B7FF00]/45 bg-[#121D12]/95 backdrop-blur-md px-4 py-2 text-[12px] font-bold text-[#B7FF00] shadow-xl">
                {toast}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Rounded Glass Bottom Bar (exact Slide 15 style!) */}
        <nav
          className="absolute bottom-4 left-5 right-5 z-30 flex justify-center pointer-events-none"
          aria-label="Primary navigation"
        >
          <div className="wl-bottom-bar pointer-events-auto w-full max-w-[330px] px-2.5 py-2 grid grid-cols-4 gap-1">
            {(
              [
                { id: "trail", label: "Trail", Icon: Home },
                { id: "crew", label: "Crew", Icon: Users },
                { id: "arc", label: "Arc", Icon: BarChart3 },
                { id: "you", label: "You", Icon: User },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-full transition cursor-pointer ${
                    active
                      ? "text-[#B7FF00] bg-[#B7FF00]/12"
                      : "text-[#A4AEA5] hover:text-[#F4F7F2]"
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2.4 : 1.9} />
                  <span className="text-[9.5px] font-bold leading-none">{label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Slide-up Sheets */}
        <LogMoveSheet
          open={logOpen}
          onClose={() => setLogOpen(false)}
          memberName={activeMember?.name ?? "You"}
          prefill={logPrefill}
          submitting={loggingMove}
          onSubmit={handleLogMove}
          onOpenPivot={() => setPivotOpen(true)}
        />

        <FrictionPivotSheet
          open={pivotOpen}
          onClose={() => setPivotOpen(false)}
          aiMode={payload.aiMode}
          onUseSuggestion={(prefill) => {
            setLogPrefill(prefill);
            setLogOpen(true);
          }}
        />

        <CrewSwitchSheet
          open={crewSheetOpen}
          onClose={() => setCrewSheetOpen(false)}
          initialMode={crewSheetMode}
          initialJoinCode={initialJoinCode}
          payload={payload}
          activeMemberId={activeMember?.id ?? ""}
          onSelectMember={(member) => {
            setActiveMemberId(member.id);
            persistSession(payload.crew.code, member.id);
            showToast(`Viewing as ${member.name}`);
          }}
          onCrewLoaded={handleCrewLoaded}
        />
      </div>
    </div>
  );
}
