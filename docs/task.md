# Semester Visualization Project — Task Checklist

**Project weight:** 45% of course grade
**Project score:** 100 points (+ up to 5 bonus)
**Team:** Preferably 3 students (2–3 permitted; solo requires instructor approval)
**Final goal:** An interactive dashboard that helps identified users analyze a meaningful dataset.

## Timeline

| Milestone | Due date | Points | Submission |
|---|---|---:|---|
| Project start | Oct 13, 2026 | — | — |
| Deliverable 1: Data, Users, Tasks, Abstraction | Nov 5, 2026 | 40 | PDF: ≤2 text pages + ≤2 figure pages |
| **Deliverable 2: Dashboard Prototype** | **Nov 24, 2026** | **15** | PDF: ≤2 text pages + ≤3 figure pages; optional URL/demo |
| **Final Dashboard & Live Demo** | **Dec 8, 2026** | **45** | Working dashboard + source code + README |
| Optional User Evaluation | Before Dec 8, 2026 | Up to +5 | PDF: ≤2 text pages + ≤1 figure page |

> **As of Nov 21, 2026:** Deliverable 1 is past due; Deliverable 2 and the final demonstration are upcoming.

## 0. Project Setup

- [ ] Confirm team membership and responsibilities.
- [ ] Select a dataset and document its source, attributes, limitations, and relevance.
- [ ] Define a meaningful analysis problem and intended users.
- [ ] Set up the project repository and choose implementation technology.
- [ ] Create a shared plan for milestones, responsibilities, and integration.

## 1. Deliverable 1 — Data, Users, Tasks, and Abstraction

**Due:** Nov 5, 2026 · **40 points** · **PDF: max 2 pages text + 2 pages figures**

### Dataset Description — 5 points
- [ ] Identify the dataset and link/cite its source.
- [ ] Explain what records and attributes represent.
- [ ] State whether data is public, personal, research, or organizational.
- [ ] Explain why the dataset is interesting and suitable for substantive analysis.
- [ ] Describe size, coverage, quality, limitations, and analytical potential.

### User Identification — 10 points
- [ ] Identify major user personas (ideally more than one).
- [ ] For each persona, describe background and relevant expertise.
- [ ] Describe motivations and decisions they want to make.
- [ ] Explain their tasks and context of use.
- [ ] Identify challenges, constraints, and pain points.

### Task Identification — 10 points
- [ ] Identify several meaningful analytical tasks per major persona.
- [ ] Phrase tasks first in the users' application-domain language.
- [ ] Map each task to a user's goal and information need.
- [ ] Prioritize the tasks the dashboard must support.

### Data & Task Abstraction — 15 points
- [ ] Identify data types and attributes (categorical, quantitative, temporal, spatial, etc.).
- [ ] Describe relationships and structures (tables, networks, hierarchies, sequences, etc.).
- [ ] Translate domain tasks into abstract operations (filter, compare, rank, find trends, identify outliers, etc.).
- [ ] Link each abstract task to the data attributes needed.
- [ ] Include tables/figures that clarify the mapping.

### Submission
- [ ] Proofread the report and verify traceability from users → tasks → abstractions.
- [ ] Export and submit PDF within the page limits.

## 2. Deliverable 2 — Visualization/Dashboard Prototype

**Due:** Nov 24, 2026 · **15 points** · **PDF: max 2 pages text + 3 pages figures**

### Design & Views
- [ ] Review Deliverable 1 tasks and select primary user workflows.
- [ ] Sketch the overall dashboard layout and navigation.
- [ ] Design the main visualizations with appropriate encodings (position, size, color, etc.).
- [ ] Define individual and coordinated views and what each reveals.
- [ ] Include key controls such as filters, selectors, legends, and detail panels.

### Interactions
- [ ] Specify meaningful filtering, sorting, selection, and highlighting.
- [ ] Specify tooltips/details on demand and comparison workflows.
- [ ] Specify brushing/linking or other cross-view coordination where useful.
- [ ] Illustrate 2–3 end-to-end scenarios showing how users answer important questions.

