# Demo and viva sequence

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
