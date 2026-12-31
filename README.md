# KNOWLEDGE QUEST

**Think Like an AI. Solve Like a Detective.**

An interactive, futuristic detective-themed educational web application built for a college Artificial Intelligence academic project on **Knowledge Representation (KR)** techniques: **Scripts** and **Ontologies**.

Instead of reading passive slides, users can investigate five fictional cases by reconstructing chronological event scripts, exploring case-specific ontologies, and executing a transparent client-side rule-based reasoning engine. The original **CASE #001: The Missing Laptop** remains the default case.

> **Academic Transparency:** All logic runs 100% locally in the browser using deterministic JavaScript data and IF–THEN logical rules. No backend server, database, paid service, user authentication, or external AI API key is required.

---

## Tech Stack

- **React 18** + **Vite 6** (JavaScript / JSX)
- **Tailwind CSS 3** with custom dark/light theme CSS variables
- **React Flow (`@xyflow/react`)** for interactive ontology knowledge graphs
- **Framer Motion** for smooth page and reasoning-trace animations
- **Lucide React** for icons
- **React Router (`HashRouter`)** for reliable client-side navigation
- **LocalStorage** for persisting progress, scores, badges, timeline state, and theme

---

## Setup & Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Build for production
npm run build

# 4. Preview the production build locally
npm run preview
```

Open the URL printed by Vite (default: `http://127.0.0.1:5173`).

---

## Project Folder Structure

```text
src/
├── components/
│   ├── EventCard.jsx          # Draggable + mobile up/down timeline card
│   ├── EvidenceCard.jsx       # Classified fact/witness/assumption/conclusion card
│   ├── NetworkBackground.jsx  # Subtle animated node-link canvas backdrop
│   ├── Navbar.jsx             # Sticky header (case pill, progress, score, theme toggle)
│   ├── NodeGraph.jsx          # Interactive React Flow ontology graph + controls
│   ├── ScoreCard.jsx          # Glassmorphism metric card
│   └── Sidebar.jsx            # Desktop sidebar + responsive mobile drawer
├── data/
│   ├── caseLibrary.js        # Five case definitions, case rules, and case lookup
│   ├── evidenceData.js        # Verified facts, witness statements, assumptions, conclusions
│   ├── missionData.js         # CASE #001 story, 4 suspects, 4 locations, 4 objects, solution
│   ├── ontologyData.js        # Classes, people, objects, locations, typed edges
│   └── scriptData.js          # Lab incident script, restaurant example, What-If scenarios
├── hooks/
│   └── useProgress.js         # LocalStorage persistence, scoring, and theme hook
├── logic/
│   ├── reasoningEngine.js     # Data-driven chaining, contradictions, confidence & XAI trace
│   ├── scoringEngine.js       # 100-point rubric & achievement badge evaluator
│   ├── scriptEngine.js        # Chronology, missing/duplicate event, dependency validation
│   ├── detectiveAssistant.js  # Local evidence-grounded question answering
│   └── engines.test.js        # Node tests for reasoning, script, score, and assistant
├── pages/
│   ├── Dashboard.jsx          # Hero banner, progress metrics, engines & badges
│   ├── InvestigationWorkspace.jsx # Searchable evidence board, relationship editor & assistant
│   ├── Analytics.jsx          # Local progress and evidence analytics
│   ├── Learn.jsx              # Theory guide (KR, Scripts, Ontologies, comparison table)
│   ├── Mission.jsx            # Case dossier, suspect profiles, evidence filter panel
│   ├── OntologyExplorer.jsx   # Graph explorer, filters, inspector & quick-jump chips
│   ├── ReasoningCentre.jsx    # Step-by-step AI analysis, contradictions & deduction form
│   ├── Results.jsx            # Final score breakdown, badges, solution & restart
│   └── ScriptLab.jsx          # Timeline puzzle, What-If simulator, restaurant script
├── App.jsx
├── index.css
└── main.jsx
```

---

## Implemented Features

1. **Dashboard** — Futuristic hero banner, custom SVG knowledge-network illustration, live progress metrics, module cards, and achievement previews.
2. **Case Management** — Select one of five independent fictional cases: Missing Laptop, Mysterious Server Breach, Missing Examination Paper, Laboratory Mystery, or Confidential File Leak. Every case has its own suspects, evidence, timeline, ontology, rule set, and result. The selected case is available throughout the existing modules.
3. **Mission Briefing** — Filterable evidence is classified as *Verified Facts*, *Witness Statements*, *Assumptions*, and *Derived Conclusions*. Access or presence alone is never treated as proof of responsibility.
4. **Script Lab** — Drag-and-drop event timeline puzzle with mobile-friendly up/down controls, validation explanations, five script components, a **Restaurant Script** example, and a **What-If Simulator**. Users can create and remove case-scoped events; custom events participate in chronological validation and can declare a prerequisite event.
5. **Ontology Explorer** — Interactive `@xyflow/react` graph with zoom/pan, node search, relationship filters, connected-node highlighting, detail inspection, and local creation of nodes and typed relationships.
6. **AI Reasoning Centre** — Transparent symbolic inference with structured evidence claims, forward chaining to a fixed point, backward proof verification, reliability-weighted evidence, contradiction references, heuristic confidence, and explicit uncertainty. Rules and conclusions are case-driven.
7. **Results & Achievements** — Case-specific score out of 100, elapsed time, rubric breakdown, concepts learned, local badges, supported lead, explanation, and mission restart.
8. **Learning Centre** — Undergraduate reference for Knowledge Representation, Scripts, Ontologies, and their comparison.
9. **Responsive UI & Theme Toggle** — Dark cyber theme by default and optional light theme persisted in LocalStorage.
10. **Investigation Workspace** — Search/filter evidence, rearrange evidence cards, create/remove links among evidence and entities, add explicitly unverified notes, and review a local action history.
11. **Local Detective Assistant** — Deterministic answers retrieved from the selected case, with source citations and uncertainty notes. It is not an LLM and makes no external API calls.
12. **Analytics Dashboard** — Displays selected-case progress, evidence counts, contradictions, inferences, elapsed time, rubric score, and browser-local progress across cases. No shared leaderboard is claimed.
13. **Learning and Gamification** — Three KR quizzes, a date-stable daily evidence-classification challenge, local XP bonuses, four personal detective ranks, achievement badges, and progressive reasoning hints. XP is separate from the case's capped 100-point mission score.
14. **Completion Certificate** — A printable, browser-generated learning record after a supported lead is submitted. The certificate explicitly states that it is not an accredited academic credential.

