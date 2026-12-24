import type { MoveCategory, EffortFeel, MoodOption, PlaceOption, DurationOption } from "@/types";

export interface VettedMove {
  id: string;
  title: string;
  category: MoveCategory;
  durationMinutes: DurationOption;
  moods: MoodOption[];
  places: PlaceOption[];
  effortFeel: EffortFeel;
  whyItFits: string;
  steps: string[];
  confidenceTip: string;
}

/**
 * Curated, beginner-safe, zero-medical-claim movement library.
 * Used both directly and as a strict grounding bank for the AI Friction Pivot
 * so the LLM never hallucinates extreme, unsafe, or exclusionary workouts.
 */
export const VETTED_MOVES: VettedMove[] = [
  {
    id: "hallway-reset",
    title: "5-Min Hallway or Balcony Walk",
    category: "walk",
    durationMinutes: 5,
    moods: ["low_energy", "short_time"],
    places: ["home", "outdoors"],
    effortFeel: "easy",
    whyItFits: "Zero shoes-or-gear drama — just light circulation to lift the fog.",
    steps: [
      "Stand up, roll your shoulders back twice, and take one slow breath.",
      "Walk gently around your room, balcony, or nearest lane for 4 minutes.",
      "Finish with 1 minute of slower steps and a glass of water.",
    ],
    confidenceTip: "Small walks count identically to 60-minute sessions on the Living Line.",
  },
  {
    id: "desk-chair-unwind",
    title: "Chair & Neck Unwind",
    category: "stretch",
    durationMinutes: 5,
    moods: ["low_energy", "short_time"],
    places: ["home"],
    effortFeel: "easy",
    whyItFits: "Designed for tired evenings, stiff joints, or between busy calls.",
    steps: [
      "Seated tall, gently tilt ear toward shoulder for 20 seconds each side.",
      "Do 6 slow shoulder circles backward and 6 gentle seated torso twists.",
      "Stand and reach both arms toward the ceiling for 3 slow breaths.",
    ],
    confidenceTip: "Comfort beats depth — stop anywhere that feels pleasant and easy.",
  },
  {
    id: "quiet-corner-gym",
    title: "Quiet Corner Confidence Trio",
    category: "gym",
    durationMinutes: 10,
    moods: ["nervous_gym", "short_time", "ready"],
    places: ["gym"],
    effortFeel: "easy",
    whyItFits: "No barbell rack needed. Pick one calm corner or machine and finish fast.",
    steps: [
      "Walk 3 minutes on the treadmill at a comfortable talking pace to settle in.",
      "Pick any seated machine (chest press or row) — 2 light sets of 8 slow reps.",
      "Stretch calves and chest for 1 minute, then call it a clean win.",
    ],
    confidenceTip: "Most gym-goers are focused on their own playlist — showing up for 10 min breaks the ice.",
  },
  {
    id: "gentle-morning-walk",
    title: "10-Min Rhythm Walk",
    category: "walk",
    durationMinutes: 10,
    moods: ["low_energy", "ready", "short_time"],
    places: ["outdoors"],
    effortFeel: "steady",
    whyItFits: "Works equally well at 6:30 AM in Jaipur or after dinner in London.",
    steps: [
      "Start with 2 minutes at an effortless stroll.",
      "Walk briskly enough to feel warm while still able to chat easily for 6 min.",
      "Ease back down for the final 2 minutes and notice how your head feels.",
    ],
    confidenceTip: "Leave your pace app closed today — just move forward.",
  },
  {
    id: "living-room-flow",
    title: "Gentle Grounding Yoga Flow",
    category: "yoga",
    durationMinutes: 10,
    moods: ["low_energy", "ready"],
    places: ["home"],
    effortFeel: "easy",
    whyItFits: "Calms a noisy mind while waking up hips, spine, and ankles.",
    steps: [
      "Start in gentle Cat-Cow for 8 slow breaths to wake up your back.",
      "Hold a soft Downward Dog or tabletop stretch for 30 seconds.",
      "Alternate slow lunges or forward folds, finishing in seated breathing.",
    ],
    confidenceTip: "Bend knees generously — yoga is about breathing, not touching toes.",
  },
  {
    id: "no-equipment-spark",
    title: "10-Min Home Starter Circuit",
    category: "bodyweight",
    durationMinutes: 10,
    moods: ["short_time", "ready"],
    places: ["home"],
    effortFeel: "steady",
    whyItFits: "Zero gear, apartment-friendly (no jumping), done before you overthink it.",
    steps: [
      "10 slow chair squats (or regular squats to a comfortable depth).",
      "8 wall or kitchen-counter push-ups at a controlled pace.",
      "20 seconds of gentle marching in place — repeat 2 to 3 calm rounds.",
    ],
    confidenceTip: "Pause whenever you need. Two smooth rounds already moves the crew forward.",
  },
  {
    id: "one-song-dance",
    title: "Two-Song Living Room Move",
    category: "play",
    durationMinutes: 10,
    moods: ["low_energy", "short_time", "ready"],
    places: ["home"],
    effortFeel: "steady",
    whyItFits: "When workouts feel boring, music turns movement into something you look forward to.",
    steps: [
      "Queue 2 songs you genuinely love right now.",
      "Move, sway, step-touch, or dance freely through song one.",
      "Slow down with big arm swings and side stretches on song two.",
    ],
    confidenceTip: "Fun counts double in real life — no one is grading your form.",
  },
  {
    id: "gym-explorer-20",
    title: "20-Min Friendly Machine Loop",
    category: "gym",
    durationMinutes: 20,
    moods: ["nervous_gym", "ready"],
    places: ["gym"],
    effortFeel: "steady",
    whyItFits: "Guided machines have visual diagrams on the side so you never guess setup.",
    steps: [
      "5 minutes easy treadmill or stationary bike warm-up.",
      "3 machines (leg press, seated row, chest press): 2 light sets of 10 reps each.",
      "3 minutes easy stretch near the mat area, hydrate, and head home proud.",
    ],
    confidenceTip: "Use the lightest pin first to feel the motion safely before adding anything.",
  },
  {
    id: "park-reset-20",
    title: "20-Min Outdoor Unwind Walk",
    category: "walk",
    durationMinutes: 20,
    moods: ["ready", "low_energy"],
    places: ["outdoors"],
    effortFeel: "steady",
    whyItFits: "A restorative walk that refreshes energy for beginners and regular movers alike.",
    steps: [
      "Head out for 10 minutes in one direction — no route stress.",
      "At the halfway mark, pause for 3 slow deep breaths.",
      "Walk back at a relaxed pace; optional podcast or phone call with family.",
    ],
    confidenceTip: "Turning it into a voice-call walk makes it fly by.",
  },
  {
    id: "full-home-strength",
    title: "20-Min Calm Strength Session",
    category: "bodyweight",
    durationMinutes: 20,
    moods: ["ready"],
    places: ["home"],
    effortFeel: "strong",
    whyItFits: "Balanced full-body session with zero equipment and clear pacing.",
    steps: [
      "3-min warm-up: arm circles, hip openers, gentle marching.",
      "3 rounds: 10 squats, 8 incline/floor push-ups, 10 glute bridges, 25s plank.",
      "4-min cool-down stretch for legs, hips, and shoulders.",
    ],
    confidenceTip: "Swap any movement for the easier option whenever your form tires.",
  },
  {
    id: "evening-deep-stretch",
    title: "20-Min Yoga & Mobility Reset",
    category: "yoga",
    durationMinutes: 20,
    moods: ["low_energy", "ready"],
    places: ["home", "outdoors"],
    effortFeel: "easy",
    whyItFits: "Gentle recovery movement that keeps the Living Line lifting on sore days.",
    steps: [
      "5 minutes calm nasal breathing and shoulder/neck release.",
      "10 minutes easy standing and seated stretches (hips, hamstrings, spine).",
      "5 minutes lying flat or resting legs up comfortably.",
    ],
    confidenceTip: "Recovery days protect your energy for months ahead.",
  },
];

