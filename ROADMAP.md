# TraceBrief Product Roadmap (`ROADMAP.md`)

**Team:** Ascend · **BuildX Hackathon Round 2**

All items below are **future work** and are not currently implemented.

---

## 1. Next Priorities (Immediate Post-Hackathon)

1. **Vercel SPA Routing Configuration (`vercel.json`)**
   - **Problem:** Hard-refreshing `/app?tab=...` or `/answer` in production can return a 404 on static hosts without a SPA rewrite rule.
   - **Proposed improvement:** Add a `vercel.json` rewrite forwarding non-`/api/*` routes to `/index.html`.
   - **Why it matters:** Ensures deep links and browser refreshes work reliably in production.
   - **Expected user benefit:** Seamless refresh and bookmarking on every TraceBrief URL.

2. **Carry Scope Horizon Preview Selections into Five Questions**
   - **Problem:** Questions staged in the **Scope Horizon** tray on New Scope Analysis are currently a local preview and are not carried into `FiveQuestions` after Gemini extraction.
   - **Proposed improvement:** Preserve user-staged preview topics and prioritize matching questions in `FiveQuestions` after analysis.
   - **Why it matters:** Connects the pre-analysis intuition directly to post-analysis clarification.
   - **Expected user benefit:** Less duplicate clicking when preparing client questions.

3. **Direct Binary PDF Download Fallback**
   - **Problem:** Browser Print-to-PDF (`window.print()`) relies on the user selecting "Save as PDF" and enabling background graphics in some browsers.
   - **Proposed improvement:** Offer an optional client-side PDF binary export alongside native A4 print while keeping exact TraceBrief typography.
   - **Why it matters:** Guarantees consistent output across mobile and desktop browsers.
   - **Expected user benefit:** One-click `.pdf` file download on mobile devices where print dialogs are limited.

---

## 2. Medium-Term Development

- **Improved Scope-Change Diffing:** Highlight exactly which Confirmed, Unclear, or Checklist items changed after importing a new client reply code.
- **Snapshot Version History:** Store named scope revisions (`v1`, `v2`, `Approved`) in `localStorage` or optional exportable JSON bundles so developers can compare revisions.
- **Multi-Round Client Clarification:** Track multiple reply-code rounds per project with timestamps and change summaries.
- **Additional Request-Language Support:** Expand caution rules, missing-decision heuristics, and live keyword rules beyond English/Hinglish patterns.

---

## 3. Long-Term Direction

- **Optional Workspace Sync & Team Collaboration:** Encrypted or opt-in cloud sync for small agencies sharing briefs across team members.
- **Structured Scope Exports:** Export verified scopes to GitHub Issues, Linear, or Notion while preserving each item's `REQ_*` evidence ID.
- **Client Sign-Off Audit Bundle:** Downloadable package pairing the A4 Project Brief PDF with the Evidence Ledger provenance table.
