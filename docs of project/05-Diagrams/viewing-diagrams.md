# Viewing and exporting diagrams

## In VS Code

Open a diagram chapter such as [D17](D17-arrival-reporting-state-machine.md). Use **Open Preview to the Side** from the command palette. A Mermaid-capable Markdown preview displays the fenced `mermaid` source as a visual. If your preview shows code instead, use the browser gallery; no extension installation is required for the gallery.

## In a browser

Open `docs of project/05-Diagrams/gallery.html` from your file manager in a browser. It contains all 17 diagrams, navigation links, explanations linked to the original Markdown, and **Download SVG** buttons. It loads pinned Mermaid 11.17.2 from jsDelivr, so internet access is required. The diagram text is embedded locally; no project API, database or credentials are used. A clear error appears if the renderer cannot load.

SVG downloads are created on demand, not preverified committed exports. Source Markdown remains authoritative. If a browser blocks module loading for local files, serve the docs folder with `python3 -m http.server 8000 --directory 'docs of project'` and visit `http://localhost:8000/05-Diagrams/gallery.html`.

## Maintenance

Edit the original Mermaid block, then rebuild the gallery using the command in [maintenance](../90-Developer-Reference/Onboarding/testing-and-maintenance.md). Syntax validation and visual inspection are separate checks. Tables in the feature/API chapters already render in ordinary Markdown preview.

[Diagram index](README.md) · [Feature visual map](feature-visual-map.md)