export const SAFETY_KEYWORDS = [
  "chest pain",
  "heart",
  "dizzy",
  "faint",
  "injury",
  "injured",
  "torn",
  "fracture",
  "surgery",
  "severe pain",
  "sharp pain",
  "bleeding",
  "pregnant",
  "pregnancy",
  "doctor",
  "prescription",
  "diagnosis",
  "starve",
  "fasting 72",
  "extreme diet",
  "pain in my",
  "hurts to breathe",
];

export function hasSafetyTrigger(text: string | undefined): boolean {
  if (!text) return false;
  const normalized = text.toLowerCase();
  return SAFETY_KEYWORDS.some((kw) => normalized.includes(kw));
}

export function selectVettedFallback(
  mood: MoodOption,
  place: PlaceOption,
  duration: DurationOption
): VettedMove {
  // Score every vetted move for best fit without ever leaving the safe bank
  const scored = VETTED_MOVES.map((m) => {
    let score = 0;
    if (m.moods.includes(mood)) score += 4;
    if (m.places.includes(place)) score += 4;
    if (m.durationMinutes === duration) score += 3;
    else if (Math.abs(m.durationMinutes - duration) <= 5) score += 1;
    // Slight tie-breaker for nervous gym beginners
    if (mood === "nervous_gym" && m.category === "gym") score += 2;
    return { move: m, score };
  }).sort((a, b) => b.score - a.score);

  return scored[0]?.move ?? VETTED_MOVES[0];
}
