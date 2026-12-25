import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateFrictionPivot } from "@/lib/ai-coach";

export const maxDuration = 30;

const PivotSchema = z.object({
  mood: z.enum(["low_energy", "short_time", "nervous_gym", "ready"]),
  place: z.enum(["home", "outdoors", "gym"]),
  duration: z.union([z.literal(5), z.literal(10), z.literal(20)]),
  extraNote: z.string().trim().max(180).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const parsed = PivotSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Pick how you feel, your place, and your time." },
        { status: 400 }
      );
    }
    const suggestion = await generateFrictionPivot(parsed.data);
    return NextResponse.json(suggestion);
  } catch (err) {
    console.error("[POST /api/ai/pivot]", err);
    return NextResponse.json(
      { error: "Unable to build a starter plan right now." },
      { status: 500 }
    );
  }
}
