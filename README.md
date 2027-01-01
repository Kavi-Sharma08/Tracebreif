# TraceBrief

> **"Nothing invented. Nothing dropped. Nothing silently assumed."**

TraceBrief helps freelancers, student developers, and small development teams convert vague, casual client messages into clear, evidence-backed project scopes before writing a single line of code.

---

## The Problem

Most software projects do not fail because of code—they fail because two people understood the same sentence differently. Clients rarely write formal specifications. Important decisions are left implied (*"make it modern"*, *"need it quickly"*), omitted (*payment method, required pages, deadline*), or buried in chat messages, creating silent scope gaps and rework.

## Intended Users

- **Freelancers & student developers** scoping real client projects for the first time.
- **Small development teams & agencies** needing transparent client sign-off without heavy project management overhead.
- **Non-technical clients** who want to answer clear questions without creating an account.

---

## How TraceBrief Works

1. **Paste the Client's Request (`/app`):** Keep the original message intact while browser-side keyword rules preview what is *Heard*, *Vague*, or *Still Hidden* on the **Scope Horizon**, and email/phone contacts are masked in the browser.
2. **AI Extraction + Deterministic Verification (`POST /api/analyze`):** Gemini Flash-Lite extracts typed requirement candidates (`deliverable`, `feature`, `constraint`, `date`, `responsibility`) with exact quotes; deterministic browser code verifies every quote span and applies caution rules.
3. **Evidence Review (`/app?tab=evidence-review`):** Inspect the original message as an annotated manuscript, confirm or mark items `Unclear`, tag `Tentative` or `Excluded`, add developer notes, and review app-flagged `Missing` decisions.
4. **Living Project Brief (`/app?tab=project-brief`):** Automatically assembles `Confirmed Scope` (with `Responsibilities` separated), `Items to Be Confirmed`, `Exclusions`, and an interactive `Project Checklist`. Supports inline editing, Markdown copy, and A4 PDF export.
5. **Traceability Register & Evidence Ledger (`/app?tab=evidence-ledger`):** Maps `Original Source → Extracted Requirement → Project Destination`, distinguishing client quotes, developer notes, app-generated clarifications, and unlinked custom lines, plus unused request segments.
6. **Five Questions (`/app?tab=five-questions`):** Deterministically scores unresolved items (`Effort + Timeline + Cost + Dependency`, max 12) and ranks the top five questions with editable wording and individual answer option inputs.
7. **Client Answer Link (`/app?tab=client-link` → `/answer#...`):** Compresses selected questions into a URL fragment (`#`) with no login or database. The client submits answers and returns a portable reply code for explicit developer preview and approval.

---

## Verified Feature List

- **Landing Page (`/`):** Editorial showcase with interactive `TraceScene` 3D workflow, scroll-driven `ScopeStory`, problem breakdown, and five capability instruments.
- **New Scope Analysis (`/app`):** Document drafting surface, `Bakery` / `Gym` / `Clear` presets, 5,000-character limit, live inline markup, **Scope Horizon** preview (`Question tray · n / 5`), and browser-side contact masking.
- **AI Extraction & Quote Verification:** Vercel serverless `api/analyze.ts` calling Gemini Flash-Lite with Zod schema validation (`src/lib/schemas/analyze.ts`) and deterministic quote/caution verification (`verifyEvidence.ts`, `cautionRules.ts`, `detectMissing.ts`).
- **Workspace Shell & `?tab=` Navigation:** Six tabs under `/app` (`overview`, `evidence-review`, `project-brief`, `evidence-ledger`, `five-questions`, `client-link`) with a clickable global scope status ribbon.
- **Interactive Product Guide:** First-time welcome banner, 8-step guided tour modal, and contextual `How this works` buttons on every workspace screen.
- **A4 Project Brief PDF Export:** Dedicated print layout (`ProjectBriefPrintView.tsx` + `@media print` A4 stylesheet) triggered via **Download PDF**.
- **No-Login Client Answer Workflow (`/answer`):** LZ-string URL-fragment question sharing, client response form, and Zod-validated reply-code import with duplicate-import protection.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19.3, TypeScript ~6.0, Vite 8.4, React Router 7.18 |
| Styling & Motion | Tailwind CSS 4.3 (`@tailwindcss/vite`), Motion 15.0, Lucide React |
| 3D Hero Visual | Three.js 0.188 (`TraceScene.tsx`) |
| Validation & Compression | Zod 4.6, `lz-string` 1.5 |
| Serverless AI Endpoint | Vercel Serverless Function (`api/analyze.ts`) + Google Gemini API |
| Persistence | Browser `localStorage` (no external database or authentication) |
| Testing & Linting | Vitest 5.1, React Testing Library 16.3, jsdom 29.1, ESLint 10.17 |

