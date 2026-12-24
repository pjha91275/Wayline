import { getDayKey } from "./line-math";
import type { CrewDTO, MemberDTO, MoveDTO } from "@/types";

function daysAgoIso(daysAgo: number, hourLocal = 8, minute = 20): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  d.setUTCHours(hourLocal, minute, 0, 0);
  return d.toISOString();
}

export const DEMO_CREW_CODE = "WAY-DEMO";

/**
 * Fictional, globally inclusive demo crew designed to immediately showcase
 * how Wayline serves EVERY demographic — never real people's personal data.
 */
export function buildSeedData(): {
  crew: CrewDTO;
  members: MemberDTO[];
  moves: MoveDTO[];
} {
  const crewId = "crew-way-demo";

  const crew: CrewDTO = {
    id: crewId,
    code: DEMO_CREW_CODE,
    name: "Morning & Beyond",
    tagline: "3 time zones · 1 living line",
    isDemo: true,
    milestoneTarget: 25,
    createdAt: daysAgoIso(18, 6, 0),
  };

  const members: MemberDTO[] = [
    {
      id: "mem-priya",
      crewId,
      name: "Priya",
      initials: "PR",
      avatarColor: "#B7FF00",
      city: "Jaipur",
      timezone: "Asia/Kolkata",
      goalStyle: "Home yoga & evening walks",
      isPaused: false,
      pauseReason: null,
      pausedAt: null,
      isGuestDemo: true,
      createdAt: daysAgoIso(18, 6, 10),
    },
    {
      id: "mem-rajesh",
      crewId,
      name: "Rajesh",
      initials: "RJ",
      avatarColor: "#7CE8B5",
      city: "Jaipur",
      timezone: "Asia/Kolkata",
      goalStyle: "Morning park walk (58, joint-friendly)",
      isPaused: false,
      pauseReason: null,
      pausedAt: null,
      isGuestDemo: true,
      createdAt: daysAgoIso(18, 6, 12),
    },
    {
      id: "mem-maya",
      crewId,
      name: "Maya",
      initials: "MY",
      avatarColor: "#8CCBFF",
      city: "London",
      timezone: "Europe/London",
      goalStyle: "First-time gym goer · small wins",
      isPaused: false,
      pauseReason: null,
      pausedAt: null,
      isGuestDemo: true,
      createdAt: daysAgoIso(18, 7, 0),
    },
    {
      id: "mem-daniel",
      crewId,
      name: "Daniel",
      initials: "DN",
      avatarColor: "#F5C26B",
      city: "Austin",
      timezone: "America/Chicago",
      goalStyle: "Desk stretches & weekend play",
      isPaused: true,
      pauseReason: "Traveling for family week",
      pausedAt: daysAgoIso(2, 11, 0),
      isGuestDemo: true,
      createdAt: daysAgoIso(18, 12, 0),
    },
  ];

  const memberMap = new Map(members.map((m) => [m.id, m]));

  const entries: Array<{
    id: string;
    memberId: string;
    daysAgo: number;
    hour: number;
    category: MoveDTO["category"];
    effortFeel: MoveDTO["effortFeel"];
    note: string;
    durationMinutes: number | null;
    isDurationPrivate: boolean;
    kind: MoveDTO["kind"];
    aiSuggested?: boolean;
    sparks?: Array<{ fromId: string; message: string; hoursAfter: number }>;
  }> = [
    {
      id: "mv-17",
      memberId: "mem-priya",
      daysAgo: 17,
      hour: 7,
      category: "yoga",
      effortFeel: "easy",
      note: "First 10 minutes on the mat before chai.",
      durationMinutes: 10,
      isDurationPrivate: false,
      kind: "move",
      sparks: [{ fromId: "mem-rajesh", message: "Glad you moved", hoursAfter: 1 }],
    },
    {
      id: "mv-16",
      memberId: "mem-rajesh",
      daysAgo: 16,
      hour: 6,
      category: "walk",
      effortFeel: "easy",
      note: "Two slow rounds in Central Park garden.",
      durationMinutes: 20,
      isDurationPrivate: true,
      kind: "move",
    },
    {
      id: "mv-15",
      memberId: "mem-maya",
      daysAgo: 15,
      hour: 18,
      category: "gym",
      effortFeel: "easy",
      note: "Was nervous walking in — stayed in the quiet corner for 10 min and did it!",
      durationMinutes: 10,
      isDurationPrivate: false,
      kind: "move",
      aiSuggested: true,
      sparks: [
        { fromId: "mem-priya", message: "Needed this spark", hoursAfter: 2 },
        { fromId: "mem-daniel", message: "Every rep counts", hoursAfter: 5 },
      ],
    },
    {
      id: "mv-14",
      memberId: "mem-daniel",
      daysAgo: 14,
      hour: 15,
      category: "stretch",
      effortFeel: "easy",
      note: "Neck & chair stretch between meetings.",
      durationMinutes: 5,
      isDurationPrivate: true,
      kind: "move",
    },
    {
      id: "mv-13",
      memberId: "mem-priya",
      daysAgo: 13,
      hour: 19,
      category: "play",
      effortFeel: "steady",
      note: "Two songs dancing in the living room!",
      durationMinutes: 10,
      isDurationPrivate: false,
      kind: "move",
    },
    // Days 12 & 11 intentionally quiet to visibly demonstrate "Bend, don't break!"
    {
      id: "mv-10",
      memberId: "mem-rajesh",
      daysAgo: 10,
      hour: 6,
      category: "walk",
      effortFeel: "steady",
      note: "Morning breeze walk — picked the line right back up.",
      durationMinutes: 25,
      isDurationPrivate: true,
      kind: "move",
      sparks: [{ fromId: "mem-maya", message: "Welcome back", hoursAfter: 4 }],
    },
    {
      id: "mv-9",
      memberId: "mem-maya",
      daysAgo: 9,
      hour: 17,
      category: "walk",
      effortFeel: "easy",
      note: "Walked off exam stress near the river.",
      durationMinutes: 15,
      isDurationPrivate: false,
      kind: "move",
    },
    {
      id: "mv-8",
      memberId: "mem-daniel",
      daysAgo: 8,
      hour: 9,
      category: "bodyweight",
      effortFeel: "steady",
      note: "Wall push-ups + chair squats before coffee.",
      durationMinutes: 10,
      isDurationPrivate: false,
      kind: "move",
      aiSuggested: true,
    },
    {
      id: "mv-7",
      memberId: "mem-priya",
      daysAgo: 7,
      hour: 8,
      category: "yoga",
      effortFeel: "steady",
      note: "Back felt stiff — took it super gently.",
      durationMinutes: 15,
      isDurationPrivate: true,
      kind: "move",
    },
    {
      id: "mv-6",
      memberId: "mem-maya",
      daysAgo: 6,
      hour: 18,
      category: "gym",
      effortFeel: "steady",
      note: "Tried the seated row machine today. Felt way easier than expected!",
      durationMinutes: 20,
      isDurationPrivate: false,
      kind: "move",
      sparks: [{ fromId: "mem-priya", message: "Glad you moved", hoursAfter: 1 }],
    },
    {
      id: "mv-5",
      memberId: "mem-rajesh",
      daysAgo: 5,
      hour: 6,
      category: "walk",
      effortFeel: "steady",
      note: "Walked with a neighbor and laughed the whole way.",
      durationMinutes: 20,
      isDurationPrivate: true,
      kind: "move",
    },
    {
      id: "mv-4",
      memberId: "mem-priya",
      daysAgo: 4,
      hour: 17,
      category: "stretch",
      effortFeel: "easy",
      note: "Tiny 5-minute balcony unwind after a long day.",
      durationMinutes: 5,
      isDurationPrivate: false,
      kind: "move",
      aiSuggested: true,
    },
    {
      id: "mv-3",
      memberId: "mem-daniel",
      daysAgo: 3,
      hour: 11,
      category: "play",
      effortFeel: "steady",
      note: "Tossed a frisbee at the park with my nephew.",
      durationMinutes: 20,
      isDurationPrivate: true,
      kind: "move",
    },
    {
      id: "mv-2",
      memberId: "mem-daniel",
      daysAgo: 2,
      hour: 11,
      category: "stretch",
      effortFeel: "easy",
      note: "Taking a guilt-free pause while traveling to visit family.",
      durationMinutes: null,
      isDurationPrivate: true,
      kind: "rest",
      sparks: [{ fromId: "mem-rajesh", message: "Welcome back", hoursAfter: 2 }],
    },
    {
      id: "mv-2b",
      memberId: "mem-maya",
      daysAgo: 2,
      hour: 19,
      category: "bodyweight",
      effortFeel: "easy",
      note: "Too rainy for the gym — did 2 calm rounds at home.",
      durationMinutes: 10,
      isDurationPrivate: false,
      kind: "move",
    },
    {
      id: "mv-1",
      memberId: "mem-rajesh",
      daysAgo: 1,
      hour: 6,
      category: "walk",
      effortFeel: "steady",
      note: "Cool morning walk before Jaipur wakes up.",
      durationMinutes: 20,
      isDurationPrivate: true,
      kind: "move",
      sparks: [{ fromId: "mem-priya", message: "Needed this spark", hoursAfter: 3 }],
    },
    {
      id: "mv-1b",
      memberId: "mem-priya",
      daysAgo: 1,
      hour: 8,
      category: "yoga",
      effortFeel: "easy",
      note: "Slow breathing and hip openers.",
      durationMinutes: 10,
      isDurationPrivate: false,
      kind: "move",
    },
    {
      id: "mv-0",
      memberId: "mem-maya",
      daysAgo: 0,
      hour: Math.max(1, new Date().getUTCHours() - 2),
      category: "walk",
      effortFeel: "easy",
      note: "Got off the bus two stops early and walked home.",
      durationMinutes: 12,
      isDurationPrivate: false,
      kind: "move",
      sparks: [{ fromId: "mem-priya", message: "Every rep counts", hoursAfter: 1 }],
    },
  ];

  const moves: MoveDTO[] = entries.map((e) => {
    const member = memberMap.get(e.memberId)!;
    const createdAt = daysAgoIso(e.daysAgo, e.hour, 18);
    const dayKey = getDayKey(new Date(createdAt));
    return {
      id: e.id,
      crewId,
      memberId: member.id,
      memberName: member.name,
      memberInitials: member.initials,
      memberColor: member.avatarColor,
      memberCity: member.city,
      category: e.category,
      effortFeel: e.effortFeel,
      note: e.note,
      durationMinutes: e.durationMinutes,
      isDurationPrivate: e.isDurationPrivate,
      kind: e.kind,
      aiSuggested: Boolean(e.aiSuggested),
      dayKey,
      createdAt,
      sparks: (e.sparks ?? []).map((sp, idx) => {
        const sender = memberMap.get(sp.fromId)!;
        const sDate = new Date(new Date(createdAt).getTime() + sp.hoursAfter * 3600 * 1000);
        return {
          id: `${e.id}-sp-${idx}`,
          memberId: sender.id,
          memberName: sender.name,
          message: sp.message,
          createdAt: sDate.toISOString(),
        };
      }),
    };
  });

  // Return newest first
  moves.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return { crew, members, moves };
}
