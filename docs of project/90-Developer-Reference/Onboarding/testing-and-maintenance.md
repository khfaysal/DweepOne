# Testing and documentation maintenance

Follow the existing [shared coordination rules](../../../docs/work-tracker.md#daily-coordination): work on `dev`, record ownership and overlapping paths, and leave commits/pushes to the user. The [test strategy](../../99-Testing-and-Evidence/QA/test-strategy-and-safe-environments.md) defines safe environments. Skipped tests remain NOT RUN.

For a feature change:

1. Review source and tests; update the existing feature guide rather than creating a second description.
2. Update its diagram source when behavior changes. Use sequence for interactions, activity for decisions, state machines for lifecycle, ERD for relationships, or tables for rules.
3. Update status index links when scope changes. Partial functionality and pending verification must remain explicit.
4. Regenerate the gallery with `python3 'docs of project/99-Testing-and-Evidence/QA/tools/build-visual-gallery.py'`. Do not hand-edit generated HTML.
5. Check local Markdown links, Mermaid syntax and the relevant tests/build. Record the date and exact results; retain historical evidence as historical.
6. Review diagrams visually. Export SVG from the gallery when a standalone image is needed; regenerate exports after source edits.

The historical `build-*.py` authoring scripts are disabled, except `build-visual-gallery.py`, because their audit model predates this layout. Maintain the existing Markdown guides directly. [Decision record](../Project-Management/documentation-decisions.md) explains this structure.

[Onboarding index](README.md)
