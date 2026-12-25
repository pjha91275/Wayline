import { getActiveAiMode } from "./ai-coach";
import { buildCrewStats, buildLivingLine, generateCrewCode, getDayKey, getInitials } from "./line-math";
import { CrewModel, MemberModel, MoveModel } from "./models";
import { connectMongo, isMongoConfigured } from "./mongodb";
import { buildSeedData, DEMO_CREW_CODE } from "./seed-data";
import {
  AVATAR_COLORS,
  type CrewDTO,
  type CrewPayload,
  type EffortFeel,
  type MemberDTO,
  type MoveCategory,
  type MoveDTO,
  type MoveKind,
  type SparkReaction,
} from "@/types";

interface LocalState {
  crews: CrewDTO[];
  members: MemberDTO[];
  moves: MoveDTO[];
}

declare global {
  var _waylineLocalStore: LocalState | undefined;
}

function getLocalStore(): LocalState {
  if (!global._waylineLocalStore) {
    const seed = buildSeedData();
    global._waylineLocalStore = {
      crews: [seed.crew],
      members: seed.members,
      moves: seed.moves,
    };
  }
  return global._waylineLocalStore;
}

function cleanId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function toCrewPayload(
  crew: CrewDTO,
  members: MemberDTO[],
  moves: MoveDTO[],
  storageMode: "mongodb" | "local-demo"
): CrewPayload {
  const sortedMoves = [...moves].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const livingLine = buildLivingLine(sortedMoves, 18);
  const stats = buildCrewStats(crew, sortedMoves, members);

  return {
    crew,
    members,
    moves: sortedMoves,
    livingLine,
    stats,
    storageMode,
    aiMode: getActiveAiMode(),
  };
}

async function ensureMongoDemoSeeded(): Promise<void> {
  const existing = await CrewModel.findOne({ code: DEMO_CREW_CODE }).lean();
  if (existing) return;

  const seed = buildSeedData();
  try {
    await CrewModel.findOneAndUpdate(
      { code: DEMO_CREW_CODE },
      { $setOnInsert: seed.crew },
      { upsert: true, new: true }
    );
    await MemberModel.bulkWrite(
      seed.members.map((m) => ({
        updateOne: { filter: { id: m.id }, update: { $setOnInsert: m }, upsert: true },
      }))
    );
    await Promise.all(
      seed.moves.map((mv) =>
        MoveModel.findOneAndUpdate(
          { id: mv.id },
          { $setOnInsert: mv },
          { upsert: true }
        )
      )
    );
  } catch (err) {
    console.warn("[Wayline] Demo seed race safely ignored:", (err as Error).message);
  }
}

export async function getStorageHealth(): Promise<"mongodb" | "local-demo"> {
  if (!isMongoConfigured()) return "local-demo";
  try {
    const conn = await connectMongo();
    return conn ? "mongodb" : "local-demo";
  } catch {
    return "local-demo";
  }
}

