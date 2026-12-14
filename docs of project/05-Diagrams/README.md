# Diagrams — pictures explaining how the project works

[Home](../README.md)

A diagram uses shapes and arrows to explain a system. The `.md` files below contain **Mermaid source**, which describes those shapes in text. Seeing source in the editor is normal; it needs a renderer to become a picture.

## Open the pictures

1. Find `gallery.html` in this folder in VS Code.
2. Reveal it in Finder / File Explorer, then open it in your web browser.
3. Wait for the renderer to load over the internet. Choose a diagram from the index.
4. Use **Download SVG** to save a picture for slides or zooming.

[Viewing help and local-server fallback](viewing-diagrams.md). In VS Code, **Open Preview to the Side** works when your Markdown preview supports Mermaid; otherwise use the gallery. Opening an HTML file in the editor shows code, so open it in a browser.

## Which diagram should I explain?

| Diagram type | What it answers | Start with |
| --- | --- | --- |
| Architecture | What are the main parts and connections? | D01 |
| Entity relationship (ERD) | How are stored records related? | D04 or D05 |
| Sequence | Who sends a request to whom, and in what order? | D07 login or D11 table requests |
| Activity / flow | What steps and decisions happen? | D10 service requests or D13 waste reporting |
| State machine | How does status change after an event? | D09 business approval or D17 arrival reporting |

For your first presentation, use **D01**, then one diagram for the feature you demonstrate. You do not need to explain all 17. Each source chapter contains a plain-language walkthrough and implementation limits. [Map every feature to its diagrams](feature-visual-map.md).

## Full diagram index

- [D01 — System architecture](D01-system-architecture.md)
- [D02 — Frontend component architecture](D02-frontend-components.md)
- [D03 — Actors and authorized use cases](D03-actors-and-use-cases.md)
- [D04 — Identity and commerce logical ERD](D04-identity-and-commerce-erd.md)
- [D05 — Geography, content and media logical ERD](D05-geography-content-and-media-erd.md)
- [D06 — Logical data flow and trust boundaries](D06-data-flow-and-trust-boundaries.md)
- [D07 — Password login and session validation](D07-password-login-and-session-sequence.md)
- [D08 — Google client sign-in and explicit linking](D08-google-login-and-linking-sequence.md)
- [D09 — Business review lifecycle](D09-business-review-state-machine.md)
- [D10 — Client service request activity](D10-service-request-activity.md)
- [D11 — Restaurant table request and confirmation](D11-table-reservation-sequence.md)
- [D12 — Place import, ownership and review](D12-place-import-and-review-activity.md)
- [D13 — Waste reporting, assignment and public privacy](D13-waste-privacy-and-assignment-flow.md)
- [D14 — Photo and travel-notice publication](D14-content-publication-sequence.md)
- [D15 — Local development and built deployment](D15-build-and-deployment-architecture.md)
- [D16 — Explorer providers, data and fallback](D16-map-provider-and-data-fallback-flow.md)
- [D17 — Daily arrival reporting window](D17-arrival-reporting-state-machine.md)
