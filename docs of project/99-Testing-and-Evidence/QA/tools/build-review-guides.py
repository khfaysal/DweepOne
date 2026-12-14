raise SystemExit("Historical authoring script: do not regenerate the simplified handbook from the old audit model.")
from pathlib import Path
import json
R=Path(__file__).resolve().parents[3];M=json.loads((R/'99-Testing-and-Evidence/QA/evidence/documentation-model.json').read_text())
def w(p,s): (R/p).write_text(s.strip()+'\n')
w('90-Developer-Reference/Project-Management/github-project-workflow.md','''# Proposed GitHub Project workflow

This is a local plan. No remote issue, board, assignment or milestone was created. The documentation-generation approval did not authorize publishing GitHub content.

Use **Backlog → To Do → In Progress → In Review → Done**. Backlog contains scoped proposals; To Do means acceptance criteria and prerequisites are ready; In Progress means one contributor has reserved the relevant files; In Review means implementation/evidence is ready to inspect; Done requires acceptance and integration, not merely a passing build.

| Field | Suggested values / use |
| --- | --- |
| Status | Exactly the five stages above |
| Priority | P0 urgent blocker, P1 high, P2 normal, P3 optional |
| Type | Documentation, verification, defect, enhancement, data |
| Owner | Named contributor only after agreement; engineering issues currently unassigned |
| Requirement / feature | FR/NFR/F IDs from this pack |
| Evidence | Test/log/diagram links and execution environment |
| Scope | Exact files or modules reserved for work |
| Milestone | Documentation, integration, release verification, future capability |

The existing [coordination rules](../../docs/work-tracker.md) remain authoritative: use existing `dev`, coordinate overlapping paths, use separate workspaces for separate people, and leave committing/pushing/PR actions to the user. Its legacy status labels map as follows: Planned → Backlog or To Do; In progress → In Progress; Review → In Review; Done → Done. Blocked is tracked as an impediment field on the current stage, not an extra board column. Do not rewrite earlier task rows to change their meaning.

This task records coordination inside the exact requested documentation folder because the master request forbids artifacts elsewhere. The old work tracker is unchanged. No automatic pull, reset, branch creation or merge accompanies a documentation handoff. Before later implementation, inspect current remote state and shared-file ownership; do not send messages to collaborators without authorization.

Use the [issue drafts](proposed-issue-backlog.md) as reviewable descriptions. If remote publication is later requested, preserve their acceptance criteria, attach source/evidence links, and use repository-relative or commit-pinned links as appropriate. Do not mark unexecuted integration or browser checks Done.
''')
issues=[
('ISS-01','Review and accept the documentation pack','P2','In Review','Documentation','FR-01–FR-20; NFR-01–NFR-10',[1,10,16,17],[1,4,14,15],
 'The approved source-based report is generated; a human review should confirm terminology, academic presentation and evidence boundaries before integration.',
 ['All 20 feature chapters and 17 A–I diagrams are accessible from the root index.','Requirements link to code, validation and named evidence; no unexecuted checks are labeled PASS.','Only docs of project is changed; reviewer accepts the source snapshot and known limits.'],
 ['Run the documentation validator and Mermaid parser.','Walk the teacher guide and inspect at least one full requirement-to-test chain.']),
('ISS-02','Execute the five skipped MongoDB integration cases safely','P1','To Do','Verification','FR-02, FR-03, FR-05, FR-08, FR-09',[2,3,5,8,9],[4,7,8,11],
 'The audit intentionally ran without a test database. Transactional account, dashboard, Google, request and table integration evidence is missing.',
 ['Use an isolated disposable transaction-capable MongoDB target and document setup/cleanup.','Execute all five currently skipped cases; record exact command, snapshot and outcomes.','Investigate any failures without changing production records or concealing skips.'],
 ['Review integration setup and cleanup code before setting TEST_MONGO_URI.','Retain raw runner output and verify concurrent confirmation/ownership assertions.']),
('ISS-03','Verify browser, keyboard, reduced-motion and offline behavior','P1','To Do','Verification','NFR-06, NFR-07; FR-01, FR-11, FR-15, FR-16, FR-17',[1,11,15,16,17],[2,16],
 'Build and data tests do not establish usable layouts, accessible navigation, motion preferences or reliable offline cache behavior.',
 ['Record narrow/wide viewport checks on supported browsers and explicit devices.','Verify visible focus, labels, keyboard operation, media fallback and reduced motion.','Exercise previously populated SOS cache offline without dialing emergency numbers.','Agree performance budgets before reporting measured compliance.'],
 ['Run corresponding MAN cases and save sanitized browser evidence.','Record loading/empty/error states and blocked-provider behavior.']),
('ISS-04','Verify Google, Cloudinary and map deployment integrations','P1','To Do','Verification','FR-03, FR-12, FR-16, FR-20',[3,12,16,20],[1,8,14,16],
 'Optional provider code exists but this pack does not prove configured production origins, live uploads, cleanup or island tile coverage.',
 ['Use a controlled test deployment and disposable accounts/assets.','Verify client-only Google sign-in/linking and mismatched/expired challenge rejection.','Publish/unpublish a licensed test photo, confirm anonymous delivery and test replacement cleanup.','Record actual map coverage and attribution; retain local fallback when unavailable.'],
 ['Run MAN-03, MAN-12, MAN-16 and MAN-20.','Never log tokens, secrets or real customer records.']),
('ISS-05','Add trusted arrival reporting and atomic count updates','P1','Backlog','Enhancement','FR-18, proposed FR-21',[18],[17],
 'Current POST accepts unauthenticated reporting and stores optional scan deduplication separately from the counter increment. It cannot establish verified passenger totals.',
 ['Agree an operator/integration authentication model and abuse limits.','Require stable event identifiers and atomically apply deduplication plus increments.','Preserve documented 06:00/18:00 reporting boundaries and ignored outgoing behavior.','Label UI counts according to actual trust guarantees.'],
 ['Add unauthorized/replayed-event and partial-failure cases.','Run concurrent DB integration and boundary-time tests.']),
('ISS-06','Source reviewed aligned historical-map imagery','P2','Backlog','Data','FR-19, proposed FR-23',[19],[16],
 'The GIS comparison contract exists, but its snapshot manifest is empty. Arbitrary carousel photographs cannot substitute for georeferenced imagery.',
 ['Obtain at least three distinct licensed dated snapshots with source and limitations metadata.','Review alignment, identical bounds/dimensions, EPSG:4326 and approved state.','Document resolution differences and avoid unsupported quantitative change claims.'],
 ['Run historical-imagery contract tests on the proposed manifest.','Execute MAN-19 after the data prerequisite is satisfied.']),
('ISS-07','Specify and implement waste collection completion evidence','P2','Backlog','Enhancement','FR-14, proposed FR-22',[14],[13],
 'Reporting, review and assignment exist; collector completion and proof/reward processing do not. Define the intended workflow before adding public completion claims.',
 ['Agree status transitions, eligible actors, proof fields and retention.','Restrict completion to assigned eligible collectors and define owner review.','Preserve contact privacy, public consent and aggregate thresholds.'],
 ['Add wrong-collector, invalid-state and proof-validation cases.','Verify public projections never expose private contact or precise location.']),
('ISS-08','Review island geography and provider/building provenance','P2','Backlog','Data','FR-11, FR-12, FR-13; NFR-10',[11,12,13],[12,16],
 'Imported OSM points and fallback building footprints are not field verification. Optional photorealistic tiles may not cover the island.',
 ['Review relevant place sources, duplicate/claim decisions and position accuracy.','Document fallback building heights as illustrative and retain visible provenance.','Record provider coverage rather than assuming configured tiles exist.'],
 ['Run POI/building/provider contract checks.','Execute MAN-11 through MAN-13 with recorded source review.']),
('ISS-09','Define complete administrative reservation visibility','P2','Backlog','Enhancement','FR-07, FR-08, FR-09, FR-10; proposed FR-24',[7,8,9,10],[4,10,11],
 'The current admin reservations directory reads operational bookings only. Support staff can incorrectly assume it includes client requests and table reservations.',
 ['Label each reservation model distinctly and define permitted support fields.','Add scoped views or a typed aggregate without conflating status/capacity rules.','Keep guest data restricted and preserve existing vendor/customer workflows.'],
 ['Test model-specific records, permissions, pagination and status filtering.','Verify totals and pending states are not presented as confirmed inventory allocations.']),
('ISS-10','Define retention, backup and media cleanup policy','P2','Backlog','Enhancement','NFR-05, NFR-08; FR-14, FR-16, FR-18, FR-20',[14,16,18,20],[5,6,14],
 'Several private-data collections have no declared retention schedule; CDN/database writes and archival have different lifecycle guarantees.',
 ['Agree retention for contacts, scans, audit and request records.','Define backup/restore objectives and exercise an isolated restore.','Specify draft-media confidentiality and retry/orphan cleanup rules without implying archive destroys assets.'],
 ['Test selected lifecycle transitions and asset cleanup failures.','Review policy against actual source behavior and keep secrets out of evidence.']),
('ISS-11','Reconcile legacy documentation after this pack is accepted','P3','Backlog','Documentation','NFR-09; FR-07, FR-08, FR-09, FR-16',[7,8,9,16],[4,14],
 'Older documentation may describe earlier booking or history behavior. This task intentionally preserves those files under the strict folder boundary.',
 ['Obtain a separate scope to edit legacy docs.','Replace stale claims with links to the accepted current model and evidence.','Preserve coordination history and do not reinterpret old test runs.'],
 ['Check changed links and terminology against current source.','Keep new documentation changes separate from functional code edits.'])]