---

## System Requirements

- **Node.js:** 20.x or newer (LTS recommended)
- **npm:** 10.x or newer
- **Google Gemini API key** (server-side only, for live `/api/analyze` extraction)

---

## Local Setup & Development

### 1. Clone the repository

```bash
git clone https://github.com/Kavi-Sharma08/Tracebreif.git
cd Tracebreif
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Set your server-side Gemini credentials in `.env` (never commit `.env` or prefix keys with `VITE_`):

```env
GEMINI_API_KEY=your_google_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

> `vite.config.ts` includes a `localApiDevPlugin` that mounts `api/analyze.ts` at `POST /api/analyze` during `npm run dev` so local development works without needing `vercel dev`.

### 4. Start the development server

```bash
npm run dev
```

Open `http://localhost:5173`.

---

## Testing, Linting & Production Build

```bash
# Run full Vitest suite (23 files, 114 tests)
npm test

# Run ESLint
npm run lint

# Run TypeScript checks and build production bundle
npm run build

# Preview production bundle locally
npm run preview
```

---

## Deployment (Vercel)

1. Import the GitHub repository into Vercel (Framework Preset: **Vite**).
2. Configure Environment Variables in Vercel Project Settings:
   - `GEMINI_API_KEY` — your Google Gemini API key
   - `GEMINI_MODEL` — e.g. `gemini-3.5-flash-lite`
3. Deploy. Vercel serves the static SPA from `dist/` and routes `POST /api/analyze` to `api/analyze.ts`.
   - Note: If refreshing `/app` or `/answer` directly on Vercel in production, add a SPA rewrite in `vercel.json` (`/(.*) -> /index.html` excluding `/api/(.*)`) if not already configured in Vercel project settings.

---

## Project Structure

```text
TraceBrief/
├── api/
│   └── analyze.ts                 # Vercel serverless Gemini extraction handler
├── src/
│   ├── app/                       # App shell and React Router routes (/, /app, /answer)
│   ├── features/
│   │   ├── landing/               # Landing page, TraceScene (Three.js), ScopeStory
│   │   ├── request/               # New Scope Analysis, ScopeIcebergPanel, WorkspaceOverview
│   │   ├── request-analysis/      # Deterministic browser live keyword rules (liveRules.ts)
│   │   ├── review/                # Evidence Verification, caution rules, Annotated Manuscript
│   │   ├── brief/                 # Living Project Brief, Checklist, Markdown & A4 PDF print view
│   │   ├── evidence-ledger/       # Traceability Register, Provenance mapping, Unused evidence
│   │   ├── questions/             # E+T+C+D scoring engine, Five Questions, option editor
│   │   ├── answer-link/           # LZ-string URL-fragment sharing, /answer page, reply codes
│   │   └── guide/                 # Welcome banner, 8-step guided tour, contextual help
│   ├── lib/                       # Contact masking, safe localStorage, LZ-string, Zod schemas
│   ├── styles/globals.css         # Design tokens, Evidence Workbench & A4 print styles
│   └── types/index.ts             # Shared domain types
└── tests/                         # 23 Vitest unit, integration, and acceptance test files
```

---

## Limitations & Known Issues

- **Client-side persistence:** All project data lives in browser `localStorage`; clearing site data or switching browsers does not sync projects across devices.
- **Contact masking scope:** Browser masking targets email addresses and common phone number formats; it does not redact names, addresses, or passwords.
- **PDF export mechanism:** **Download PDF** uses the browser's native Print / Save as PDF engine with an A4 print stylesheet; exact header/footer rendering depends on the user's browser print dialog settings.
- **Unauthenticated Client Link:** `/answer` links are self-contained compressed payloads without login or identity verification.
- **Deployment SPA rewrite:** No `vercel.json` is committed in the repo; direct hard-refresh on `/app` or `/answer` in production requires Vercel SPA routing or adding `vercel.json`.

---

## Future Roadmap

See [ROADMAP.md](./ROADMAP.md) for prioritized next steps, medium-term improvements, and long-term direction.

---

## AI Tool Disclosure

- **Product AI usage:** TraceBrief uses Google Gemini (`GEMINI_MODEL`, defaulting to `gemini-3.5-flash-lite`) strictly on the server side (`api/analyze.ts`) to extract initial requirement candidates and exact quotes from contact-masked client text. All quote verification, caution checks, missing-decision detection, priority scoring, brief synchronization, and reply-code validation are deterministic TypeScript logic.
- **Development assistance:** AI coding assistance was used during development for scaffolding, refactoring, test authoring, and documentation, with all code verified via Vitest, ESLint, TypeScript (`tsc -b`), and Vite production builds.
