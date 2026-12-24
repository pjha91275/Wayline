import type {
  CrewDTO,
  LivingLinePoint,
  MemberDTO,
  MoveCategory,
  MoveDTO,
  WeeklyRhythmBucket,
} from "@/types";

export const MILESTONE_STEPS = [10, 25, 50, 100, 150, 250, 500];

export function getDayKey(date: Date = new Date()): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatShortDate(dayKey: string): string {
  const [y, m, d] = dayKey.split("-").map(Number);
  if (!y || !m || !d) return dayKey;
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function formatRelativeTime(iso: string): string {
  const now = Date.now();
  const then = new Date(iso).getTime();
  const diffMin = Math.max(0, Math.floor((now - then) / 60000));
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  const diffDays = Math.floor(diffHrs / 24);
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function getLocalClockLabel(timezone: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: timezone,
    }).format(new Date());
  } catch {
    return "";
  }
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "W";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function generateCrewCode(name: string): string {
  const prefix = name
    .replace(/[^a-zA-Z]/g, "")
    .toUpperCase()
    .slice(0, 3)
    .padEnd(3, "W");
  const num = Math.floor(100 + Math.random() * 900);
  return `${prefix}-${num}`;
}

export function getNextMilestone(totalMoves: number, preferredTarget?: number): number {
  const steps = [...MILESTONE_STEPS];
  if (preferredTarget && !steps.includes(preferredTarget)) {
    steps.push(preferredTarget);
    steps.sort((a, b) => a - b);
  }
  return steps.find((step) => step > totalMoves) ?? Math.ceil((totalMoves + 25) / 50) * 50;
}

/**
 * Builds the signature "Living Line" trajectory points for the past 18 days.
 * CORE PRODUCT RULE: Bend, don't break!
 * - Every move lifts the curve gently upward.
 * - Rest days create a serene gentle plateau/slight dip (never 0).
 * - Unlogged gap days dip slightly, ready to be lifted by the next move.
 */
export function buildLivingLine(moves: MoveDTO[], windowDays = 18): LivingLinePoint[] {
  const byDay = new Map<string, MoveDTO[]>();
  for (const m of moves) {
    const arr = byDay.get(m.dayKey) ?? [];
    arr.push(m);
    byDay.set(m.dayKey, arr);
  }

  const today = new Date();
  const points: LivingLinePoint[] = [];
  let momentum = 18; // Never starts or drops to zero

  for (let i = windowDays - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i));
    const dayKey = getDayKey(d);
    const dayEntries = byDay.get(dayKey) ?? [];
    const realMoves = dayEntries.filter((e) => e.kind === "move");
    const restDays = dayEntries.filter((e) => e.kind === "rest");

    let kind: "move" | "rest" | "gap" = "gap";
    let headline = "Quiet day — line holds steady";

    if (realMoves.length > 0) {
      kind = "move";
      // Smooth logarithmic lift so 1 move matters almost as much as 3 (equal dignity)
      const lift = 6 + Math.min(realMoves.length - 1, 3) * 2.2;
      momentum = Math.min(96, momentum + lift);
      const uniqueNames = Array.from(new Set(realMoves.map((r) => r.memberName)));
      headline =
        uniqueNames.length === 1
          ? `${uniqueNames[0]} moved the line`
          : `${uniqueNames.slice(0, 2).join(" & ")}${uniqueNames.length > 2 ? ` +${uniqueNames.length - 2}` : ""} moved`;
    } else if (restDays.length > 0) {
      kind = "rest";
      // Rest day gently holds/curves softly — zero shame
      momentum = Math.max(16, momentum - 0.8);
      headline = `${restDays[0].memberName} took a mindful rest`;
    } else {
      kind = "gap";
      // Gentle bend downward — NEVER resets to zero!
      momentum = Math.max(14, momentum - 3.6);
    }

    const memberInitials = Array.from(
      new Set(dayEntries.map((e) => e.memberInitials))
    ).slice(0, 3);

    points.push({
      index: windowDays - 1 - i,
      dayKey,
      label: formatShortDate(dayKey),
      y: Number(momentum.toFixed(1)),
      kind,
      count: realMoves.length,
      memberInitials,
      headline,
    });
  }

  return points;
}

export function buildCrewStats(crew: CrewDTO, moves: MoveDTO[], members: MemberDTO[]) {
  const realMoves = moves.filter((m) => m.kind === "move");
  const totalMoves = realMoves.length;
  const totalRestDays = moves.filter((m) => m.kind === "rest").length;
  const nextMilestone = getNextMilestone(totalMoves, crew.milestoneTarget);
  const prevMilestone =
    [...MILESTONE_STEPS].reverse().find((s) => s < nextMilestone && s <= totalMoves) ?? 0;
  const span = Math.max(1, nextMilestone - prevMilestone);
  const progressPct = Math.min(100, Math.round(((totalMoves - prevMilestone) / span) * 100));

  const todayKey = getDayKey(new Date());
  const movesToday = realMoves.filter((m) => m.dayKey === todayKey).length;

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);
  const sevenKey = getDayKey(sevenDaysAgo);
  const recentWeekMoves = realMoves.filter((m) => m.dayKey >= sevenKey);
  const uniqueMoversThisWeek = new Set(recentWeekMoves.map((m) => m.memberId)).size;

  // Rolling 5-week rhythm (never zeroed out!)
  const weeklyRhythm: WeeklyRhythmBucket[] = [];
  const now = new Date();
  let activeWeeksCount = 0;
  for (let w = 4; w >= 0; w--) {
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - w * 7 - 6));
    const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - w * 7));
    const startKey = getDayKey(start);
    const endKey = getDayKey(end);
    const inWeek = realMoves.filter((m) => m.dayKey >= startKey && m.dayKey <= endKey);
    const activeDays = new Set(inWeek.map((m) => m.dayKey)).size;
    if (inWeek.length > 0) activeWeeksCount++;
    weeklyRhythm.push({
      weekLabel: w === 0 ? "Now" : `${w}w ago`,
      activeDays,
      moves: inWeek.length,
      hasActivity: inWeek.length > 0,
    });
  }

  // Time-of-day magic window (honest pattern insight)
  let morning = 0;
  let afternoon = 0;
  let evening = 0;
  const categoryMix: Record<MoveCategory, number> = {
    walk: 0,
    yoga: 0,
    stretch: 0,
    bodyweight: 0,
    gym: 0,
    play: 0,
  };

  for (const m of realMoves) {
    categoryMix[m.category] = (categoryMix[m.category] ?? 0) + 1;
    const hr = new Date(m.createdAt).getHours();
    if (hr >= 5 && hr < 12) morning++;
    else if (hr >= 12 && hr < 17) afternoon++;
    else evening++;
  }

  const bestWindowLabel =
    morning >= afternoon && morning >= evening
      ? "Mornings"
      : evening >= afternoon
        ? "Evenings"
        : "Afternoons";

  return {
    totalMoves,
    totalRestDays,
    milestoneTarget: crew.milestoneTarget,
    nextMilestone,
    progressPct,
    activeWeeksCount,
    totalWeeksWindow: 5,
    weeklyRhythm,
    movesToday,
    movesThisWeek: recentWeekMoves.length,
    uniqueMoversThisWeek: Math.min(uniqueMoversThisWeek, members.length),
    bestWindowLabel,
    categoryMix,
  };
}
