# Wayline — Every rep moves us forward

> A guilt-free group fitness companion built around **The Living Line**.  
> Walks, home yoga, chair stretches, dance breaks, and gym sessions all count equally as **1 Move Forward**. No login wall. No fines. No shaming leaderboards.

Built for the **SKG Real Estate Developers LLP — AI Product Development & Agentic AI Internship (Round 2 Challenge)**.

---

## Why Wayline Stands Out

Most fitness apps trap beginners with brittle streaks (miss 1 day → reset to 0), exhausting calorie logs, and intimidating gym-bro leaderboards. **Wayline** flips the core mechanic:

1. **The Living Line (Subtle 3D Canvas):** Every crew (2–8 friends or family across India, the UK, the US, or anywhere) shares one continuous luminous `#B7FF00` trajectory on a `#050706` horizon. Missing a day creates a **gentle bend — never a reset.** The next move from you or a friend lifts the curve right back up.
2. **Equal Dignity ("1 Move Forward"):** A 58-year-old's morning walk in Jaipur, a nervous 20-year-old's 10-minute quiet-corner gym starter in London, and a busy parent's living-room stretch all add the exact same glowing spark to the line. Minutes stay private by default.
3. **Life Happened / Pause Mode:** Solves group contagion — when exams, travel, or family care hit, members pause warmly instead of looking like they quit.
4. **Bounded 10-Second AI Friction Pivot:** No bloated chatbot essays. Pick `Mood + Place + Time` → get a vetted, beginner-safe starter move with a built-in gentle timer (uses Google Gemini API → Groq LLM fallback → curated local bank), with a **hard safety guardrail** that halts and refers out on pain/injury notes.
5. **Zero-Friction Link Crews & Shareable Milestone Card:** Opens immediately in any browser with **no login or install** inside a crisp mobile phone frame (per Round 2 design spec). Download a Spotify-Wrapped-style PNG poster and share magic `?join=CODE` invite links straight to WhatsApp or Instagram Stories.

---

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide Icons, `Manrope` font (`next/font/google`), custom HTML5 Canvas 3D Living Line & PNG Poster renderer
- **Backend:** Next.js API Routes + Server Actions, Zod validation
- **Database:** MongoDB Atlas via Mongoose (`src/lib/models.ts`) — with seamless zero-crash pre-seeded fallback when `MONGODB_URI` isn't set
- **AI Engine:** Google Gemini API (`gemini-2.0-flash`) / Groq API (`llama-3.1-8b-instant`) with strict JSON schema + vetted beginner movement bank + safety keyword guardrails
- **Deployment:** Vercel-ready

---

## Round 2 Design Theme Compliance

Exact palette and layout from the Round 2 Guide:
- Background: `#050706` · Top Glow: `#101A10`
- Cards: `#0E1410` → `#151F16` with soft `rgba(255,255,255,0.09)` borders
- Accent: `#B7FF00` · Primary button text: `#101800`
- Text: `#F4F7F2` (main) · `#A4AEA5` (secondary)
- Mobile-only phone shell centered on desktop, floating rounded glass bottom bar, **one clear main action per screen**.

---

## Local Setup

```bash
npm install
cp .env.example .env.local
# Optional: add MONGODB_URI, GEMINI_API_KEY, or GROQ_API_KEY
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). It works immediately even with **zero environment variables configured** — you land straight inside the playable `WAY-DEMO` crew.

### Optional: Seed MongoDB Atlas

```bash
MONGODB_URI="mongodb+srv://..." npm run seed
```

### Production Build Check

```bash
npm run typecheck
npm run lint
npm run build
```

---

## API Overview

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/health` | `GET` | Live storage mode (`mongodb` / `local-demo`) & AI engine status |
| `/api/crew?code=WAY-DEMO` | `GET` | Fetch crew, members, moves, Living Line points & rolling rhythm |
| `/api/crew` | `POST` | Create a new private crew & founder profile |
| `/api/crew/join` | `POST` | Join an existing crew via invite code (name-only) |
| `/api/moves` | `POST` | Log a `move` or guilt-free `rest` day |
| `/api/moves/[id]/spark` | `POST` | Send a warm 1-tap Spark encouragement |
| `/api/members/pause` | `PATCH` | Toggle Life Happened / Pause Mode |
| `/api/ai/pivot` | `POST` | Bounded 10s AI Friction Pivot (with safety guardrail) |
| `/api/ai/insight` | `POST` | Calm Crew Rhythm Insight & welcome-back draft |

Server Actions live in `src/app/actions.ts`.

---

## Project Documentation (Round 2 Deliverables)

- [`docs/ONE_PAGE_NOTE.md`](docs/ONE_PAGE_NOTE.md) — Executive 1-page product & pain-point note
- [`docs/AI_NOTES.md`](docs/AI_NOTES.md) — Honest AI usage, key prompts, human decisions & fixes
- [`docs/MULTI_AGENT_BRAINSTORM.md`](docs/MULTI_AGENT_BRAINSTORM.md) — 4-agent debate synthesis
- [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md) — ≤3-minute demo video script

---

## Deploying to Vercel

1. Push this repo to GitHub.
2. Import into [Vercel](https://vercel.com) (zero extra config needed).
3. Add optional Environment Variables (`MONGODB_URI`, `GEMINI_API_KEY`, `GROQ_API_KEY`).
4. Deploy — the live link opens straight into the app with no login wall.

---

## Safety & Credits

- **No medical claims:** Wayline offers gentle wellness nudges only. Pain/injury prompts halt suggestions and advise consulting a professional.
- **No real personal data:** All default crew profiles (`Priya`, `Rajesh`, `Maya`, `Daniel`) are fictional personas.
- **No committed secrets:** `.env.local` is gitignored; only `.env.example` is tracked.
- **Open-source libraries credited:** Next.js, React, Tailwind CSS, Mongoose, Zod, Framer Motion, Lucide Icons, Google Fonts (`Manrope`).
- **Design reference:** Palette and phone-first structure follow the SKG Real Estate Developers LLP Round 2 Guide.