export async function getCrewByCode(rawCode?: string | null): Promise<CrewPayload> {
  const code = (rawCode?.trim() || DEMO_CREW_CODE).toUpperCase();

  if (isMongoConfigured()) {
    try {
      await connectMongo();
      await ensureMongoDemoSeeded();

      let crewDoc = await CrewModel.findOne({ code }).lean();
      if (!crewDoc) {
        crewDoc = await CrewModel.findOne({ code: DEMO_CREW_CODE }).lean();
      }
      if (crewDoc) {
        const crew: CrewDTO = {
          id: crewDoc.id,
          code: crewDoc.code,
          name: crewDoc.name,
          tagline: crewDoc.tagline ?? "Every rep moves us forward",
          isDemo: Boolean(crewDoc.isDemo),
          milestoneTarget: crewDoc.milestoneTarget ?? 25,
          createdAt: crewDoc.createdAt,
        };
        const [memberDocs, moveDocs] = await Promise.all([
          MemberModel.find({ crewId: crew.id }).sort({ createdAt: 1 }).lean(),
          MoveModel.find({ crewId: crew.id }).sort({ createdAt: -1 }).limit(120).lean(),
        ]);

        const members: MemberDTO[] = memberDocs.map((m) => ({
          id: m.id,
          crewId: m.crewId,
          name: m.name,
          initials: m.initials,
          avatarColor: m.avatarColor,
          city: m.city,
          timezone: m.timezone,
          goalStyle: m.goalStyle,
          isPaused: Boolean(m.isPaused),
          pauseReason: m.pauseReason ?? null,
          pausedAt: m.pausedAt ?? null,
          isGuestDemo: Boolean(m.isGuestDemo),
          createdAt: m.createdAt,
        }));

        const moves: MoveDTO[] = moveDocs.map((mv) => ({
          id: mv.id,
          crewId: mv.crewId,
          memberId: mv.memberId,
          memberName: mv.memberName,
          memberInitials: mv.memberInitials,
          memberColor: mv.memberColor,
          memberCity: mv.memberCity,
          category: mv.category as MoveCategory,
          effortFeel: mv.effortFeel as EffortFeel,
          note: mv.note ?? "",
          durationMinutes: mv.durationMinutes ?? null,
          isDurationPrivate: Boolean(mv.isDurationPrivate),
          kind: mv.kind as MoveKind,
          aiSuggested: Boolean(mv.aiSuggested),
          sparks: (mv.sparks ?? []).map((sp) => ({
            id: sp.id,
            memberId: sp.memberId,
            memberName: sp.memberName,
            message: sp.message,
            createdAt: sp.createdAt,
          })),
          dayKey: mv.dayKey,
          createdAt: mv.createdAt,
        }));

        return toCrewPayload(crew, members, moves, "mongodb");
      }
    } catch (err) {
      console.warn("[Wayline] Falling back to local store:", (err as Error).message);
    }
  }

  const store = getLocalStore();
  const crew =
    store.crews.find((c) => c.code === code) ??
    store.crews.find((c) => c.code === DEMO_CREW_CODE)!;
  const members = store.members.filter((m) => m.crewId === crew.id);
  const moves = store.moves.filter((mv) => mv.crewId === crew.id);

  return toCrewPayload(crew, members, moves, "local-demo");
}

export async function createCrew(input: {
  crewName: string;
  creatorName: string;
  city?: string;
  timezone?: string;
  goalStyle?: string;
  milestoneTarget?: number;
}): Promise<{ payload: CrewPayload; member: MemberDTO }> {
  const nowIso = new Date().toISOString();
  const crewId = cleanId("crew");
  const code = generateCrewCode(input.crewName);

  const crew: CrewDTO = {
    id: crewId,
    code,
    name: input.crewName.trim(),
    tagline: "Private crew · 1 living line",
    isDemo: false,
    milestoneTarget: input.milestoneTarget ?? 25,
    createdAt: nowIso,
  };

  const member: MemberDTO = {
    id: cleanId("mem"),
    crewId,
    name: input.creatorName.trim(),
    initials: getInitials(input.creatorName),
    avatarColor: AVATAR_COLORS[0],
    city: input.city?.trim() || "Home",
    timezone: input.timezone || "Asia/Kolkata",
    goalStyle: input.goalStyle?.trim() || "Moving a little every week",
    isPaused: false,
    pauseReason: null,
    pausedAt: null,
    isGuestDemo: false,
    createdAt: nowIso,
  };

  if (isMongoConfigured()) {
    try {
      await connectMongo();
      // Retry invite code if collision occurs on unique index
      let uniqueCode = code;
      for (let attempt = 0; attempt < 8; attempt++) {
        const exists = await CrewModel.exists({ code: uniqueCode });
        if (!exists) break;
        uniqueCode =
          attempt < 5
            ? generateCrewCode(input.crewName)
            : `${generateCrewCode(input.crewName)}${Math.floor(Math.random() * 90 + 10)}`;
      }
      crew.code = uniqueCode;
      await CrewModel.create(crew);
      await MemberModel.create(member);
      const payload = await getCrewByCode(crew.code);
      return { payload, member };
    } catch (err) {
      console.warn("[Wayline] Mongo createCrew fallback:", (err as Error).message);
    }
  }

  const store = getLocalStore();
  store.crews.push(crew);
  store.members.push(member);
  return { payload: toCrewPayload(crew, [member], [], "local-demo"), member };
}

