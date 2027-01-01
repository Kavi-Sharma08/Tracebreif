# TraceBrief — Feature Inventory (`FEATURES.md`)

**Team:** Ascend · **BuildX Hackathon Round 2**

This document classifies every feature based on the actual codebase and verification results.

---

## 1. Implemented and Verified Features

### 1.1 Landing Page (`/`)
- **What it does:** Introduces TraceBrief's purpose (*"From vague requests to clear commitments"*), demonstrates the workflow interactively with the Three.js `TraceScene` visual, walks through five scroll-driven stages in `ScopeStory`, outlines the communication problem, and summarizes the five workspace instruments.
- **How users interact:** Scroll through chapters or click tabs `01`–`05`, interact with `TraceScene` stage buttons/cards, toggle summary view in the hero, and click **Open Workspace** (`/app`).
- **Verification:** Covered by `tests/landing.test.tsx`, `tests/scope-story.test.tsx`, and `tests/trace-scene.test.tsx`.

### 1.2 New Scope Analysis & Scope Horizon (`/app`)
- **What it does:** Provides a warm-paper drafting surface for pasting client messages, loading `Bakery` or `Gym` presets, enforcing the `5,000`-character limit, masking contacts (`[contact hidden]` in live markup; `*` tokens on send), and previewing detected vs. hidden topics on the **Scope Horizon** (`Question tray · n / 5`).
- **How it contributes:** Prevents lost raw client text and gives immediate clarity on what is missing before calling AI.
- **Verification:** Covered by `tests/live-rules.test.ts`, `tests/masking.test.ts`, and `tests/workspace.test.tsx`.

### 1.3 AI Extraction & Deterministic Quote Verification (`api/analyze.ts`, `src/features/review/lib/`)
- **What it does:** Sends contact-masked text to `POST /api/analyze` (Gemini Flash-Lite), validates structured JSON with Zod, verifies every returned quote against the original request (`verifyEvidence.ts`), applies caution rules (`cautionRules.ts`), and flags missing project decisions (`detectMissing.ts`).
- **How it contributes:** Ensures no AI-invented requirement is ever auto-confirmed without verified client evidence.
- **Verification:** Covered by `tests/analyze-api.test.ts` (mocked `fetch`) and `tests/review-engine.test.ts`.

### 1.4 Workspace Shell & Query-Parameter Navigation (`/app?tab=...`)
- **What it does:** Renders a persistent six-tab workspace (`overview`, `evidence-review`, `project-brief`, `evidence-ledger`, `five-questions`, `client-link`) with a clickable **Global Scope Status Ribbon** showing real-time `Confirmed`, `Unclear`, `Missing`, `Excluded`, and `Checklist` counts.
- **How it contributes:** Keeps URLs shareable/refreshable and connects all six instruments around one `Project` state.
- **Verification:** Covered by `tests/workspace-navigation.test.tsx` and `tests/routes.test.tsx`.

### 1.5 Overview — Scope Map (`/app?tab=overview`)
- **What it does:** Displays real scope resolution progress, four semantic Scope Decision Matrix lanes (`Confirmed`, `Unclear`, `Missing`, `Excluded`), top unresolved decisions, and quick navigation across instruments.
- **Verification:** Covered by `tests/scope-engine.test.tsx` and `tests/workspace-navigation.test.tsx`.

### 1.6 Evidence Review — Annotated Manuscript (`/app?tab=evidence-review`)
- **What it does:** Displays the original client request with clickable inline highlights for verified evidence spans, paired with requirement cards supporting `Confirm`, `Unclear`, `Tentative`, `Excluded`, inline editing, `Remove`, and `Add requirement`.
- **Verification:** Covered by `tests/review-workspace.test.tsx`.

