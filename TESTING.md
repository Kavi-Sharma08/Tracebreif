# Testing & Verification Report (`TESTING.md`)

**Team:** Ascend · **BuildX Hackathon Round 2**

## 1. Automated Test Suite

- **Framework:** Vitest `5.1.2` + React Testing Library `16.3.3` + `@testing-library/jest-dom` `8.0.0` + `jsdom` `29.1.1`
- **Command:** `npm test`
- **Latest Result:** **23 test files passed, 114 tests passed, 0 failed** (100% pass rate).

| Test File | Scope | Tests | Status |
|---|---|---|---|
| `tests/live-rules.test.ts` | Live keyword rules (7 topics, caution words, masking) | 6 | Automated and passed |
| `tests/masking.test.ts` | Email/phone masking, length preservation, input validation | 8 | Automated and passed |
| `tests/analyze-api.test.ts` | `api/analyze.ts` method/body validation, Gemini mock, retry | 9 | Automated and passed |
| `tests/review-engine.test.ts` | `verifyEvidence`, `cautionRules`, `detectMissing` | 11 | Automated and passed |
| `tests/review-workspace.test.tsx` | Evidence Review UI, Confirm/Unclear/Exclude/Edit/Add/Remove, persistence | 2 | Automated and passed |
| `tests/brief-engine.test.ts` | Brief generation, override handling, edit preservation, Markdown | 6 | Automated and passed |
| `tests/brief-workspace.test.tsx` | Brief editing, checklist CRUD, auto-sync, Regenerate removal, PDF print | 6 | Automated and passed |
| `tests/evidence-ledger.test.ts` | Provenance mapping, edited preservation, unused request segments | 5 | Automated and passed |
| `tests/evidence-ledger-ui.test.tsx` | Ledger filtering and navigation to Evidence Review | 1 | Automated and passed |
| `tests/questions-engine.test.ts` | E+T+C+D scoring (0–12), sorting, top-5 split | 7 | Automated and passed |
| `tests/questions-ui.test.tsx` | Five Questions editing, custom questions, clipboard copy | 2 | Automated and passed |
| `tests/answer-link-codecs.test.ts` | LZ-string question-set & reply-code codecs, privacy exclusion | 6 | Automated and passed |
| `tests/answer-link-ui.test.tsx` | `/answer` form, reply-code generation, import, duplicate guard | 3 | Automated and passed |
| `tests/workspace.test.tsx` | New Scope Analysis presets, 5k limit, Scope Horizon tray, error/retry | 7 | Automated and passed |
| `tests/workspace-navigation.test.tsx` | `?tab=` query-param routing, fallback, `QuestionEditor` option inputs | 3 | Automated and passed |
| `tests/product-guide.test.tsx` | First-time welcome banner, 8-step tour, contextual `How this works` | 3 | Automated and passed |
| `tests/acceptance-bakery.test.tsx` | End-to-end Bakery workflow + quota warning + manual continuation | 2 | Automated and passed |
| `tests/scope-engine.test.tsx` | `WorkspaceOverview` real metrics & `ScopeEngine` fallback | 2 | Automated and passed |
| `tests/landing.test.tsx` | Landing page sections, hero toggle, mobile menu | 4 | Automated and passed |
| `tests/scope-story.test.tsx` | 5-chapter scroll/tab transitions, phone masking, auto-demo stop | 9 | Automated and passed |
| `tests/trace-scene.test.tsx` | `TraceScene` WebGL fallback, stage controls, captions | 2 | Automated and passed |
| `tests/routes.test.tsx` | `/`, `/app`, `/answer`, and 404 route rendering | 4 | Automated and passed |
| `tests/lib.test.ts` | Safe `localStorage`, LZ-string compression, ID utilities | 6 | Automated and passed |

---

## 2. Lint, TypeScript & Production Build Checks

| Check | Command | Result |
|---|---|---|
| ESLint | `npm run lint` | Passed (0 errors, 0 warnings) |
| TypeScript + Vite Build | `npm run build` (`tsc -b && vite build`) | Passed (built `dist/` cleanly in 3.56s) |

---

## 3. Manual Browser & Responsive Checks (Status)

The following checks require a live browser session with a configured `GEMINI_API_KEY` and have **not** been executed in an automated headless browser during this finalization pass:

| Check | Status | Notes |
|---|---|---|
| Live Gemini API extraction (`/api/analyze` with real key) | Not tested in this pass | Tested with mocked `fetch` in `tests/analyze-api.test.ts`; verify manually in incognito with `.env` / Vercel env vars |
| Incognito first-time user E2E walkthrough | Not tested in this pass | Automated equivalent covered in `tests/acceptance-bakery.test.tsx` and `tests/product-guide.test.tsx` |
| Browser Back/Forward & hard refresh on `/app?tab=...` | Not tested in this pass | Verified via `MemoryRouter` in `tests/workspace-navigation.test.tsx` |
| Physical A4 PDF visual output (`Download PDF` → Save as PDF) | Not tested in this pass | Printable DOM and `window.print()` verified in `tests/brief-workspace.test.tsx` |
| Responsive viewports (`1440px`, `1024px`, `768px`, `390px`, `320px`) | Not tested in this pass | Responsive Tailwind layouts implemented across all components; verify visually in Chrome DevTools |