export async function joinCrew(input: {
  code: string;
  name: string;
  city?: string;
  timezone?: string;
  goalStyle?: string;
}): Promise<{ payload: CrewPayload; member: MemberDTO } | null> {
  const normalizedCode = input.code.trim().toUpperCase();
  const nowIso = new Date().toISOString();

  if (isMongoConfigured()) {
    try {
      await connectMongo();
      await ensureMongoDemoSeeded();
      const crewDoc = await CrewModel.findOne({ code: normalizedCode }).lean();
      if (!crewDoc) return null;

      // Re-attach to existing member if same name (case-insensitive) rejoins
      const existingMembers = await MemberModel.find({ crewId: crewDoc.id }).lean();
      const trimmedName = input.name.trim();
      const match = existingMembers.find(
        (m) => m.name.trim().toLowerCase() === trimmedName.toLowerCase()
      );
      if (match) {
        const member: MemberDTO = {
          id: match.id,
          crewId: match.crewId,
          name: match.name,
          initials: match.initials,
          avatarColor: match.avatarColor,
          city: match.city,
          timezone: match.timezone,
          goalStyle: match.goalStyle,
          isPaused: Boolean(match.isPaused),
          pauseReason: match.pauseReason ?? null,
          pausedAt: match.pausedAt ?? null,
          isGuestDemo: Boolean(match.isGuestDemo),
          createdAt: match.createdAt,
        };
        const payload = await getCrewByCode(crewDoc.code);
        return { payload, member };
      }

      const member: MemberDTO = {
        id: cleanId("mem"),
        crewId: crewDoc.id,
        name: trimmedName,
        initials: getInitials(trimmedName),
        avatarColor: AVATAR_COLORS[existingMembers.length % AVATAR_COLORS.length],
        city: input.city?.trim() || "Home",
        timezone: input.timezone || "UTC",
        goalStyle: input.goalStyle?.trim() || "Showing up without pressure",
        isPaused: false,
        pauseReason: null,
        pausedAt: null,
        isGuestDemo: false,
        createdAt: nowIso,
      };
      await MemberModel.create(member);
      const payload = await getCrewByCode(crewDoc.code);
      return { payload, member };
    } catch (err) {
      console.warn("[Wayline] Mongo joinCrew fallback:", (err as Error).message);
    }
  }

  const store = getLocalStore();
  const crew = store.crews.find((c) => c.code === normalizedCode);
  if (!crew) return null;

  const existingMembers = store.members.filter((m) => m.crewId === crew.id);
  const trimmedName = input.name.trim();
  const existingMatch = existingMembers.find(
    (m) => m.name.trim().toLowerCase() === trimmedName.toLowerCase()
  );
  if (existingMatch) {
    const moves = store.moves.filter((mv) => mv.crewId === crew.id);
    return {
      payload: toCrewPayload(crew, existingMembers, moves, "local-demo"),
      member: existingMatch,
    };
  }

  const member: MemberDTO = {
    id: cleanId("mem"),
    crewId: crew.id,
    name: trimmedName,
    initials: getInitials(trimmedName),
    avatarColor: AVATAR_COLORS[existingMembers.length % AVATAR_COLORS.length],
    city: input.city?.trim() || "Home",
    timezone: input.timezone || "UTC",
    goalStyle: input.goalStyle?.trim() || "Showing up without pressure",
    isPaused: false,
    pauseReason: null,
    pausedAt: null,
    isGuestDemo: false,
    createdAt: nowIso,
  };
  store.members.push(member);
  const members = store.members.filter((m) => m.crewId === crew.id);
  const moves = store.moves.filter((mv) => mv.crewId === crew.id);
  return { payload: toCrewPayload(crew, members, moves, "local-demo"), member };
}

