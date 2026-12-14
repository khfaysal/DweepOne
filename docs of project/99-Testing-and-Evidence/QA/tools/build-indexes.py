raise SystemExit("Historical authoring script: do not regenerate the simplified handbook from the old audit model.")
from pathlib import Path
import json
R=Path(__file__).resolve().parents[3]
sections=[('99-Testing-and-Evidence/Planning-Archive','Audit and approved plan'),('01-Project-Overview','Project overview'),('90-Developer-Reference/Requirements','Requirements and traceability'),('02-Database-and-API/Architecture','Architecture'),('02-Database-and-API/Database','Database model'),('02-Database-and-API/API','API reference'),('03-Feature-Guides','Feature documentation'),('04-Validation-and-Security','Validation and security'),('99-Testing-and-Evidence/QA','Testing and quality assurance'),('90-Developer-Reference/Project-Management','Project management'),('06-Teacher-Presentation','Academic presentation'),('05-Diagrams','Explained diagrams')]
for directory,title in sections:
 folder=R/directory
 links=[]
 for p in sorted(folder.glob('*.md')):
  if p.name=='README.md': continue
  heading=next((l[2:] for l in p.read_text().splitlines() if l.startswith('# ')),p.stem)
  links.append(f'- [{heading}]({p.name})')
 extra=''
 if directory=='99-Testing-and-Evidence/QA': extra='\n\nSupporting material: [audit logs](../99-Testing-and-Evidence/Planning-Archive/evidence/), [documentation evidence](evidence/) and [documentation-only generators/checkers](tools/). The generator scripts do not introspect future source revisions; review their source-derived model before regenerating. Run the link validator after all files are present. Mermaid parsing requires temporary mermaid/jsdom dependencies outside the app; see check-mermaid.mjs usage.'
 (folder/'README.md').write_text(f'# {title}\n\n[Return to documentation home](../README.md).\n\n'+'\n'.join(links)+extra+'\n')
(R/'README.md').write_text('''# DweepOne — project documentation

Source-based documentation for the existing Saint Martin application, prepared for university evaluation and developer review. **Approved generation is complete; human acceptance and integration remain.** No application functionality was changed.

Snapshot: `6fcffe6085d65be37264d572ea2608a310d0faae`, existing `dev` branch; reviewed 12 December 2026 (Asia/Dhaka). The pack documents **20 features, 17 explained Mermaid diagrams, 22 MongoDB collections, 19 logical API handlers, 24 functional requirements (20 current and four proposed), ten quality requirements and 11 local issue drafts**.

## Read the report

'''+ '\n'.join(f'{i+1}. [{title}]({directory}/README.md)' for i,(directory,title) in enumerate(sections))+'''

## Verification and remaining work

The existing suite recorded **117 PASS, zero FAIL and five skipped/NOT RUN** out of 122 cases. The separate panel-routing test passed; all three production panel builds passed. Source stayed unchanged during full documentation generation, so those audit logs were reused. The [quality report](99-Testing-and-Evidence/QA/documentation-quality-report.md) records final link/traceability and Mermaid syntax checks.

Live database integration, Google sign-in, Cloudinary publishing, provider coverage and browser/accessibility/offline checks remain unverified. The GIS historical comparison lacks its reviewed aligned imagery dataset; this is separate from the admin-managed homepage photo carousel. No measured performance, uptime or security certification is claimed.

For evaluation, start with the [teacher guide](06-Teacher-Presentation/teacher-evaluation-guide.md), then follow one [requirement-to-test chain](90-Developer-Reference/Requirements/requirements-traceability-matrix.md). For uploading photos, see [where the image and metadata go](02-Database-and-API/API/geography-environment-and-content-api.md#historical-photo-publication).

All task artifacts are inside this exact folder. Existing source/legacy documentation, database records and remote GitHub Issues/Projects were preserved. No commit or push was made. [Coordination and handoff](90-Developer-Reference/Project-Management/documentation-work-tracker.md) records what is ready for review.
''')
p=R/'99-Testing-and-Evidence/Planning-Archive/03-Documentation-Plan.md';s=p.read_text();s=s.replace('# Documentation plan — approval requested','# Documentation plan — approved')
s=s.replace('## Decision requested\n\nApprove the scope below, or identify changes before full generation. The request\'s Stage 3 approval gate remains in effect. “Continue” during the audit was treated as permission to continue the audit/plan, not advance approval of an unseen plan.','## Approval record\n\nThe user approved this plan with “yes” on 12 December 2026. Full generation is authorized and the chapters are now available from the [documentation home](../README.md). The proposal below is retained as the agreed baseline; future-tense statements describe the plan at approval, not outstanding permission requests.')
s=s.replace('Only `99-Testing-and-Evidence/Planning-Archive/` and this pack\'s root README currently exist as task outputs. Everything else below is **proposed**, not an already-generated artifact.','At the proposal stage only `99-Testing-and-Evidence/Planning-Archive/` and the root README existed. The approved structure below has now been generated.')
s=s.replace('Diagrams are intentionally not generated before approval. The following descriptions are design specifications, not assertions that diagram syntax has been validated.','The following descriptions were approved before diagram generation. Final syntax verification is recorded in the [quality report](../99-Testing-and-Evidence/QA/documentation-quality-report.md).')
s=s.replace('**Approval gate:** full documentation generation is paused here. Approve this plan or request revisions to its scope, structure or diagram selection.','**Approval gate resolved:** the user approved generation. See the [quality report](../99-Testing-and-Evidence/QA/documentation-quality-report.md) for final results and remaining runtime verification.')
p.write_text(s)
p=R/'99-Testing-and-Evidence/Planning-Archive/01-Repository-Audit.md';s=p.read_text();s=s.replace('| Mermaid rendering | **NOT RUN** | Diagrams are awaiting approval; no installed Mermaid parser/CLI was found. |','| Mermaid rendering | **NOT RUN** | Initial audit had no parser installed. Approved generation later passed syntax parsing for all 17 diagrams; see the [final QA report](../99-Testing-and-Evidence/QA/documentation-quality-report.md). Visual rendering remains unverified. |');p.write_text(s)
print('Updated indexes and approval record')
