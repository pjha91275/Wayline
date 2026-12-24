import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { addSparkToMove } from "@/lib/store";

const SparkSchema = z.object({
  crewCode: z.string().trim().min(2).max(24).default("WAY-DEMO"),
  memberId: z.string().trim().min(1).max(80),
  memberName: z.string().trim().min(1).max(40),
  message: z.string().trim().min(1).max(120),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const json = await req.json();
    const parsed = SparkSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please pick a warm message to send." },
        { status: 400 }
      );
    }
    const payload = await addSparkToMove({
      moveId: id,
      ...parsed.data,
    });
    if (!payload) {
      return NextResponse.json({ error: "Move not found." }, { status: 404 });
    }
    return NextResponse.json(payload);
  } catch (err) {
    console.error("[POST /api/moves/[id]/spark]", err);
    return NextResponse.json(
      { error: "Unable to send spark right now." },
      { status: 500 }
    );
  }
}