export async function logMove(input: {
  crewCode: string;
  memberId: string;
  category: MoveCategory;
  effortFeel: EffortFeel;
  note?: string;
  durationMinutes?: number | null;
  isDurationPrivate?: boolean;
  kind: MoveKind;
  aiSuggested?: boolean;
}): Promise<{ payload: CrewPayload; move: MoveDTO } | null> {
  const normalizedCode = (input.crewCode || DEMO_CREW_CODE).trim().toUpperCase();
  const now = new Date();
  const nowIso = now.toISOString();
  const dayKey = getDayKey(now);

  if (isMongoConfigured()) {
    try {
      await connectMongo();
      await ensureMongoDemoSeeded();
      const crewDoc = await CrewModel.findOne({ code: normalizedCode }).lean();
      if (!crewDoc) return null;
      const memberDoc =
        (await MemberModel.findOne({ id: input.memberId, crewId: crewDoc.id }).lean()) ??
        (await MemberModel.findOne({ crewId: crewDoc.id }).lean());
      if (!memberDoc) return null;

      const move: MoveDTO = {
        id: cleanId("mv"),
        crewId: crewDoc.id,
        memberId: memberDoc.id,
        memberName: memberDoc.name,
        memberInitials: memberDoc.initials,
        memberColor: memberDoc.avatarColor,
        memberCity: memberDoc.city,
        category: input.category,
        effortFeel: input.effortFeel,
        note: (input.note ?? "").trim().slice(0, 180),
        durationMinutes: input.kind === "rest" ? null : (input.durationMinutes ?? null),
        isDurationPrivate: input.isDurationPrivate ?? true,
        kind: input.kind,
        aiSuggested: Boolean(input.aiSuggested),
        sparks: [],
        dayKey,
        createdAt: nowIso,
      };
      await MoveModel.create(move);

      // Logging a real move gently clears pause mode!
      if (input.kind === "move" && memberDoc.isPaused) {
        await MemberModel.updateOne(
          { id: memberDoc.id },
          { $set: { isPaused: false, pauseReason: null, pausedAt: null } }
        );
      }

      const payload = await getCrewByCode(crewDoc.code);
      return { payload, move };
    } catch (err) {
      console.warn("[Wayline] Mongo logMove fallback:", (err as Error).message);
    }
  }

  const store = getLocalStore();
  const crew =
    store.crews.find((c) => c.code === normalizedCode) ??
    store.crews.find((c) => c.code === DEMO_CREW_CODE);
  if (!crew) return null;

  const member =
    store.members.find((m) => m.id === input.memberId && m.crewId === crew.id) ??
    store.members.find((m) => m.crewId === crew.id);
  if (!member) return null;

  const move: MoveDTO = {
    id: cleanId("mv"),
    crewId: crew.id,
    memberId: member.id,
    memberName: member.name,
    memberInitials: member.initials,
    memberColor: member.avatarColor,
    memberCity: member.city,
    category: input.category,
    effortFeel: input.effortFeel,
    note: (input.note ?? "").trim().slice(0, 180),
    durationMinutes: input.kind === "rest" ? null : (input.durationMinutes ?? null),
    isDurationPrivate: input.isDurationPrivate ?? true,
    kind: input.kind,
    aiSuggested: Boolean(input.aiSuggested),
    sparks: [],
    dayKey,
    createdAt: nowIso,
  };

  store.moves.unshift(move);
  if (input.kind === "move" && member.isPaused) {
    member.isPaused = false;
    member.pauseReason = null;
    member.pausedAt = null;
  }

  const members = store.members.filter((m) => m.crewId === crew.id);
  const moves = store.moves.filter((mv) => mv.crewId === crew.id);
  return { payload: toCrewPayload(crew, members, moves, "local-demo"), move };
}

export async function addSparkToMove(input: {
  moveId: string;
  crewCode: string;
  memberId: string;
  memberName: string;
  message: string;
}): Promise<CrewPayload | null> {
  const spark: SparkReaction = {
    id: cleanId("sp"),
    memberId: input.memberId,
    memberName: input.memberName.trim() || "Friend",
    message: input.message.trim().slice(0, 120),
    createdAt: new Date().toISOString(),
  };

  if (isMongoConfigured()) {
    try {
      await connectMongo();
      const res = await MoveModel.updateOne(
        { id: input.moveId },
        { $push: { sparks: spark } }
      );
      if (res.matchedCount === 0) return null;
      return getCrewByCode(input.crewCode);
    } catch (err) {
      console.warn("[Wayline] Mongo addSpark fallback:", (err as Error).message);
    }
  }

  const store = getLocalStore();
  const move = store.moves.find((m) => m.id === input.moveId);
  if (!move) return null;
  move.sparks.push(spark);
  return getCrewByCode(input.crewCode);
}

export async function toggleMemberPause(input: {
  crewCode: string;
  memberId: string;
  isPaused: boolean;
  reason?: string;
}): Promise<CrewPayload | null> {
  const pauseReason = input.isPaused
    ? (input.reason?.trim() || "Taking a mindful life break").slice(0, 100)
    : null;
  const pausedAt = input.isPaused ? new Date().toISOString() : null;

  if (isMongoConfigured()) {
    try {
      await connectMongo();
      const res = await MemberModel.updateOne(
        { id: input.memberId },
        { $set: { isPaused: input.isPaused, pauseReason, pausedAt } }
      );
      if (res.matchedCount === 0) return null;
      return getCrewByCode(input.crewCode);
    } catch (err) {
      console.warn("[Wayline] Mongo pause fallback:", (err as Error).message);
    }
  }

  const store = getLocalStore();
  const member = store.members.find((m) => m.id === input.memberId);
  if (!member) return null;
  member.isPaused = input.isPaused;
  member.pauseReason = pauseReason;
  member.pausedAt = pausedAt;
  return getCrewByCode(input.crewCode);
}
