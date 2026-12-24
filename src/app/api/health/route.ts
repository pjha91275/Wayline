import { NextResponse } from "next/server";
import { getActiveAiMode } from "@/lib/ai-coach";
import { getStorageHealth } from "@/lib/store";

export async function GET() {
  const storage = await getStorageHealth();
  return NextResponse.json({
    ok: true,
    app: "Wayline",
    storage,
    ai: getActiveAiMode(),
    timestamp: new Date().toISOString(),
  });
}
