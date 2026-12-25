import {
  hasSafetyTrigger,
  selectVettedFallback,
} from "./vetted-moves";
import type {
  CrewPayload,
  DurationOption,
  InsightResponse,
  MoodOption,
  PivotSuggestion,
  PlaceOption,
} from "@/types";

export function getActiveAiMode(): "gemini" | "groq" | "local-vetted" {
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 10) {
    return "gemini";
  }
  if (process.env.GROQ_API_KEY && process.env.GROQ_API_KEY.trim().length > 10) {
    return "groq";
  }
  return "local-vetted";
}

function extractJsonText(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
  }
  return trimmed;
}

async function callGeminiJson(prompt: string): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return null;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.55,
            maxOutputTokens: 1024,
            responseMimeType: "application/json",
            thinkingConfig: {
              thinkingLevel: "MINIMAL",
            },
          },
        }),
        signal: AbortSignal.timeout(18000),
      }
    );
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.warn(`[Wayline AI] Gemini HTTP ${res.status}:`, errText.slice(0, 220));
      return null;
    }
    const data = await res.json();
    const parts = data?.candidates?.[0]?.content?.parts;
    if (!Array.isArray(parts)) return null;
    // Skip Gemini 3+ internal thought parts and grab the actual JSON response text
    const textPart = parts.find(
      (p: { text?: string; thought?: boolean }) =>
        typeof p?.text === "string" && !p.thought
    );
    return textPart?.text ? extractJsonText(textPart.text) : null;
  } catch (err) {
    console.warn("[Wayline AI] Gemini error:", (err as Error).message);
    return null;
  }
}

async function callGroqJson(prompt: string): Promise<string | null> {
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key) return null;

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-20b",
        temperature: 0.55,
        max_tokens: 1024,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You are Wayline, a calm, guilt-free everyday movement companion. Always reply with valid JSON only. Never give medical advice, diagnoses, calorie targets, or extreme diets.",
          },
          { role: "user", content: prompt },
        ],
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.warn(`[Wayline AI] Groq HTTP ${res.status}:`, errText.slice(0, 220));
      return null;
    }
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    return typeof content === "string" ? extractJsonText(content) : null;
  } catch (err) {
    console.warn("[Wayline AI] Groq error:", (err as Error).message);
    return null;
  }
}

async function callBestLlm(
  prompt: string
): Promise<{ raw: string; source: "gemini" | "groq" } | null> {
  const hasGemini = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 10);
  const hasGroq = Boolean(process.env.GROQ_API_KEY && process.env.GROQ_API_KEY.trim().length > 10);

  if (hasGemini) {
    const g = await callGeminiJson(prompt);
    if (g) return { raw: g, source: "gemini" };
  }
  if (hasGroq) {
    const q = await callGroqJson(prompt);
    if (q) return { raw: q, source: "groq" };
  }
  return null;
}

const SAFE_DISCLAIMER =
  "Wellness guidance only — not medical advice. Stop if anything feels sharp or uncomfortable.";