texts=['# Proposed GitHub issue backlog','These 11 drafts are local only. Engineering owners are **Unassigned**; Codex prepared the documentation. No issue number below is a remote GitHub issue. Priorities are recommendations, and implementation scope requires a later task.']
for iid,title,priority,status,typ,req,fs,ds,desc,accept,checks in issues:
 selected=[f for f in M['features'] if int(f['id'][2:]) in fs]
 sources=list(dict.fromkeys(s for f in selected for s in f['sources']))
 diagrams=[d for d in M['diagrams'] if int(d['slug'][1:3]) in ds]
 texts += [f'## {iid} — {title}',f'**Priority:** {priority}. **Status:** {status}. **Type:** {typ}. **Owner:** Unassigned.\n\n**Description:** {desc}\n\n**Requirements:** {req}.\n\n**Acceptance criteria:**\n\n'+'\n'.join('- [ ] '+a for a in accept)+'\n\n**Related source files:**\n\n'+'\n'.join(f'- [{s}](../../{s})' for s in sources)+'\n\n**Related diagrams:** '+', '.join(f"[{d['title']}](../05-Diagrams/{d['slug']}.md)" for d in diagrams)+'.\n\n**Testing checklist:**\n\n'+'\n'.join('- [ ] '+c for c in checks)+'\n\n**Evidence baseline:** [existing test catalog](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md) and [manual cases](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md). Acceptance checkboxes remain open until explicitly reviewed; prior unit PASS does not close this issue.']
