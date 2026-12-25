# Multi-Agent Brainstorming Synthesis

Following Slide 13 of the Round 2 Guide, four specialized AI agents debated both the **problem space** and the **product solution** before a single line of code was written.

| Agent | Core Mandate | Sharpest Takeaway |
|---|---|---|
| **Behavioral Researcher** | Why do app users *and* non-app users quit? | All-or-nothing streaks trigger the "what-the-hell effect." Beginners need frictionless 5–10 min starts (Day 2), visible cumulative progress (Day 7), and warm zero-guilt re-entry after a missed day. |
| **Product Lead** | One sharp USP, KEEP vs CUT | **The Living Line** — a shared luminous path that *bends instead of breaking*. Cut fines, leaderboards, badges, blockchain, synced music, calorie logs, and brittle photo cliffs. |
| **Growth Strategist** | Why not WhatsApp? Gen Z + 55+ appeal? | WhatsApp buries a 15-min walk beneath a 10K run. Wayline equalizes effort into one shared object, creates async time-zone bridges (India ↔ UK ↔ US), and spreads via a guilt-free Milestone Share Card + `?join=CODE`. |
| **Devil's Advocate Critic** | Try to break the idea | Solved the **Karan Problem** (group contagion) via *Life Pause Mode*, the **Mohit Problem** (fines) via *rolling weekly rhythm*, **Beginner Shame** via *private duration + equal tiles*, **1-user cold start** via *playable Demo Crew*, and **AI Gimmicks** via *bounded <10s Friction Pivot + safety gate*. |

### Key Trade-offs from the Peer Meeting Ideas

| Peer Idea | Decision | Why |
|---|---|---|
| Friend groups / daily check-in / remote workouts | **KEEP (Core)** | Reimagined as async link-based crews sharing one Living Line. |
| Competition points & leaderboards | **CUT** | Ranks casual movers last; kills psychological safety for beginners & 55+. |
| Video game coins, coupons, badges, referrals | **CUT** | Extrinsic noise; replaced with a clean downloadable Milestone Share Card. |
| ₹500 fine for missing a day | **CUT** | Punitive anxiety contradicts *"No pressure, just progress."* |
| 100-day photo streak (reset on 1 miss) | **CUT** | Body-surveillance pressure + punishing cliff streak. |
| Synced music rooms, swipe matching, nearby mode | **CUT** | High scope/moderation risk; breaks async multi-time-zone simplicity. |
| Blockchain rewards | **CUT** | Zero real user value for building everyday consistency. |
| Calorie/nutrient tracking + Strava + instruction | **CUT** | Bloated multi-app; tracking drops sharply after week 4. |
| "Squad is waiting" nag pings | **CUT** | Guilt spam; replaced with post-action warm **Sparks**. |
| AI fitness companion | **RESHAPED** | Replaced chat essays with a safe, bounded **10s Friction Pivot** + calm rhythm insights. |
| Commitment contracts (make-up / explain absence) | **RESHAPED** | Replaced obligation with guilt-free **Life Happened / Pause Mode**. |

---

### Where the Agents Conflicted — and How I Decided

Following Slide 13 (*"Let AI agents debate, then make the call yourself"*), the four agents didn't agree on everything. Here are the key conflicts and my final product decisions:

1. **AI Fitness Coach — Cut Completely vs. Bounded Utility**
   - **Product Lead** recommended **cutting the AI companion completely**, arguing it adds scope creep, steals focus from human encouragement, and risks unsafe fitness/medical advice.
   - **Devil's Advocate Critic** agreed chatbots fail, *but* argued **bounded, <10-second AI** solves beginner decision fatigue far better than leaving a tired or nervous first-timer staring at a blank screen.
   - **My Final Call:** **Middle path — no chatbot, strictly bounded AI.** Cut free-form chat essays and shipped a **10-second Friction Pivot** (`Mood + Place + Time`) grounded in a vetted beginner movement bank (`src/lib/vetted-moves.ts`), protected by a hard **pre-LLM safety keyword gate** that halts on pain/injury inputs and advises consulting a doctor.

2. **Brand Name — Grounded Metaphor vs. Instant Product Clarity**
   - **Product Lead** ranked **`Cairn`** #1 (trail stones hikers stack), **`Sway`** #2 (momentum that bends), and **`Wayline`** #3.
   - **My Final Call:** Chose **`Wayline`** — effortless to pronounce globally (India, UK, US), immediately evokes our luminous shared path mechanic, and stays crisp both as a 16px favicon and on a shareable Milestone Card.

3. **Navigation — 5 Dedicated Screens vs. 4-Tab Floating Glass Bar**
   - **Product Lead** drafted **5 separate screens** (`Enter`, `Trail`, `Check-In`, `Crew`, `Arc`).
   - **Devil's Advocate Critic** warned that adding an onboarding/Enter gate slows down evaluators opening the link alone.
   - **My Final Call:** Dropped the `Enter` gate entirely (instant live `WAY-DEMO` landing!) and matched Slide 15's **4-icon floating glass bottom bar** (`Trail`, `Crew`, `Arc`, `You`), turning `Check-In`, `AI Friction Pivot`, and `Crew Switch / Join` into <10-second slide-up sheets.

4. **Demo Resilience — Ideal Cloud Stack vs. Zero-Setup Evaluator Access**
   - **Devil's Advocate Critic** flagged the cold-start risk if evaluators open the live URL or ZIP without env keys or when a cloud LLM spikes/times out.
   - **My Final Call:** Built a **dual-mode storage layer** (`MongoDB Atlas` live → pre-seeded local fallback) and **tiered AI failover** (`Gemini 3.5 Flash` → `Groq openai/gpt-oss-20b` → curated safe engine), surfacing the **honest runtime source** directly in the UI so users and judges always know what powered each response.