### 1.7 Living Project Brief & A4 PDF Export (`/app?tab=project-brief`)
- **What it does:** Automatically derives and synchronizes `Confirmed Scope` (grouped into `Deliverables`, `Features`, `Constraints`, `Timeline`, `Responsibilities`), `Items to Be Confirmed`, `Exclusions`, and `Project Checklist` from Evidence Review while preserving manual edits and custom items. Includes **Copy brief** (Markdown) and **Download PDF** (dedicated A4 print layout).
- **Verification:** Covered by `tests/brief-engine.test.ts` and `tests/brief-workspace.test.tsx`.

### 1.8 Traceability Register & Evidence Ledger (`/app?tab=evidence-ledger`)
- **What it does:** Traces every brief statement via `Original Source → Extracted Requirement → Project Destination`, filters by source (`client`, `developer`, `generated`, `unlinked`) and status, links entries back to Evidence Review, and lists unused request segments.
- **Verification:** Covered by `tests/evidence-ledger.test.ts` and `tests/evidence-ledger-ui.test.tsx`.

### 1.9 Five Questions — Ranked Decision Queue (`/app?tab=five-questions`)
- **What it does:** Scores unresolved items deterministically (`E + T + C + D`, 0–12), highlights the top 5 questions, and lets developers edit wording, factor scores, and individual answer options (`Option 1`, `Option 2`, `Add option`, reorder, remove), plus copy client-ready Markdown.
- **Verification:** Covered by `tests/questions-engine.test.ts`, `tests/questions-ui.test.tsx`, and `tests/workspace-navigation.test.tsx`.

### 1.10 Client Answer Link & Reply Reconciliation (`/app?tab=client-link` & `/answer`)
- **What it does:** Encodes selected questions into a URL fragment (`#`) using `lz-string`, renders a standalone no-login form at `/answer`, generates a portable reply code, and lets developers import and explicitly approve/reject proposed scope updates (with duplicate-import detection).
- **Verification:** Covered by `tests/answer-link-codecs.test.ts`, `tests/answer-link-ui.test.tsx`, and `tests/acceptance-bakery.test.tsx`.

### 1.11 Interactive Product Guide & Contextual Help
- **What it does:** Displays a dismissible first-time `WelcomeBanner`, an 8-step interactive `ProductGuideModal` with miniature visual demos, a persistent `Guide` button, and `How this works` triggers on all six workspace screens.
- **Verification:** Covered by `tests/product-guide.test.tsx`.

---

## 2. Implemented but Not Fully Verified Features

- **Live Gemini API extraction in production:** `api/analyze.ts` is unit-tested with mocked `fetch` responses (`tests/analyze-api.test.ts`); live end-to-end calls against Google's Gemini endpoint require a runtime `GEMINI_API_KEY` and manual smoke testing in the deployed environment.
- **Browser Print-to-PDF visual output & real-device responsive layout (`1440px`–`320px`):** Automated tests verify the printable DOM, `document.title` filename, and `window.print()` invocation in jsdom, and Tailwind breakpoints are implemented across components, but physical browser PDF inspection and live multi-viewport screenshot checks are manual pre-submission checks.
- **Browser Back/Forward history across `?tab=` changes:** `useSearchParams` writes standard React Router history entries, verified for direct URL entry and tab clicks in `MemoryRouter`, with physical browser Back/Forward button clicks queued for manual smoke testing.

---

## 3. Partially Implemented Features

- **Scope Horizon Question Tray transfer:** The **Scope Horizon** on the New Scope Analysis screen lets developers preview and stage up to 5 clarification questions (`Question tray · n / 5`) while drafting, but those preview selections reset on text edit and are not automatically merged into Phase 6's `FiveQuestions` workspace after AI extraction.

---

## 4. Not Implemented Features

- **User accounts / authentication / cloud database:** Intentionally omitted by design; TraceBrief operates locally in browser `localStorage` with stateless URL-fragment client links.
- **Automated email/WhatsApp sending:** Links and reply codes are copied and shared manually by the developer and client.
