# Test strategy and safe environments

Evidence was collected at source commit `6fcffe6085d65be37264d572ea2608a310d0faae`. This documentation-only stage reuses the unchanged-source results rather than rerunning identical application checks. Node v24.21.0 and npm 11.19.0 were recorded. Local command completion is evidence for that run only.

| Check | Safe execution / scope | Actual result |
| --- | --- | --- |
| Unit/fixture/mock and opt-in suite | `env -u TEST_MONGO_URI -u TEST_ALLOW_REMOTE -u MONGODB_URI -u MONGODB_DATABASE npm test` | 122 tests: 117 PASS, 0 FAIL, 5 skipped → NOT RUN |
| Production build | `npm run build` | Client, vendor and admin builds PASS |
| Panel routing | `npm run test:routing` | 1 PASS; local server binding required sandbox permission |
| Documentation checks | Relative links, anchors, IDs and Mermaid parser | See final [quality report](documentation-quality-report.md) |

Raw logs: [suite](../Planning-Archive/evidence/unit-tests.txt), [build](../Planning-Archive/evidence/production-build.txt), [routing](../Planning-Archive/evidence/panel-routing.txt). Together the two test commands contain 123 named checks: 118 passed and five did not run. A build is a separate check, not another test case.

The suite mixes pure validation, mocked routes and data-contract fixtures. Some assertions inspect source/static assets rather than executing a browser. Test names and linked test bodies define their actual coverage. Database integration cases require an explicitly isolated test MongoDB target and remain skipped in this run. No production records, uploaded media, notices, external messages or emergency calls were created.

## Coverage approach

Functional and edge checks cover domain fields, approval states, date/capacity calculations, projections and component/data contracts. Authentication/authorization checks cover supported panel and ownership behaviors where fixtures exist. Route tests exercise selected method/error/role responses. Integration requires MongoDB transactions and cannot be replaced with a green validation test. Browser responsiveness, keyboard accessibility, visual motion, external sign-in, upload delivery and offline SOS require the separate manual plan.

## Safe future integration

Use a disposable local replica set, a uniquely named test database and non-production accounts/assets. Review each test's setup/teardown before enabling `TEST_MONGO_URI`; do not point cleanup code at an existing database. Keep `TEST_ALLOW_REMOTE` unset unless a separately approved isolated target is necessary. Record server topology, test command, commit, seed fixtures, results and cleanup confirmation. Do not store secrets in logs. This pack supplies the plan, not execution authorization for a remote target.

After source changes, rerun the relevant tests and the three-panel build. Broaden tests only for new failures or changed boundaries. Every future result must preserve its execution environment and timestamp; do not overwrite historical audit logs to imply a later run.
