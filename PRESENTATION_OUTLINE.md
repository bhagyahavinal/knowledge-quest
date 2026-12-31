# KNOWLEDGE QUEST — 7–10 Minute College Presentation Outline

**Title:** *KNOWLEDGE QUEST: Think Like an AI. Solve Like a Detective.*
**Topic:** Artificial Intelligence — Knowledge Representation (`Scripts` & `Ontologies`)
**Format:** Live Interactive Demo + Team Presentation (5 Members, ~8–9 Minutes)

---

## Timing & Team Allocation

| Time | Section | Speaker | Screen / Action |
| --- | --- | --- | --- |
| 0:00 – 1:15 | 1. Introduction, Problem Statement & Objectives | **Member 1** | Dashboard + `Start Demo Mode` |
| 1:15 – 2:30 | 2. Technologies Used & System Architecture | **Member 2** | Mission Briefing (`/#/mission`) |
| 2:30 – 4:15 | 3. Script Implementation & What-If Simulator | **Member 3** | Script Lab (`/#/script-lab`) |
| 4:15 – 6:00 | 4. Ontology Implementation & Live Knowledge Graph | **Member 4** | Ontology Explorer (`/#/ontology`) |
| 6:00 – 7:45 | 5. Reasoning Engine & Live Mystery Deduction | **Member 5** | AI Reasoning Centre (`/#/reasoning`) |
| 7:45 – 9:00 | 6. Real-World Applications, Conclusion & Q&A | **All Members** | Results / Demo Summary (`/#/results`) |

---

## Slide-by-Slide Speaking Script

