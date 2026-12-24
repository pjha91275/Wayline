import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { joinCrew } from "@/lib/store";

const JoinCrewSchema = z.object({
  code: z.string().trim().min(3).max(20),
  name: z.string().trim().min(1).max(36),
  city: z.string().trim().max(36).optional(),
  timezone: z.string().trim().max(60).optional(),
  goalStyle: z.string().trim().max(90).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const parsed = JoinCrewSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid crew code and your name." },
        { status: 400 }
      );
    }
    const result = await joinCrew(parsed.data);
    if (!result) {
      return NextResponse.json(
        { error: "Crew code not found. Double-check the invite code or try WAY-DEMO." },
        { status: 404 }
      );
    }
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error("[POST /api/crew/join]", err);
    return NextResponse.json(
      { error: "Unable to join crew right now." },
      { status: 500 }
    );
  }
}
