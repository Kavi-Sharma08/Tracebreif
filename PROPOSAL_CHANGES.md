# Changes from Round 1 Proposal (`PROPOSAL_CHANGES.md`)

**Team:** Ascend · **BuildX Hackathon Round 2**

*(Note: The original `TraceBrief_Ascend.pdf` file from Round 1 is not stored inside this repository; this comparison is based on the Round 1 specification and roadmap referenced throughout the project.)*

| Area | Round 1 Proposal | Actual Round 2 Implementation | Reason for Change | Core Objective Preserved? |
|---|---|---|---|---|
| **Default Gemini Model** | Gemini Flash-Lite (`gemini-2.5-flash-lite` era) | Configurable via `GEMINI_MODEL` env var, defaulting to `gemini-3.5-flash-lite` in `api/analyze.ts` | Keeps model selection flexible via server environment variables | Yes |
| **New Scope Analysis Preview** | Plain request textarea + character count | Added **Document Drafting Surface**, **Live Markup**, and **Scope Horizon** (`liveRules.ts` + `ScopeIcebergPanel.tsx`) | Gives immediate browser-side visibility into Heard, Vague, and Hidden topics before calling Gemini | Yes |
| **Landing Page Visuals** | Editorial landing page | Added lazy-loaded Three.js `TraceScene` workflow in Hero and scroll-driven `ScopeStory` | Visually explains *Client message → Scanner → Brief → Client answers* without altering product logic | Yes |
| **Workspace Navigation** | Single `/app` view switcher | Six tabs under `/app?tab=...` (`overview`, `evidence-review`, `project-brief`, `evidence-ledger`, `five-questions`, `client-link`) + Global Scope Status Ribbon | Enables deep-linking, refresh preservation, and consistent status visibility | Yes |
| **Project Brief Sync & Regeneration** | Manual **Regenerate brief** button when review changes | Removed **Regenerate** button; `RequestWorkspacePage` auto-syncs `ProjectBrief` whenever `Evidence Review` changes while preserving manual edits | Prevents stale briefs (like missing newly confirmed requirements) without losing developer edits | Yes |
| **Project Brief Export** | Markdown clipboard copy | Kept Markdown copy + added **Download PDF** with dedicated A4 print layout (`ProjectBriefPrintView.tsx`) | Provides a clean, client-ready multi-page A4 scope document | Yes |
| **Evidence Ledger Presentation** | Provenance list + unused text | Added **Traceability Register** (`Original Source → Extracted Requirement → Project Destination`) | Makes source-to-brief provenance scannable at a glance | Yes |
| **Five Questions Editor** | Single multiline options textarea | Individual `Option 1`, `Option 2`, … inputs with Add/Move/Remove and deduplication | Makes editing and validating client options much less error-prone | Yes |
| **Onboarding & Help** | Not in Round 1 | Added first-time `WelcomeBanner`, 8-step `ProductGuideModal`, and `How this works` contextual help | Helps first-time users and judges understand every instrument without external docs | Yes |
| **Live Deployment Config** | Vercel deployment | `api/analyze.ts` and `vite.config.ts` dev middleware implemented; `vercel.json` not yet committed | Local dev/build prioritized first; Vercel SPA rewrite can be configured in Vercel or `vercel.json` | Partial (manual deploy check required) |