w('90-Developer-Reference/Project-Management/proposed-issue-backlog.md','\n\n'.join(texts))
w('90-Developer-Reference/Project-Management/milestones-and-definition-of-done.md','''# Milestones and definition of done

No deadlines, assignees or remote milestones are implied by this proposal.

| Milestone | Scope | Current evidence / exit condition |
| --- | --- | --- |
| M1 — Documentation baseline | Audit, approved plan, 20 feature chapters, 17 diagrams, SRS/RTM/API/DB/testing and viva guide | Generated and mechanically checked; awaiting human acceptance/integration |
| M2 — Isolated integration | Five skipped DB tests and controlled external integrations | NOT RUN; requires disposable configured environment |
| M3 — Browser acceptance | Device/accessibility/motion/offline and agreed performance checks | NOT RUN; evidence must identify browser, device, network and source snapshot |
| M4 — Future capability | Trusted arrivals, collection completion, reviewed historical imagery, directory completeness | Planned; separate implementation tasks |

A documentation item is ready for review when source references exist, claims are scoped to evidence, diagrams parse, terminology is consistent and its affected links pass. It becomes Done after human acceptance and integration under project coordination rules. A technical item needs its own acceptance criteria, relevant tests, production build, appropriate manual evidence and updated docs; a green build alone does not establish a provider-backed workflow.

Blocked prerequisites remain visible on the current board stage. Record the reason and next action; do not close an item merely because it cannot be tested. No emergency-call trial, production data mutation or remote publication is required to accept this documentation baseline.
''')
w('90-Developer-Reference/Project-Management/documentation-work-tracker.md','''# Documentation work tracker

Date: 12 December 2026 (Asia/Dhaka). Branch: existing `dev`. Snapshot: `6fcffe6085d65be37264d572ea2608a310d0faae`. Contributor: Codex. Scope reservation: **docs of project/** only. No competing contributor edits were made by this task.

| Local item | Status | Result / remaining action |
| --- | --- | --- |
| DOC-01 Repository audit and inventory | Done for local deliverable | Source audit, 20 features and raw safe-test/build/routing evidence retained |
| DOC-02 Documentation plan and approval | Done | User replied “yes” to authorize full generation |
| DOC-03 Approved documentation generation | In Review | Chapters, feature explanations, 17 diagrams, requirements, API/DB references and issue/viva guides prepared |
| DOC-04 Documentation quality verification | In Review | Final counts/check results in the linked quality report; human visual review remains |
| DOC-05 Human acceptance and integration | To Do | User reviews, commits/pushes if desired; no automatic Git write performed |
| DOC-06 Live runtime verification | Backlog | Five DB cases, provider operations and browser cases remain NOT RUN; GIS data case BLOCKED |

[Quality report](../99-Testing-and-Evidence/QA/documentation-quality-report.md) contains the current verification summary. [Issue drafts](proposed-issue-backlog.md) separate documentation handoff from engineering proposals.

The original [work tracker](../../docs/work-tracker.md) and its coordination rules remain unchanged because this task explicitly restricts all artifacts to this folder. This local entry records date, owner, branch, changed scope, checks and handoff; it does not replace or silently update earlier implementation tasks. No remote issues, project board, PR, commit or push were created. Remote synchronization/integration belongs to the user's later workflow.
''')
w('06-Teacher-Presentation/teacher-evaluation-guide.md','''# Teacher evaluation guide

DweepOne addresses fragmented island service discovery and coordination by connecting visitors, customers, local providers and administrators. The source demonstrates public information, moderated business listings, service requests, table reservations, mapping, reporting and content publishing. It does not establish measured tourism impact or a fully automated booking/payment ecosystem.

| Evaluation question | Evidence to open | What to verify |
| --- | --- | --- |
| What problem and stakeholders? | [Purpose and scope](../01-Project-Overview/purpose-scope-and-stakeholders.md) | Distinguish demonstrated capability from motivation/inferred benefit |
| How does the whole system work? | [D01 architecture](../05-Diagrams/D01-system-architecture.md) | Three panels, shared API/DB, external media/identity/maps |
| Why these technologies? | [Stack rationale](../01-Project-Overview/technology-stack-and-rationale.md) | Observable fit and tradeoffs, not invented author intent |
| What is implemented? | [Feature inventory](../99-Testing-and-Evidence/Planning-Archive/02-Feature-Inventory.md) and [feature chapters](../03-Feature-Guides/README.md) | Status and limitations for all 20 features |
| How are accounts protected? | [D07 session sequence](../05-Diagrams/D07-password-login-and-session-sequence.md) | Opaque hashed sessions, panel scope, server role/ownership checks |
| How does moderation affect users? | [D09 state machine](../05-Diagrams/D09-business-review-state-machine.md) | Approval and resubmission guards; public projection |
| Are bookings all the same? | [D04 ERD](../05-Diagrams/D04-identity-and-commerce-erd.md), [D11 tables](../05-Diagrams/D11-table-reservation-sequence.md) | Three separate models; pending tables do not hold capacity |
| How are APIs and DB structured? | [API matrix](../02-Database-and-API/API/route-and-authorization-matrix.md), [dictionary](../02-Database-and-API/Database/collection-dictionary.md) | 19 logical routes, 22 collections, logical references rather than SQL FKs |
| What validation exists? | [Validation catalog](../04-Validation-and-Security/input-validation-catalog.md) | Actual field limits, state transitions and failure responses |
| How was it tested? | [Test evidence](../99-Testing-and-Evidence/QA/test-strategy-and-safe-environments.md) | 117 suite PASS, five NOT RUN, one routing PASS, three builds PASS |
| What remains? | [Risk register](../04-Validation-and-Security/risks-limitations-and-unverified-assumptions.md), [backlog](../90-Developer-Reference/Project-Management/proposed-issue-backlog.md) | Live/browser checks, historical GIS data and future workflows |

A useful verification exercise follows FR-09 → F-09 → table route/domain source → D11 → VR-09 → linked test case. Compare one passing overlap calculation with the skipped database integration case: they prove different things. Then follow FR-16 to show why uploading a draft photo and publishing it are separate operations.

Assess diagrams by the accompanying A–I explanations. Use-case and DFD pictures use Mermaid flowchart notation with explicit caveats; ERDs are logical MongoDB models. Parser success checks syntax, not visual layout or runtime correctness. No fabricated screen transaction or production record is needed to evaluate the architecture.
''')
w('06-Teacher-Presentation/demo-and-viva-sequence.md','''# Demo and viva sequence

Suggested duration: 15–20 minutes, adjustable to the evaluation. The walkthrough below is a plan, not an executed demonstration. Use an isolated configured environment and synthetic data if demonstrating writes. If accounts/providers are unavailable, present source, diagrams and recorded test evidence instead of inventing a successful transaction.

1. **Problem and scope (1–2 minutes).** Explain visitors, providers and governance. State that service requests are manually confirmed and payments are outside scope.
2. **System overview (2 minutes).** Open D01/D15; identify the three React panels, same-origin production paths, shared Node APIs, MongoDB and external services.
3. **Public client experience (2 minutes).** Show service navigation and anonymous notices/history if data exists. An empty state is valid evidence of no published content. Explain the generated hero motion and static/reduced-motion fallback without calling it a live camera.
4. **Account and moderation flow (2 minutes).** Explain session cookies and server permissions, then business pending → approved or returned. Use D07/D09 if isolated accounts are unavailable.
5. **Reservations (3 minutes).** Contrast vendor operational booking, generic customer request and selected-table request. Use D11 to show pending versus confirmed and transactional overlap recheck. Do not claim a click guarantees external service availability.
6. **Explorer and environment (2 minutes).** Explain reviewed versus imported places, illustrative building fallback and optional provider coverage. Show waste private intake/public aggregation and the absence of completion processing.
7. **Content workflow (2 minutes).** Trace a licensed test photo to Cloudinary bytes and MongoDB metadata, then publication to public carousel. Explain Travel Notice owner-only management and anonymous viewing. Avoid publishing to production during evaluation.
8. **Quality and limits (2 minutes).** Present raw test/build evidence and the traceability chain. State five integration tests were skipped, browser/provider checks are not executed, and historical GIS data is missing.
9. **Future priorities (1 minute).** Explain trusted arrivals, collection completion, reviewed historical data and operational verification from the issue backlog.

## Preparation checklist

- Confirm the source snapshot and distinguish this documentation baseline from later code changes.
- Open the root index, architecture, ERD, table sequence, RTM and QA report before presenting.
- Use synthetic names and contacts; hide credentials and private directories.
- Verify browser/network availability in advance; never call an emergency number for demonstration.
- Keep the source/evidence fallback ready. Clearly label any prerecorded or mock screen as such.

## Fallback when services are unavailable

Use the source-linked feature chapter and its test name to explain inputs, guards and outputs. Point to the exact NOT RUN status for live behavior. Show static data contracts and the empty historical manifest as honest limitations. A transparent explanation of unavailable dependencies is stronger evidence than a fabricated successful workflow.
''')
w('06-Teacher-Presentation/questions-evidence-and-limitations.md','''# Viva questions, evidence and limitations

| Likely question | Concise defensible answer | Evidence |
| --- | --- | --- |
| Is this one app or three? | Three browser entries share domain code, backend routes and persistence. | [D01](../05-Diagrams/D01-system-architecture.md) |
| Do you use JWT sessions? | Ordinary sessions use opaque random tokens; only hashes are stored. Google supplies an ID token for identity verification. | [F-02](../03-Feature-Guides/02-accounts-and-sessions.md), [F-03](../03-Feature-Guides/03-google-sign-in.md) |
| Why is hiding an admin menu insufficient? | The server independently checks role, access, ownership and record state. | [Security](../04-Validation-and-Security/authentication-authorization-and-data-exposure.md) |
| How do you stop double-booked tables? | Confirmed overlaps are rechecked while transactions serialize writes through an owner-level table configuration. Live concurrency integration remains unexecuted here. | [D11](../05-Diagrams/D11-table-reservation-sequence.md) |
| Does a pending request reserve inventory? | Generic requests rely on manual provider availability acknowledgement; pending table requests do not hold tables. Operational inventory bookings are separate. | [F-07](../03-Feature-Guides/07-vendor-inventory-bookings.md), [F-08](../03-Feature-Guides/08-client-service-requests.md) |
| Where do admin photos go? | Cloudinary holds bytes; plasticLoopHistory stores URL/metadata/state. Published rows feed the public homepage carousel. | [F-16](../03-Feature-Guides/16-historical-photo-carousel.md) |
| Can visitors read notices without login? | Yes. Public GET returns published notices; owner management remains protected. | [F-17](../03-Feature-Guides/17-travel-notices.md) |
| Is historical comparison complete? | The photo carousel works through its content workflow. GIS historical comparison still needs at least three reviewed aligned licensed images. | [F-19](../03-Feature-Guides/19-historical-map-comparison.md) |
| Is the map geographically authoritative? | Reviewed places carry provenance, but imported points, illustrative heights and provider configuration are not field-survey guarantees. | [F-12](../03-Feature-Guides/12-building-visualization.md), [F-13](../03-Feature-Guides/13-reviewed-places.md) |
| Are waste reporters publicly identifiable? | Public output omits contacts and coarsens/suppresses groups; precise access is restricted. Formal anonymity and retention still need review. | [D13](../05-Diagrams/D13-waste-privacy-and-assignment-flow.md) |
| Is the arrival counter trusted ticket data? | No. The endpoint lacks operator authentication and optional deduplication is not atomic with counting. | [F-18](../03-Feature-Guides/18-arrival-counter.md) |
| Does SOS dispatch help? | It displays dated contact/facility information and fallback caches; no dispatch is implemented. | [F-15](../03-Feature-Guides/15-island-sos.md) |
| Did every test pass? | 117 of 122 suite checks passed; five were skipped. A separate routing check passed. All panel builds passed. No live/browser certification is implied. | [QA strategy](../99-Testing-and-Evidence/QA/test-strategy-and-safe-environments.md) |
| What would you improve first? | Obtain isolated integration/browser evidence, then address trust/privacy and incomplete data/workflow boundaries according to agreed priorities. | [Issues](../90-Developer-Reference/Project-Management/proposed-issue-backlog.md) |

Do not claim measured speed, uptime, security certification, payment support, verified passenger counts, current emergency-contact accuracy or completed waste collection without new evidence. The strongest answer identifies the current mechanism, its test scope and the remaining operational check.
''')
print('Generated project management and academic guides')
