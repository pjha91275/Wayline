import { NextRequest, NextResponse } from "next/server";
import { generateCrewInsight } from "@/lib/ai-coach";
import { getCrewByCode } from "@/lib/store";

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const code = typeof body?.crewCode === "string" ? body.crewCode : undefined;
    const payload = await getCrewByCode(code);
    const insight = await generateCrewInsight(payload);
    return NextResponse.json(insight);
  } catch (err) {
    console.error("[POST /api/ai/insight]", err);
    return NextResponse.json(
      { error: "Unable to refresh rhythm insight right now." },
      { status: 500 }
    );
  }
}
