# BuildX Hackathon Round 2 — Submission Checklist (`SUBMISSION_CHECKLIST.md`)

**Team:** Ascend · **Product:** TraceBrief

---

## Required Submission Deliverables

1. **Final working project link:**
   - Status: **Pending deployment / manual verification** (deploy `main` to Vercel with `GEMINI_API_KEY` and `GEMINI_MODEL` configured, then paste the live `https://*.vercel.app` URL here before submitting).
2. **Final source-code repository:**
   - `https://github.com/Kavi-Sharma08/Tracebreif` (branch `main` — push final local commits after review).
3. **Final product PDF:**
   - `TraceBrief_Ascend_Final.pdf` (located in the project root).
4. **Complete list of features:**
   - Documented in [`FEATURES.md`](./FEATURES.md).
5. **Technical architecture and implementation summary:**
   - Documented in [`ARCHITECTURE.md`](./ARCHITECTURE.md).
6. **Explanation of changes from Round 1:**
   - Documented in [`PROPOSAL_CHANGES.md`](./PROPOSAL_CHANGES.md).
7. **Testing details and future roadmap:**
   - Documented in [`TESTING.md`](./TESTING.md) and [`ROADMAP.md`](./ROADMAP.md).

---

## Signed-Out Browser Verification Checklist (Before Submitting)

Run these checks in a **fresh Incognito / Private browser window** on the deployed URL:

- [ ] Landing page (`/`) loads cleanly with no console errors; `TraceScene` and `ScopeStory` work.
- [ ] Clicking **Open Workspace** navigates to `/app` with no login wall.
- [ ] First-time **Welcome to TraceBrief** banner appears; **Take the guided tour** steps through all 8 steps; **Skip for now** persists across refresh.
- [ ] Submitting the **Bakery** or **Gym** request calls `POST /api/analyze` (live Gemini key configured on Vercel) and masks phone/email contacts in the outgoing payload.
- [ ] **Evidence Review** (`/app?tab=evidence-review`) highlights exact quotes and allows changing statuses (`Confirmed`, `Unclear`, `Tentative`, `Excluded`).
- [ ] **Project Brief** (`/app?tab=project-brief`) updates automatically when Evidence Review changes, preserves manual edits, copies Markdown, and opens **Download PDF** cleanly.
- [ ] **Evidence Ledger** (`/app?tab=evidence-ledger`) displays the Traceability Register and navigates back to Evidence Review on click.
- [ ] **Five Questions** (`/app?tab=five-questions`) allows editing question text and individual options (`Option 1`, `Option 2`, `Add option`).
- [ ] **Client Link** (`/app?tab=client-link`) generates a `#` share URL; opening it in a second Incognito window (`/answer#...`) renders the client form without login and produces a valid reply code.
- [ ] Importing the reply code previews proposed changes and updates the project only after explicit developer approval.
- [ ] Direct navigation & refresh work on `/app?tab=overview`, `/app?tab=evidence-review`, `/app?tab=project-brief`, `/app?tab=evidence-ledger`, `/app?tab=five-questions`, `/app?tab=client-link`.
- [ ] Responsive layout has no horizontal overflow at `1440px`, `1024px`, `768px`, `390px`, and `320px`.
