export type MoveCategory =
  | "walk"
  | "yoga"
  | "stretch"
  | "bodyweight"
  | "gym"
  | "play";

export type EffortFeel = "easy" | "steady" | "strong";

export type MoveKind = "move" | "rest";

export type MoodOption =
  | "low_energy"
  | "short_time"
  | "nervous_gym"
  | "ready";

export type PlaceOption = "home" | "outdoors" | "gym";

export type DurationOption = 5 | 10 | 20;

export interface SparkReaction {
  id: string;
  memberId: string;
  memberName: string;
  message: string;
  createdAt: string;
}

export interface MemberDTO {
  id: string;
  crewId: string;
  name: string;
  initials: string;
  avatarColor: string;
  city: string;
  timezone: string;
  goalStyle: string;
  isPaused: boolean;
  pauseReason: string | null;
  pausedAt: string | null;
  isGuestDemo: boolean;
  createdAt: string;
}

export interface MoveDTO {
  id: string;
  crewId: string;
  memberId: string;
  memberName: string;
  memberInitials: string;
  memberColor: string;
  memberCity: string;
  category: MoveCategory;
  effortFeel: EffortFeel;
  note: string;
  durationMinutes: number | null;
  isDurationPrivate: boolean;
  kind: MoveKind;
  aiSuggested: boolean;
  sparks: SparkReaction[];
  dayKey: string;
  createdAt: string;
}

export interface CrewDTO {
  id: string;
  code: string;
  name: string;
  tagline: string;
  isDemo: boolean;
  milestoneTarget: number;
  createdAt: string;
}

export interface LivingLinePoint {
  index: number;
  dayKey: string;
  label: string;
  y: number; // Relative momentum height (never snaps to 0!)
  kind: "move" | "rest" | "gap";
  count: number;
  memberInitials: string[];
  headline: string;
}

export interface WeeklyRhythmBucket {
  weekLabel: string;
  activeDays: number;
  moves: number;
  hasActivity: boolean;
}

export interface CrewPayload {
  crew: CrewDTO;
  members: MemberDTO[];
  moves: MoveDTO[];
  livingLine: LivingLinePoint[];
  stats: {
    totalMoves: number;
    totalRestDays: number;
    milestoneTarget: number;
    nextMilestone: number;
    progressPct: number;
    activeWeeksCount: number;
    totalWeeksWindow: number;
    weeklyRhythm: WeeklyRhythmBucket[];
    movesToday: number;
    movesThisWeek: number;
    uniqueMoversThisWeek: number;
    bestWindowLabel: string;
    categoryMix: Record<MoveCategory, number>;
  };
  storageMode: "mongodb" | "local-demo";
  aiMode: "gemini" | "groq" | "local-vetted";
}

export interface PivotSuggestion {
  title: string;
  category: MoveCategory;
  durationMinutes: number;
  effortFeel: EffortFeel;
  whyItFits: string;
  steps: string[];
  confidenceTip: string;
  safetyNote: string;
  source: "gemini" | "groq" | "local-vetted";
  isSafetyHalt?: boolean;
}

export interface InsightResponse {
  headline: string;
  observation: string;
  nextTinyStep: string;
  comeBackDraft: string;
  source: "gemini" | "groq" | "local-vetted";
}

export const CATEGORY_META: Record<
  MoveCategory,
  {
    label: string;
    shortLabel: string;
    description: string;
    accentHint: string;
    iconName:
      | "Footprints"
      | "Flower2"
      | "Sparkles"
      | "Activity"
      | "Dumbbell"
      | "Music";
  }
> = {
  walk: {
    label: "Walk",
    shortLabel: "Walk",
    description: "Hallway, park, errands, or evening stroll",
    accentHint: "#B7FF00",
    iconName: "Footprints",
  },
  yoga: {
    label: "Yoga",
    shortLabel: "Yoga",
    description: "Gentle flow, breathwork, or mat stretch",
    accentHint: "#A8F0A0",
    iconName: "Flower2",
  },
  stretch: {
    label: "Stretch",
    shortLabel: "Stretch",
    description: "Desk break, chair mobility, or unwind",
    accentHint: "#9CE8D8",
    iconName: "Sparkles",
  },
  bodyweight: {
    label: "Home Move",
    shortLabel: "Home",
    description: "Squats, wall push-ups, or core at home",
    accentHint: "#D4FF66",
    iconName: "Activity",
  },
  gym: {
    label: "Gym",
    shortLabel: "Gym",
    description: "Machines, weights, or treadmill at your pace",
    accentHint: "#C8FF38",
    iconName: "Dumbbell",
  },
  play: {
    label: "Play & Dance",
    shortLabel: "Play",
    description: "Dancing, cycling, sports, or stairs with music",
    accentHint: "#E5FF80",
    iconName: "Music",
  },
};

export const EFFORT_META: Record<
  EffortFeel,
  { label: string; hint: string }
> = {
  easy: { label: "Easy", hint: "Light & gentle" },
  steady: { label: "Steady", hint: "Good rhythm" },
  strong: { label: "Strong", hint: "Pushed a bit" },
};

export const SPARK_TEMPLATES = [
  "Glad you moved",
  "Needed this spark",
  "Every rep counts",
  "Welcome back",
] as const;

export const AVATAR_COLORS = [
  "#B7FF00",
  "#7CE8B5",
  "#D4FF66",
  "#8CCBFF",
  "#F5C26B",
  "#C7A8FF",
] as const;
