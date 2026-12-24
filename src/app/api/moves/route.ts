import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { logMove } from "@/lib/store";

const LogMoveSchema = z.object({
  crewCode: z.string().trim().min(2).max(24).default("WAY-DEMO"),
  memberId: z.string().trim().min(1).max(80),
  category: z.enum(["walk", "yoga", "stretch", "bodyweight", "gym", "play"]),
  effortFeel: z.enum(["easy", "steady", "strong"]).default("easy"),
  note: z.string().trim().max(180).optional(),
  durationMinutes: z.number().int().min(1).max(240).nullable().optional(),
  isDurationPrivate: z.boolean().optional(),
  kind: z.enum(["move", "rest"]).default("move"),
  aiSuggested: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const parsed = LogMoveSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check your move details and try again." },
        { status: 400 }
      );
    }
    const result = await logMove(parsed.data);
    if (!result) {
      return NextResponse.json(
        { error: "Crew or member not found." },
        { status: 404 }
      );
    }
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error("[POST /api/moves]", err);
    return NextResponse.json(
      { error: "Unable to log your move right now." },
      { status: 500 }
    );
  }
}
