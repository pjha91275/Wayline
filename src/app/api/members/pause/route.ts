import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { toggleMemberPause } from "@/lib/store";

const PauseSchema = z.object({
  crewCode: z.string().trim().min(2).max(24).default("WAY-DEMO"),
  memberId: z.string().trim().min(1).max(80),
  isPaused: z.boolean(),
  reason: z.string().trim().max(100).optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    const json = await req.json();
    const parsed = PauseSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid pause update." },
        { status: 400 }
      );
    }
    const payload = await toggleMemberPause(parsed.data);
    if (!payload) {
      return NextResponse.json({ error: "Member not found." }, { status: 404 });
    }
    return NextResponse.json(payload);
  } catch (err) {
    console.error("[PATCH /api/members/pause]", err);
    return NextResponse.json(
      { error: "Unable to update pause mode right now." },
      { status: 500 }
    );
  }
}
