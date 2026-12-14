# Project instructions

- Work on the existing `dev` branch by default. Use the existing branch the user names when they specify one. Do not create task branches unless the user explicitly requests one. Leave committing and pushing to the user.
- After each significant development task, update [JOURNAL.md](JOURNAL.md) on the working branch with the date, branch, contributors, change and status, Git references when available, and verification results. Mark unknown or unverified details as TBD and distinguish changes that exist only on other branches.

## Island Explorer phase work

- Continue from the completed phases and implement only the phase requested in the current task.
- Read relevant files only; avoid full repository scans.
- Reuse existing architecture, components, APIs, and styling. Avoid unrelated changes, duplicate logic, and unnecessary dependencies.
- Preserve existing functionality, authentication, and data integrity.
- Use verified data and never fabricate implementation results. Label unverified source data clearly.
- Run relevant tests and the production build after changes.
- Update `docs/work-tracker.md` and relevant documentation concisely.
- Keep chat output under 200 words, covering changes, test results, blockers, and manual actions.
- Do not repeat unchanged code, provide lengthy explanations, or commit or push automatically.

Keep the existing project coordination rules in `docs/work-tracker.md`.
