import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createCrew, getCrewByCode } from "@/lib/store";

const CreateCrewSchema = z.object({
  crewName: z.string().trim().min(2).max(50),
  creatorName: z.string().trim().min(1).max(36),
  city: z.string().trim().max(36).optional(),
  timezone: z.string().trim().max(60).optional(),
  goalStyle: z.string().trim().max(90).optional(),
  milestoneTarget: z.number().int().min(5).max(200).optional(),
});

export async function GET(req: NextRequest) {
  try {
    const code = req.nextUrl.searchParams.get("code");
    const payload = await getCrewByCode(code);
    return NextResponse.json(payload);
  } catch (err) {
    console.error("[GET /api/crew]", err);
    return NextResponse.json(
      { error: "Unable to load crew right now." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const parsed = CreateCrewSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a crew name and your first name." },
        { status: 400 }
      );
    }
    const result = await createCrew(parsed.data);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error("[POST /api/crew]", err);
    return NextResponse.json(
      { error: "Unable to create crew right now." },
      { status: 500 }
    );
  }
}