### 1. Introduction (Member 1 — ~30s)
- Greet faculty and classmates; introduce the project name and tagline: **“Think Like an AI. Solve Like a Detective.”**
- Explain the core idea: teaching two classic symbolic AI Knowledge Representation techniques — **Scripts** and **Ontologies** — by solving a fictional college mystery (**CASE #001: The Missing Laptop**).

### 2. Problem Statement (Member 1 — ~25s)
- Undergraduate students often memorize definitions of Scripts and Ontologies from slides without seeing how an AI actually *uses* them together to reason.
- Unstructured guesswork mixes rumors with facts; intelligent systems require **structured, auditable representations**.

### 3. Objectives (Member 1 — ~20s)
- Represent an event timeline using **Scripts** (`Entry Conditions`, `Roles`, `Props`, `Scenes`, `Results`).
- Model domain entities and `IS-A` inheritance using an interactive **Ontology**.
- Combine both inside a **transparent rule-based reasoning engine** that separates facts, witness statements, assumptions, and derived inferences.
- Deliver a fully client-side, classroom-ready web app requiring zero paid APIs or backend setup.

### 4. Technologies Used (Member 2 — ~35s)
- **Frontend:** React 18, Vite 6, JavaScript (JSX), Tailwind CSS (dark + projector-friendly light themes).
- **Interactive Graph:** React Flow (`@xyflow/react`) for live node/edge visualization and ancestry highlighting.
- **UX & Persistence:** Framer Motion, Lucide React icons, React Router (`HashRouter`), and Browser `LocalStorage`.
- **AI Logic:** Pure deterministic JavaScript rule engine (no external LLM/API or ML claims).

### 5. System Architecture (Member 2 — ~40s)
- Clean separation of concerns across 4 layers:
  - `src/data/` — Declarative knowledge base (mission, evidence tiers, script events, ontology nodes/edges).
  - `src/logic/` — Pure engines (`scriptEngine.js`, `reasoningEngine.js`, `scoringEngine.js`).
  - `src/hooks/` — Persistent progress, LocalStorage sync, and instant reset (`useProgress.js`).
  - `src/pages/` & `src/components/` — Interactive mystery UI + guided **Demo Mode**.
- Live Demo Action: Click **Mission Briefing**, show the 4 suspects, and filter the Evidence Panel to highlight **Verified Facts** vs. **Assumptions** (`A-01` spare-key rumor).

### 6. Script Implementation (Member 3 — ~1m 45s)
- Define a **Script** (Schank & Abelson, 1977): a stereotypical sequence of events for a familiar situation.
- Point out the 5 components in the side panel: **Entry Conditions, Roles, Props, Scenes, Results** (plus the classic **Restaurant Script** reference).
- Live Demo Action:
  1. Click **Check Sequence** on the shuffled cards to show mismatch validation explanations.
  2. Reorder the 6 events (drag-and-drop or mobile `↑/↓` buttons) and verify `6 / 6 Correct` (`+30 pts`).
  3. Open the **What-If Simulator**, choose *"What if CAM-LAB-01 was offline at 3:32 PM?"*, and show the **Baseline vs. Hypothetical** side-by-side comparison (widening suspect pool from `1` to `4`). Emphasize that hypotheticals are *never* treated as verified facts.

### 7. Ontology Implementation (Member 4 — ~1m 45s)
- Define an **Ontology**: formal representation of **Classes, Instances, Properties, Relationships, and Axioms**.
- Show the **18-node, 27-edge** graph with **zero dangling instances** (`Person → Student/Employee`, `Physical Item → Electronic Device`, `Location`).
- Live Demo Action:
  1. Click **`Arjun`** or **`Laptop`** to trigger the **Live Knowledge Graph**: highlight **Direct Relationships**, **Parent Classes** (`IS-A` chain), and **Related Entities** with animated edges.
  2. Use the `Classes` / `People` / `Objects` filters and `Reset Graph`.
  3. Inspect properties and connected triples in the Node Inspector panel.

### 8. Reasoning Engine (Member 5 — ~1m 15s)
- Explain how the deterministic **5-rule JavaScript engine** combines the **Script timeline** with the **Ontology graph**:
  - `RULE-1`: Verified Presence (presence ≠ guilt).
  - `RULE-2`: Taxonomic Inheritance (`IS-A` traversal).
  - `RULE-3`: Access ≠ Responsibility guardrail.
  - `RULE-4`: Explicit Contradiction Detection (`W-02` vs `F-07/F-08`, `F-06` vs `F-07`, `A-01` vs `F-09`).
  - `RULE-5`: Temporal Elimination & Convergence.
- Highlight the **Interactive AI Thinking** 6-stage animation powered strictly by real case data (`F-01`–`F-10`).

### 9. Live Demonstration Finale (Member 5 — ~30s)
- Click **RUN AI ANALYSIS**, watch all 6 stages animate live, review the **Contradiction Warnings** and **Excluded Assumptions**, select **Arjun Verma**, click **Lock In Deduction**, and jump to **Results** (`100 / 100`, all 4 badges unlocked).

### 10. Real-World Applications (All Members — ~35s)
- **Healthcare:** Clinical care pathways (Scripts) + SNOMED CT medical taxonomies (Ontologies).
- **Cybersecurity:** Attack-chain timelines (Scripts) + STIX/TAXII threat graphs (Ontologies).
- **Search & Assistants:** Dialog flows + Google Knowledge Graph semantic entities.
- **Compliance & Forensics:** Auditable, explainable reasoning where every conclusion cites verified evidence.

### 11. Conclusion & Q&A (All Members — ~40s)
- Scripts answer *“What happens?”*; Ontologies answer *“What exists and how is it connected?”*.
- Combining both yields transparent, trustworthy, explainable AI reasoning.
- Invite questions from the audience/evaluators.

---

### Quick Presenter Tips
- Click **Start Demo Mode** on the Dashboard to guide the whole team with speaker cues and live route switching.
- If the classroom projector is bright, tap the **Sun / Moon** icon in the top header to switch to high-contrast Light Mode.
- Use **Restart Mission** before the next presentation batch to reset cleanly to `0 / 100`.
