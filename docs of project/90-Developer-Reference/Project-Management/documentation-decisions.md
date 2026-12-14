# Documentation decisions

## 13 December 2026 — Preserve chapters and add onboarding navigation

The agreed overview / feature guides / diagrams structure already has counterparts in chapters 01, 06 and 11. Preserve their paths and IDs rather than renumbering API, database, QA and evaluation chapters or duplicating their content.

Add Implemented, In-Progress and Planned indexes under the overview. A partial feature belongs in In-Progress even when no implementation task is active; ownership must be checked separately. Feature guides remain authoritative for behavior and the shared work tracker remains authoritative for coordination.

Retain original diagram Markdown as editable source. Generate a browser gallery with pinned Mermaid 11.17.2, a table of contents and per-diagram SVG download. It requires CDN access and must show an explicit error when rendering cannot load. A Mermaid-capable local Markdown preview remains an alternative. No application dependency or VS Code extension is installed.

Retain historical proposals and audit evidence in their existing planning/QA locations. Dated notes distinguish subsequent changes instead of silently rewriting old test results.

[Project management](README.md) · [Maintenance workflow](../Onboarding/testing-and-maintenance.md)

## 13 December 2026 — Presentation-first simplification (supersedes path preservation)

The user requested a simpler teacher-facing order. Overview remains first; architecture, database and APIs are grouped under connections. Feature guides, security, diagrams and presentation follow. Requirements and developer coordination are optional references. The former top-level planning folder is archived under the final testing/evidence folder. Relative Markdown links were rewritten for the moves.

The original Mermaid sources and audits are preserved. Historical generators are disabled because their embedded model and relative paths describe the old layout. Gallery generation, navigation checking and Mermaid syntax checking remain supported. No credentials or application source were changed.
