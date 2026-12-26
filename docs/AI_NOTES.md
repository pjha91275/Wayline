# Wayline — Honest AI Notes

Transparency on **how AI was used**, **key prompts**, **in-app AI architecture**, and **what I reviewed and decided myself**.

---

## 1. Tools Used

- **Primary AI Development Agent:** The built-in **Antigravity agent** inside the **Google Antigravity IDE** — used for architecture, full-stack coding (Next.js 15, TypeScript, Tailwind CSS v4, Mongoose, Zod, Framer Motion, HTML5 Canvas 3D), debugging, QA fixes, and documentation.
- **Multi-Agent AI Brainstorming (4 Subagents):** The Antigravity agent created and ran **4 specialized subagents in parallel** mirroring Slide 13 of the Round 2 guide (*Behavioral Researcher*, *Product Lead*, *Growth Strategist*, and *Devil's Advocate Critic*), plus a **Browser QA subagent** for end-to-end visual and interactive verification in Chrome.
- **In-app AI engine:** Server-side Google Gemini API (`gemini-3.5-flash`) with Groq (`openai/gpt-oss-20b`) fallback and a curated deterministic local safety bank so the live demo works reliably even without API keys.

---

## 2. Key Prompts Used During Development

### A. My Key Prompts (Human Direction & Iteration)

1. **Core Problem & Inclusivity Brief:**  
   *"Use multiple AI agents to brainstorm the real pain points of why people fail to stay consistent — both fitness-app users and non-app users who start walks, home yoga, or gym on their own. Design for all ages, genders, and countries (India, US, UK), including nervous first-time gym-goers and people who never go to a gym. Filter peer ideas into what is feasible instead of building a messy feature dump."*
2. **Design & Full-Stack Direction:**  
   *"Make the UI distinct from conventional fitness apps with subtle, visible 3D graphics while staying completely functional end-to-end. Tech stack: Next.js (TypeScript, Tailwind CSS), API routes + Server Actions, MongoDB Atlas, Gemini/Groq API, Vercel deployment, plus a strong original brand name, logo, and favicon."*
3. **Model & Production Reliability Prompts:**  
   *"Switch the Gemini model to `gemini-3.5-flash`."*  
   *"Both Gemini and Groq are not working in production — check the Vercel logs and fix them."* *(Led to discovering `thinkingLevel: "MINIMAL"` for Gemini 3.5 Flash, replacing deprecated Groq `llama-3.1-8b-instant` with `openai/gpt-oss-20b`, adding `maxDuration = 30`, and tightening Gemini failover timeout to `6.5s`.)*
4. **End-to-End QA & Cleanup Prompts:**  
   *"Perform all tests using scripts as well as manually visiting the local site and the hosted site (`https://waylinefit.vercel.app`) to verify every feature works; if not, fix it."* *(Caught 6 real bugs locally + verified `18/18` API checks, desktop/mobile layouts, and live MongoDB Atlas + Groq failover.)*  
   *"Remove temporary `scripts/` folder, clean leftover QA records from MongoDB Atlas, and update `README.md` with Live Demo & GitHub links."*

### B. Multi-Agent Brainstorm Prompts (Delegated Roles)

1. **Behavioral Research Agent:**  
   *"Diagnose the real root pain points of why both fitness-app users (Strava, MyFitnessPal, Cult, NTC) and non-app users quit across all demographics — 58yo walker in Jaipur, 20yo nervous first-timer in London, busy 35yo parent. Identify what brings someone back on Day 2, Day 7, and after a missed day without guilt."*
2. **Product Lead Agent:**  
   *"Synthesize 14 candidate meeting ideas into ONE sharp core concept that answers 'Every rep moves you forward' without bloat. Produce a strict KEEP (max 5 features) vs CUT list with 1-line rationale."*
3. **Growth Strategist Agent:**  
   *"Answer honestly: what can friends do here that they CANNOT do in a WhatsApp group? Why would a 20-year-old share it without alienating a 55-year-old parent?"*
4. **Devil's Advocate Critic Agent:**  
   *"Stress-test group contagion (what if 2 of 4 friends quit?), punitive fines, beginner shame, the 1-user cold-start problem for evaluators, and the AI gimmick problem."*

---

## 3. Conflicts Resolved & Decisions I Made Myself

The agents **disagreed** on a crucial point — exactly why human judgment mattered:
- **AI Coach Tension:** The *Product Lead* recommended cutting the AI companion completely to avoid scope creep and unsafe advice. However, the *Devil's Advocate* argued that bounded, <10-second AI reduces beginner friction far better than a chat box. **My call:** Cut the generic chatbot, and build a **strictly bounded 10-second Friction Pivot** grounded in a vetted movement bank (`src/lib/vetted-moves.ts`) with a hard pre-LLM safety keyword gate.
- **Brand Name Selection:** Among *Cairn*, *Sway*, and *Wayline*, I chose **Wayline** because it immediately communicates our signature luminous curved path globally and feels clean on both a favicon and a shareable poster.
- **3D Graphics vs. Bundle Stability:** Instead of importing a heavy Three.js/WebGL bundle that can drop FPS or throw context-loss errors on older mobile browsers and laptops, I built a bespoke **60fps HTML5 Canvas 3D perspective Living Line** (`LivingLine3D.tsx`) with pointer/touch tilt parallax, depth particles, aurora shadow, day scrubbing, and celebration burst ripples.
- **Security & Zero-Friction Fixes:**
  - Caught that reviewers might open the ZIP or live URL without setting `MONGODB_URI` or `GEMINI_API_KEY`. Built a clean dual-mode store (`src/lib/store.ts`) + honest runtime status badges in the `You` tab (`MongoDB Atlas` vs `Local demo store`, `Gemini` / `Groq` / `Vetted safe engine`).
  - Added a hard server-side safety check *before* calling any LLM so mentions of chest pain, dizziness, injuries, or extreme diets trigger a safe rest prompt rather than AI improvisation.
  - Kept the npm dependency audit clean by upgrading away from the vulnerable `next@15.3.2` release flagged during install.
  - Used fictional, globally diverse demo personas (`Priya`, `Rajesh`, `Maya`, `Daniel`) — zero real people's data and zero committed secrets.

---

## 4. What AI Helped Speed Up vs. What Required Manual Care

- **AI excelled at:** Parallelizing user/market critique, scaffolding repetitive Zod schemas/API routes, drafting copy variations, and generating structured docs.
- **Manual product & engineering checks:** Enforcing exact Round 2 hex colors (`#050706`, `#101A10`, `#0E1410`→`#151F16`, `#B7FF00`, `#F4F7F2`, `#A4AEA5`), ensuring *exactly one clear main action per screen*, verifying mobile-only framing on desktop, keeping duration private by default, and verifying clean TypeScript/lint/production build & live API responses.