### Prototype & Design Rationale
- [ ] Produce clear mockups, screenshots, sketches, or an early interactive prototype.
- [ ] Annotate the views and interaction behavior.
- [ ] Explain why each chosen visualization fits its data and analytical task.
- [ ] Explain how coordinated views and interactions support the intended users.
- [ ] Check that the proposed design is feasible to implement before Dec 8.

### Submission
- [ ] Prepare the PDF (≤2 pages text + ≤3 pages figures).
- [ ] Optionally include a working prototype URL or live-demo link.
- [ ] Submit by Nov 24.

## 3. Final Dashboard & Live Demonstration

**Due:** Dec 8, 2026 · **45 points** · **Working dashboard + source code + README**

### Implementation
- [ ] Prepare and validate the dataset; document preprocessing and limitations.
- [ ] Implement the dashboard layout and major visualizations from Deliverable 2.
- [ ] Verify accurate data mappings, scales, labels, legends, and aggregations.
- [ ] Implement meaningful interactions that help users complete tasks.
- [ ] Coordinate views so user selections/filters update relevant charts.
- [ ] Add helpful details on demand and comparison/exploration workflows.
- [ ] Test edge cases, empty states, loading behavior, and representative user paths.
- [ ] Ensure the system launches reliably for the live demo.

### Quality Assurance
- [ ] Confirm each major Deliverable 1 analytical task is supported by a user workflow.
- [ ] Confirm final views align with the Deliverable 2 design (document changes if needed).
- [ ] Verify data is explained and visual representations are correct.
- [ ] Check readability, accessibility, and usability of interactions.
- [ ] Run a full demo rehearsal and prepare a fallback (e.g., recorded demo) if appropriate.

### Packaging & Submission
- [ ] Clean and organize source code and dependencies.
- [ ] Write README with setup, dependencies, run instructions, data source, and usage.
- [ ] Deploy via GitHub Pages, Netlify, Streamlit Community Cloud, or package for local use.
- [ ] Test the hosted URL or local installation from a clean environment.
- [ ] Submit the functioning dashboard, source code, and README by Dec 8.

### Live Presentation — Approximately 5 Minutes
- [ ] **Introduction (1–2 min):** Explain dataset, users, problem, motivations, and tasks.
- [ ] **Demonstration (~3 min):** Walk through 2–3 concrete analytical tasks, not every feature.
- [ ] Show how interactions reveal insights and help users compare/explore data.
- [ ] Practice transitions, timing, and likely questions.

### Final Demo Grading Checklist — 45 points
- [ ] Data clearly explained — **2.25**
- [ ] Problem clearly explained and motivated — **9**
- [ ] Proposed solution clearly explained — **4.5**
- [ ] Solution matches the data and problem — **9**
- [ ] Tool correctly implements the proposed solution — **11.25**
- [ ] Meaningful interactivity — **4.5**
- [ ] Tool functional and working — **2.25**
- [ ] Presentation and delivery — **2.25**

## 4. Optional User Evaluation — Up to 5 Bonus Points

**Due:** Before the Dec 8 demonstration · **PDF: max 2 pages text + 1 page figures**

- [ ] Choose an appropriate evaluation method (e.g., task-based usability test).
- [ ] Recruit representative users or document evaluation context.
- [ ] Prepare tasks based on the project's identified analytical goals.
- [ ] Gather observations, task completion results, comments, or feedback.
- [ ] Analyze findings and identify usability issues or supported strengths.
- [ ] Make feasible improvements based on findings.
- [ ] Write and submit the concise evaluation report before the demo.

## Immediate Priorities (Nov 21 → Dec 8)

- [ ] **By Nov 24:** Finalize dashboard mockups, interaction scenarios, design rationale, and Deliverable 2 PDF.
- [ ] **Nov 25–30:** Implement core data loading, principal charts, and dashboard layout.
- [ ] **Dec 1–4:** Implement cross-view interactions, refine design, and validate analytical workflows.
- [ ] **Dec 5–6:** Test system, package code, finalize README, and optionally evaluate with users.
- [ ] **Dec 7:** Rehearse five-minute demo and verify deployment/local startup.
- [ ] **Dec 8:** Submit final artifacts and demonstrate the working dashboard.
