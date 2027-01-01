# TraceBrief — Technical Architecture (`ARCHITECTURE.md`)

**Team:** Ascend · **BuildX Hackathon Round 2**

TraceBrief is a client-first React + TypeScript + Vite web application paired with a single stateless Vercel serverless function (`api/analyze.ts`). There is **no database** and **no authentication system**: all project state persists in browser `localStorage`, and client clarification links carry compressed question sets inside the URL fragment (`#`).

---

## 1. Architecture Overview

```mermaid
flowchart LR
  U["Developer Browser (/app)"] -->|"1. Live keyword rules (local)"| LR["liveRules.ts & ScopeIcebergPanel"]
  U -->|"2. Mask emails & phones"| MK["maskContacts() (src/lib/masking.ts)"]
  MK -->|"3. POST /api/analyze (masked text)"| API["Vercel Function (api/analyze.ts)"]
  API -->|"4. Prompt + JSON schema"| GEM["Google Gemini Flash-Lite API"]
  GEM -->|"5. Structured JSON"| ZOD["Zod Validation (GeminiExtractionSchema)"]
  ZOD -->|"6. Candidates"| VER["Deterministic Verification (verifyEvidence + cautionRules + detectMissing)"]
  VER -->|"7. Project state (localStorage)"| REV["Evidence Review (Source of Truth)"]
  REV -->|"8. Auto-sync"| BRF["Project Brief & A4 Print View"]
  REV -->|"9. Provenance"| LED["Evidence Ledger & Traceability Register"]
  REV -->|"10. E+T+C+D (0-12)"| FQ["Five Questions"]
  FQ -->|"11. LZ-string #fragment"| CL["Client Answer Page (/answer)"]
  CL -->|"12. Reply Code -> Explicit Approval"| REV
```

---

## 2. AI Extraction Pipeline (`api/analyze.ts` & `src/features/request/api.ts`)

1. **Browser Validation & Contact Masking:**
   - `validateRequestInput` enforces non-empty text and a `5,000`-character limit.
   - `maskContacts()` in `src/lib/masking.ts` replaces email addresses and phone numbers (including Indian `+91` / 10-digit formats) with same-length `*` tokens so character offsets remain aligned while the raw message stays in browser state.
2. **Serverless Execution:**
   - `src/features/request/api.ts` posts `{ request: masked }` to `POST /api/analyze`.
   - `api/analyze.ts` reads `GEMINI_API_KEY` and `GEMINI_MODEL` (defaulting to `gemini-3.5-flash-lite`) exclusively from server environment variables.
   - Input is validated with `AnalyzeRequestSchema` (Zod).
3. **Structured Output & Bounded Retry:**
   - Gemini is called with `temperature: 0.1` and `responseMimeType: 'application/json'`.
   - Output is parsed and validated against `GeminiExtractionSchema`. If the first response is malformed JSON or fails schema validation, `api/analyze.ts` performs **one** corrective retry before returning a safe error payload.
4. **Why AI Output Is Never Trusted Directly:**
   - Gemini only proposes `{ type, decision, quote }`. It never sets `Confirmed` status, character offsets, priority scores, or missing decisions.

---

## 3. Evidence Model & Deterministic Verification (`src/features/review/lib/`)

Every requirement is stored as a `RequirementPoint` (`src/types/index.ts`) with:
- `type`: `'deliverable' | 'feature' | 'constraint' | 'date' | 'responsibility'`
- `status`: `'Confirmed' | 'Unclear' | 'Missing'`
- `tags`: `Array<'Tentative' | 'Excluded'>`
- `source`: `'request' | 'developer' | 'client'`
- `quote`, `start`, `end`, `evidenceValid`, `suggestedStatus`, `suggestedTags`, `isOverride`

Verification pipeline (`buildReviewPoints.ts`):
1. **`verifyEvidence.ts`:** Matches the returned `quote` against the original request (and masked text when contacts were masked), allowing case-insensitive and whitespace-normalized matching, computing exact `[start, end]` offsets in application code. Missing or unfound quotes receive `evidenceValid: false` and cannot be auto-confirmed.
2. **`cautionRules.ts`:** Detects vague adjectives (`modern`, `simple`, `quickly`, `soon`, `nice`, etc.), conditional phrasing (`maybe`, `later`, `if possible`), and negative/exclusion statements (`don't need`, `no blog`, `without`), downgrading candidates to `Unclear` with `Tentative` or `Excluded` tags.
3. **`detectMissing.ts`:** Deterministically flags important absent decisions (e.g. `Required pages`, `Payment arrangements`, `Delivery or pickup`, `Target deadline`, `Completion criteria`) as `Missing` with `evidenceValid: false`.
4. **Human Review:** Developers inspect the **Annotated Manuscript** (`OriginalRequestPanel.tsx`), override statuses, toggle tags, or add/edit/remove requirements.

