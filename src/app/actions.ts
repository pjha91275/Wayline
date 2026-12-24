"use server";

import { revalidatePath } from "next/cache";
import { logMove, toggleMemberPause } from "@/lib/store";
import type { EffortFeel, MoveCategory, MoveKind } from "@/types";

/**
 * Next.js Server Actions showcasing server-side mutations alongside API routes.
 */
export async function logMoveAction(input: {
  crewCode: string;
  memberId: string;
  category: MoveCategory;
  effortFeel: EffortFeel;
  note?: string;
  durationMinutes?: number | null;
  isDurationPrivate?: boolean;
  kind: MoveKind;
  aiSuggested?: boolean;
}) {
  const result = await logMove(input);
  revalidatePath("/");
  return result;
}

export async function togglePauseAction(input: {
  crewCode: string;
  memberId: string;
  isPaused: boolean;
  reason?: string;
}) {
  const payload = await toggleMemberPause(input);
  revalidatePath("/");
  return payload;
}