export async function generateFrictionPivot(input: {
  mood: MoodOption;
  place: PlaceOption;
  duration: DurationOption;
  extraNote?: string;
}): Promise<PivotSuggestion> {
  // Hard safety guardrail runs BEFORE any AI call or suggestion
  if (hasSafetyTrigger(input.extraNote)) {
    return {
      title: "Pause & Check In Safely First",
      category: "stretch",
      durationMinutes: 5,
      effortFeel: "easy",
      whyItFits:
        "You mentioned pain, injury, or a health concern. Wayline never recommends pushing through discomfort.",
      steps: [
        "Take a comfortable rest today — your Living Line will wait calmly without resetting.",
        "If symptoms persist or worry you, please speak with a qualified doctor or physiotherapist.",
        "Tap 'Rest day' if you'd like to keep your crew gently updated with zero pressure.",
      ],
      confidenceTip: "Protecting your body is always a win.",
      safetyNote: "Wayline is a wellness companion, not a medical service.",
      source: "local-vetted",
      isSafetyHalt: true,
    };
  }

  const fallback = selectVettedFallback(input.mood, input.place, input.duration);

  const moodLabels: Record<MoodOption, string> = {
    low_energy: "low energy / tired",
    short_time: "very short on time",
    nervous_gym: "nervous or shy at the gym as a beginner",
    ready: "ready for a calm session",
  };

  const prompt = `Pick and gently personalize a beginner-safe movement plan from this vetted baseline:
Baseline: ${JSON.stringify({
    title: fallback.title,
    category: fallback.category,
    durationMinutes: fallback.durationMinutes,
    effortFeel: fallback.effortFeel,
    steps: fallback.steps,
  })}
User state: mood=${moodLabels[input.mood]}, place=${input.place}, time=${input.duration} min, note="${(input.extraNote ?? "").slice(0, 120)}".

Rules:
- Keep it warm, adult, inclusive (works for teens, busy parents, or 58-year-olds).
- Zero calories, weight-loss talk, guilt, or medical claims.
- Exactly 3 short actionable steps.
Return JSON with keys: title, whyItFits, steps (array of 3 strings), confidenceTip.`;

  const llmResult = await callBestLlm(prompt);
  if (llmResult) {
    try {
      const parsed = JSON.parse(llmResult.raw);
      if (
        typeof parsed.title === "string" &&
        typeof parsed.whyItFits === "string" &&
        Array.isArray(parsed.steps) &&
        parsed.steps.length >= 2 &&
        typeof parsed.confidenceTip === "string"
      ) {
        return {
          title: parsed.title.slice(0, 70),
          category: fallback.category,
          durationMinutes: input.duration,
          effortFeel: fallback.effortFeel,
          whyItFits: parsed.whyItFits.slice(0, 150),
          steps: parsed.steps.slice(0, 3).map((s: unknown) => String(s).slice(0, 140)),
          confidenceTip: parsed.confidenceTip.slice(0, 150),
          safetyNote: SAFE_DISCLAIMER,
          source: llmResult.source,
        };
      }
    } catch {
      // Fall through cleanly to vetted local bank
    }
  }

  return {
    title: fallback.title,
    category: fallback.category,
    durationMinutes: fallback.durationMinutes,
    effortFeel: fallback.effortFeel,
    whyItFits: fallback.whyItFits,
    steps: fallback.steps,
    confidenceTip: fallback.confidenceTip,
    safetyNote: SAFE_DISCLAIMER,
    source: "local-vetted",
  };
}

export async function generateCrewInsight(payload: CrewPayload): Promise<InsightResponse> {
  const pausedMember = payload.members.find((m) => m.isPaused);
  const topCat = (Object.entries(payload.stats.categoryMix).sort((a, b) => b[1] - a[1])[0]?.[0] ??
    "walk");
  const catLabel =
    topCat === "bodyweight" ? "home moves" : topCat === "play" ? "play & dance" : `${topCat}s`;

  const localFallback: InsightResponse = {
    headline: `${payload.stats.bestWindowLabel} are your crew's quiet superpower`,
    observation: `${payload.stats.movesThisWeek} show-ups this week across ${payload.stats.uniqueMoversThisWeek} ${payload.stats.uniqueMoversThisWeek === 1 ? "person" : "friends"}, led by ${catLabel}. Everyone moves at their own pace — and the line keeps lifting.`,
    nextTinyStep:
      payload.stats.movesToday > 0
        ? "Today's line is already glowing. Tomorrow, a 5-minute walk is plenty to keep it warm."
        : "No rush — one 5-minute stretch or evening walk lifts the curve right back up.",
    comeBackDraft: pausedMember
      ? `Thinking of you, ${pausedMember.name} — no rush at all, the line is waiting whenever you're ready.`
      : "Glad we're doing this together. Even a tiny move counts today.",
    source: "local-vetted",
  };

  const prompt = `Summarize this group fitness crew calmly with zero pressure, no leaderboards, no medical claims:
Crew: "${payload.crew.name}", totalMoves=${payload.stats.totalMoves}, movesThisWeek=${payload.stats.movesThisWeek}, bestWindow=${payload.stats.bestWindowLabel}, topActivity=${catLabel}, pausedMember=${pausedMember?.name ?? "none"}.
Return JSON with keys: headline (<=9 words), observation (<=28 words), nextTinyStep (<=20 words), comeBackDraft (warm 1-sentence cheer, <=20 words).`;

  const llmResult = await callBestLlm(prompt);
  if (llmResult) {
    try {
      const parsed = JSON.parse(llmResult.raw);
      if (parsed.headline && parsed.observation && parsed.nextTinyStep && parsed.comeBackDraft) {
        return {
          headline: String(parsed.headline).slice(0, 90),
          observation: String(parsed.observation).slice(0, 200),
          nextTinyStep: String(parsed.nextTinyStep).slice(0, 160),
          comeBackDraft: String(parsed.comeBackDraft).slice(0, 140),
          source: llmResult.source,
        };
      }
    } catch {
      // ignore and return localFallback
    }
  }

  return localFallback;
}