## Five Case Data Model

`src/data/caseLibrary.js` exports the `CASES` registry and `getCase`. Each case follows a common shape: `id`/`code`, narrative, suspects, locations, objects, evidence records, ordered events, ontology nodes/edges, rule definitions, display-rule descriptions, and scoring rubric. The original CASE-001 data is retained; the other cases use fictional, distinct evidence and entity IDs.

The shared page components and engines receive the selected case as data rather than importing a fixed suspect or case conclusion. Custom script events, ontology additions, board links/notes/history, and mission progress use case-specific LocalStorage keys. CASE-001 keeps its original progress key for continuity. This is browser storage, not multi-user or server persistence.

---

## How Scripts Are Implemented

- Defined declaratively in `src/data/scriptData.js` using the classic Schank & Abelson structure: **Entry Conditions, Roles, Props, Scenes, and Results**.
- Each case provides its own canonical event sequence; custom events are incorporated into the sequence using their time value.
- `src/logic/scriptEngine.js` compares each event’s current slot to its expected slot and explains whether misplaced events sit too early or too late.
- The **What-If Simulator** lets students inject hypothetical script modifications and see which rule or scene breaks, clearly labeled as hypothetical rather than factual.

---

## How Ontologies Are Implemented

- Defined in `src/data/ontologyData.js` as typed node objects (`class`, `person`, `object`, `location`) — **18 nodes and 27 semantic edges** (`taxonomy`, `spatial`, `role`, `object`, `evidence`).
- Forms a complete inheritance hierarchy with zero dangling instances (`Rahul IS-A Student IS-A Person`, `Arjun IS-A Employee IS-A Person`, `Laptop IS-A Electronic Device IS-A Physical Item`, `Student Bag / Access Card IS-A Physical Item`, `Computer Laboratory IS-A Location`).
- Rendered interactively in `src/components/NodeGraph.jsx` using React Flow custom nodes, dynamic edge opacity highlighting, category filtering, and an inspector side panel showing properties and bidirectional relations.

---

## How the Reasoning Engine Works

Implemented in `src/logic/reasoningEngine.js`. Evidence records may contain structured claims (`subject`, `predicate`, `object`, and optional time). The inference engine:

1. Separates verified facts, witness statements, and assumptions; assumptions have zero inference weight.
2. Uses explicit IF–THEN production rules and forward chaining to infer elimination, potential lead, and timeline-conflict facts until a fixed point.
3. Backward-queries the supported-lead goal against the saturated rule-derived knowledge base and retains the contributing evidence IDs as a proof reference.
4. Traverses ontology `IS-A` relationships, flags claim conflicts without silently discarding either source, and computes an evidence-support heuristic.
5. Returns a trace containing evidence IDs, rule IDs, confidence, and limitations. Confidence is **not** a probability of guilt, and a lead is not a legal or factual finding.

The rule engine accepts case-owned evidence, suspects, ontology, events, and rules using one schema. Its lead confidence is an evidence-support heuristic, not a probability of guilt. Inference records cite source evidence and rules; unknown or unsupported information remains uncertain.

## Progress and Scoring

The scoring engine applies each selected case's rubric and clamps component contributions to their configured maxima. Progress, script attempts, reasoning activity, selected deduction, and badges are stored locally per case. Scores are educational progress indicators; they do not represent certainty or guilt. Cross-case analytics only reads keys available in the current browser profile.

## Validation

Run the focused automated engine tests and production build:

```bash
npm test
npm run build
```

Tests cover forward/backward proof paths, evidence exclusion, contradiction and suspect ranking, missing/duplicate/unknown script events, event dependencies, scoring caps, and assistant citations.

---

## Classroom Demonstration Guide (5-Member Team)

| Member | Section to Present | Key Demo Action |
| --- | --- | --- |
| **Member 1** | Dashboard & Intro | Show **KNOWLEDGE QUEST**, explain the problem statement, and highlight the 3 AI engines & theme toggle. |
| **Member 2** | Case & Mission Briefing | Select a case, introduce its suspects, and filter evidence by source type. |
| **Member 3** | Script Lab | Rearrange events, show validation explanations, add a custom event, and test a **What-If** scenario. |
| **Member 4** | Ontology Explorer | Select a node, explain connected relations, and create a local node or edge. |
| **Member 5** | AI Reasoning Centre & Results | Show the selected case's evidence-backed inference trace, uncertainty, supported lead, and rubric score. |

*Tip for projectors:* Use the dark theme (default) or switch to light mode via the top-right Sun/Moon icon if the classroom lighting is very bright. See [`PRESENTATION_OUTLINE.md`](./PRESENTATION_OUTLINE.md) for the full 7–10 minute speaking script and timing breakdown.
