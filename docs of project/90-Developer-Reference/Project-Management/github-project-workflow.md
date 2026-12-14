# Proposed GitHub Project workflow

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

The existing [coordination rules](../../../docs/work-tracker.md) remain authoritative: use existing `dev`, coordinate overlapping paths, use separate workspaces for separate people, and leave committing/pushing/PR actions to the user. Its legacy status labels map as follows: Planned → Backlog or To Do; In progress → In Progress; Review → In Review; Done → Done. Blocked is tracked as an impediment field on the current stage, not an extra board column. Do not rewrite earlier task rows to change their meaning.

This task records coordination inside the exact requested documentation folder because the master request forbids artifacts elsewhere. The old work tracker is unchanged. No automatic pull, reset, branch creation or merge accompanies a documentation handoff. Before later implementation, inspect current remote state and shared-file ownership; do not send messages to collaborators without authorization.

Use the [issue drafts](proposed-issue-backlog.md) as reviewable descriptions. If remote publication is later requested, preserve their acceptance criteria, attach source/evidence links, and use repository-relative or commit-pinned links as appropriate. Do not mark unexecuted integration or browser checks Done.