---

## 4. Project Brief Synchronization (`src/features/brief/lib/buildProjectBrief.ts`)

- **Single Source of Truth:** `RequestWorkspacePage.tsx` calls `regenerateProjectBrief(briefData, nextProject)` whenever `ReviewWorkspace` updates `project`, and checks `isBriefOutdated()` on mount and tab entry.
- **Categorization Rules:**
  - `hasValidConfirmedEvidence(point)` includes `Confirmed` items (not `Excluded`) that have valid quote spans, `source !== 'request'`, or explicit developer overrides (`isOverride === true`).
  - Confirmed items are grouped into `Deliverables`, `Features`, `Constraints`, `Timeline`, and `Responsibilities`.
  - `Unclear`, `Missing`, and `Tentative` items appear under `Items to Be Confirmed`.
  - `Excluded` items appear separately under `Exclusions`.
- **Edit Preservation:** `mergeBriefItems` and `mergeChecklistItems` key generated items by `sourcePointId` so manual developer edits (`isEdited: true`), custom brief items (`origin: 'custom'`), and checklist completion flags survive automatic synchronization.

---

## 5. Traceability Architecture (`src/features/evidence-ledger/lib/buildEvidenceLedger.ts`)

`buildEvidenceLedger(project, brief)` connects every brief line back to its origin:

`Original Source (REQ_* / MISSING_*) → Extracted Requirement → Project Destination (Confirmed Scope / To Be Confirmed / Exclusions)`

- **Source Categories:**
  - `client`: Verified or unverified quote from the original request (`[start–end]` span).
  - `developer`: Manually added by the developer.
  - `generated`: App-generated `Missing` clarification (explicitly marked as not a client statement).
  - `unlinked`: Custom brief item added directly in Project Brief without a linked requirement ID.
- **Unused Evidence:** `unusedEvidence` surfaces sentences in the original request that are not covered by any confirmed/active requirement span.

---

## 6. Five Questions & Prioritization (`src/features/questions/lib/`)

Unresolved `Unclear`, `Missing`, and `Tentative` points are converted into client-facing questions and scored deterministically by `scoreQuestions.ts`:

$$\text{Priority Score} = E + T + C + D \quad (\text{each } 0\text{–}3,\ \max = 12)$$

- **E (Effort impact)**, **T (Timeline impact)**, **C (Cost impact)**, **D (Dependency impact)**
- `prioritizeQuestions.ts` sorts deterministically by `totalScore` descending (with stable tie-breaking), selects the **top 5** questions, and places remaining items under **Other questions**.
- Developers can edit question wording, individual answer options (`optionUtils.ts`), and factor scores, or reorder/add/remove questions.

---

## 7. Answer Link Architecture (`src/features/answer-link/`)

1. **Question-Set Encoding (`questionSetCodec.ts`):** Selected questions (no internal scores, no full original request, no contacts) are validated with Zod and compressed with `lz-string` into `/answer#<payload>`.
2. **Client Response (`/answer`, `ClientAnswerPage.tsx`):** Works in any signed-out browser session without backend storage. Clients select options or enter custom answers and receive a compressed reply code.
3. **Reply-Code Import (`replyCodeCodec.ts` & `ImportClientAnswers.tsx`):** Validates the reply payload with Zod, checks `setId` against stored question sets, detects duplicate imports, and previews every proposed requirement update for **explicit developer approval** before updating `project`.

---

## 8. Data Persistence & Security

- **Storage Keys (`localStorage`):**
  - `tracebrief.request.draft.v1` — Draft request text
  - `tracebrief.review.project.v1` — Reviewed `Project`
  - `tracebrief.brief.data.v1` — `ProjectBriefData`
  - `tracebrief.questions.data.v1` — `QuestionsWorkspaceData`
  - `tracebrief.answerLink.state.v1` — Created question sets and imported replies
  - `tracebrief.guide.onboarding.v1` — Guided tour completion/skip status
- **Secret Handling:** `GEMINI_API_KEY` is read only inside `api/analyze.ts` on the server; never bundled into `dist/`.
- **Link Sharing Consideration:** URL-fragment compression is portable encoding, not encryption; links contain only the selected client-facing questions and project title.

---

## 9. Deployment Architecture

- **Frontend:** Built with `tsc -b && vite build` into static assets (`dist/`), with `TraceScene` (Three.js) code-split into a lazy chunk and never loaded on `/answer`.
- **Serverless:** `api/analyze.ts` deploys as a Vercel Serverless Function at `/api/analyze`.
- **Local Dev Parity:** `localApiDevPlugin()` in `vite.config.ts` serves `api/analyze.ts` at `/api/analyze` during `vite` dev server runs.
