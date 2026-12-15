# SEF Assignment 2: context for Claude

Read this before doing any A2 work. Written 14 Dec 2026.

## How to work with Hòa
- Re-read the current file in this folder before editing. Hòa's copy is the source of truth.
- Change only what was asked, edit the file directly, and do not paste the whole file back.
- Do not run Git commands.
- If a request is unclear, or conflicts with Hòa's own edits, ask first.

## The project
- Course: ISYS3416 Software Engineering Fundamentals, RMIT Vietnam, 2026C.
- Group: SGS - Group 3 - Team 5. Four members: Hòa, Len, Phu, Yuki.
- Product: **BizBoard**, a responsive web business analytics application (mobile first) with dashboards, KPIs, analytics, reports, alerts and group sharing.
- BizInsight was an earlier example plan. It is not the chosen project.

## Assignment 2 at a glance
- **Due: 20 Dec 2026, 23:30.** 50 points, 35 pages maximum.
- Full brief and rubric: `A2_Requirements.md` (same folder).

| Criterion | Pts | What "Excellent" needs |
|---|---|---|
| Introduction and M1 revisions | 5 | Every change, addition and removal since A1 listed, grouped and justified |
| Design pattern | 10 | Pattern adapted to BizBoard; roles, interactions, benefits; linked to class and sequence diagrams |
| UI/UX | 10 | Original, consistent, clear navigation, accessible, responsive, tied to use cases |
| Sequence diagrams | 10 | All relevant use cases; correct notation (activation, returns, conditions, loops); described |
| Class diagram | 10 | Attributes, methods, visibility, relationships, multiplicity; matches sequence diagrams |
| Methods and management | 5 | Methodology, timeline and estimation technique, justified |

Also required: each member submits their own peer evaluation and reflection as one file. The group report goes to Turnitin with the diagram files, not zipped. StarUML needs the `.mdj` file; for Lucidchart a PDF or image is fine. File names follow `GroupNo_MaterialType`.

## A1 feedback: 38 / 50
| Criterion | Score | Lecturer's comment (paraphrased) | Action for A2 |
|---|---|---|---|
| Introduction and overall description | 3.7 / 5 | User classes lack skill levels. Excluding live APIs and AI anomaly detection narrows the brief | Add skill level per user class. Revisit scope (open decision 1) |
| User stories | 8.5 / 10 | Some ACs bundle several conditions | One condition per AC |
| Use cases | 8.2 / 10 | No use case diagram; some use cases are thin and CRUD-like | Add the diagram. Merge or deepen thin use cases |
| Functional requirements | 8 / 10 | FR-004, FR-008, FR-010 are compound | Split them, one behaviour each |
| Non-functional requirements | 2.3 / 4 | Several are really functional; no response-time, availability, scalability, usability or backup targets | Move functional ones to FRs. Add a measurable target for each of the five |
| Traceability | 2.1 / 3 | No justification paragraph; ACs not mapped to FRs | Add the paragraph and an AC-to-FR mapping |
| Activity diagram | 5.2 / 8 | Description good, diagram unreadable | Export as vector or high resolution; split across pages or landscape |

## A1 baseline
Source: `../Assignment_1/BizBoard_Group_Work_Guide.md`. This is the planning guide, **not the submitted report**.

**Check against the submitted report before using IDs or NFRs.** The guide has a use case diagram instruction and NFRs for response time (NFR-01), availability (NFR-09) and usability (NFR-13), but the feedback says these are missing. The submitted report may differ from the guide.

**Roles:** Business User, User Administrator, Data Manager. No Group Owner; "Member" is the only role inside a group.

**KPIs (exact names):** Total Sales, Average Order Value, Total Revenue, Revenue Growth, New Customers, Customer Retention Rate, Active Users, Conversion Rate.

**Key rules**
- Data is sample datasets and uploaded files. Refresh every 5 minutes, or at once on upload.
- Alerts are user-defined thresholds, sent in app and by email.
- Sharing is with whole groups only, never individuals. Dashboard snapshots are view only.
- Excluded in A1: live APIs, AI anomaly detection, market intelligence, dedicated mobile app, organisation hierarchy.

**A1 work split:** Hòa: Dashboard and KPI management, plus Data Manager (unassigned in the guide, taken by Hòa). Len: analytics. Phu: reporting and notifications. Yuki: collaboration and access.

## Open decisions (ask Hòa, do not assume)
1. **Scope:** bring live API integration, AI anomaly detection and/or market intelligence into A2? The A1 brief asks for real-time integration of mobile analytics, BI and market intelligence.
2. **Design pattern:** not chosen. Candidates suggested by Claude: Observer (data refresh, alert rules, notifications), Strategy (alert conditions or KPI calculations), MVC (overall structure).
3. **Methodology and estimation:** Scrum, Waterfall or Hybrid, and which estimation technique.
4. **A2 work split:** not decided.
5. **Tools:** UI design tool, and draw.io, StarUML or Lucidchart for diagrams (A1 used draw.io).

## Suggested order
1. Get the submitted A1 report into this folder.
2. Settle decisions 1 to 4.
3. Write the revision log from the feedback table.
4. Choose the pattern, then class diagram, then sequence diagrams.
5. UI screens, then timeline and estimation.
6. Check names and IDs across all parts, page limit and file names.
