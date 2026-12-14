# Existing test-case catalog and results

The existing suite contains 122 checks (117 PASS, five skipped/NOT RUN); the separate routing run adds one PASS. There are 123 catalog entries below. These are observed outcomes at the audited commit, not end-to-end feature certificates. Test descriptions state the expected contract in the test author's own case name; linked test bodies supply setup, inputs and assertions. No new tests were written for this documentation-only change.

Procedure for suite entries: execute the isolated-environment command in the [strategy](test-strategy-and-safe-environments.md); the runner executes the linked fixture/assertion body. Routing uses its separate command. Actual evidence is linked per case. For skipped integration entries, successful execution is expected only after an isolated transaction-capable database is supplied; no assertions ran in this audit.

## TC-001

**Case:** new passwords use inclusive role-specific length limits

**Source / procedure:** [tests/accounts.test.js](../../../tests/accounts.test.js); execute the applicable command above.

**Expected:** The contract stated by “new passwords use inclusive role-specific length limits” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-002

**Case:** guest sessions, anonymous access, account roles and request boundaries

**Source / procedure:** [tests/accounts.test.js](../../../tests/accounts.test.js); execute the applicable command above.

**Expected:** The contract stated by “guest sessions, anonymous access, account roles and request boundaries” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-003

**Case:** panel scope validation and sign-out cookies isolate each workspace

**Source / procedure:** [tests/accounts.test.js](../../../tests/accounts.test.js); execute the applicable command above.

**Expected:** The contract stated by “panel scope validation and sign-out cookies isolate each workspace” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-004

**Case:** accounts, roles, independent applications, session revocation and expiry against MongoDB

**Source / procedure:** [tests/accounts.test.js](../../../tests/accounts.test.js); execute the applicable command above.

**Expected:** The contract stated by “accounts, roles, independent applications, session revocation and expiry against MongoDB” holds for the fixtures and assertions defined in that source.

**Actual — NOT RUN:** Runner skipped this database integration case; assertions were NOT RUN.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-005

**Case:** admin profile edits allow personal details without changing access or credentials

**Source / procedure:** [tests/admin-profile.test.js](../../../tests/admin-profile.test.js); execute the applicable command above.

**Expected:** The contract stated by “admin profile edits allow personal details without changing access or credentials” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-006

**Case:** admin profile output exposes display fields only and supports older accounts

**Source / procedure:** [tests/admin-profile.test.js](../../../tests/admin-profile.test.js); execute the applicable command above.

**Expected:** The contract stated by “admin profile output exposes display fields only and supports older accounts” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-007

**Case:** arrival continuously descends from space to an island-scale view

**Source / procedure:** [tests/arrival-flight.test.js](../../../tests/arrival-flight.test.js); execute the applicable command above.

**Expected:** The contract stated by “arrival continuously descends from space to an island-scale view” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-008

**Case:** arrival completes in 3.5 seconds, skips, and disposes without leaving navigation locked

**Source / procedure:** [tests/arrival-flight.test.js](../../../tests/arrival-flight.test.js); execute the applicable command above.

**Expected:** The contract stated by “arrival completes in 3.5 seconds, skips, and disposes without leaving navigation locked” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-009

**Case:** height provenance separates surveyed, verified, OSM tagged, floor estimates, and unknowns

**Source / procedure:** [tests/buildings.test.js](../../../tests/buildings.test.js); execute the applicable command above.

**Expected:** The contract stated by “height provenance separates surveyed, verified, OSM tagged, floor estimates, and unknowns” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-010

**Case:** footprint preparation validates island coordinates, preserves holes and rejects duplicate geometry

**Source / procedure:** [tests/buildings.test.js](../../../tests/buildings.test.js); execute the applicable command above.

**Expected:** The contract stated by “footprint preparation validates island coordinates, preserves holes and rejects duplicate geometry” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-011

**Case:** replacement bounds hide overlapping footprints even when OSM IDs differ

**Source / procedure:** [tests/buildings.test.js](../../../tests/buildings.test.js); execute the applicable command above.

**Expected:** The contract stated by “replacement bounds hide overlapping footprints even when OSM IDs differ” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-012

**Case:** published snapshot has 1245 estimated buildings; production has no invented landmark models

**Source / procedure:** [tests/buildings.test.js](../../../tests/buildings.test.js); execute the applicable command above.

**Expected:** The contract stated by “published snapshot has 1245 estimated buildings; production has no invented landmark models” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-013

**Case:** landmark configuration refuses missing approval, bad placement, file traversal and overlapping models

**Source / procedure:** [tests/buildings.test.js](../../../tests/buildings.test.js); execute the applicable command above.

**Expected:** The contract stated by “landmark configuration refuses missing approval, bad placement, file traversal and overlapping models” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-014

**Case:** local buildings use terrain-relative bases and roofs, distance limits, holes and clean unload

**Source / procedure:** [tests/buildings.test.js](../../../tests/buildings.test.js); execute the applicable command above.

**Expected:** The contract stated by “local buildings use terrain-relative bases and roofs, distance limits, holes and clean unload” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-015

**Case:** unloading during a pending footprint request cannot resurrect the layer

**Source / procedure:** [tests/buildings.test.js](../../../tests/buildings.test.js); execute the applicable command above.

**Expected:** The contract stated by “unloading during a pending footprint request cannot resurrect the layer” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-016

**Case:** Cesium access failure automatically falls back; sources are never simultaneously mounted

**Source / procedure:** [tests/buildings.test.js](../../../tests/buildings.test.js); execute the applicable command above.

**Expected:** The contract stated by “Cesium access failure automatically falls back; sources are never simultaneously mounted” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-017

**Case:** successful Cesium source replaces footprints, respects distance and destroys its tileset on unload

**Source / procedure:** [tests/buildings.test.js](../../../tests/buildings.test.js); execute the applicable command above.

**Expected:** The contract stated by “successful Cesium source replaces footprints, respects distance and destroys its tileset on unload” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-018

**Case:** a late Cesium tileset is destroyed after the user unloads the pending layer

**Source / procedure:** [tests/buildings.test.js](../../../tests/buildings.test.js); execute the applicable command above.

**Expected:** The contract stated by “a late Cesium tileset is destroyed after the user unloads the pending layer” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-019

**Case:** model loader applies placement, waits for readiness and destroys cancelled or unloaded models

**Source / procedure:** [tests/buildings.test.js](../../../tests/buildings.test.js); execute the applicable command above.

**Expected:** The contract stated by “model loader applies placement, waits for readiness and destroys cancelled or unloaded models” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-020

**Case:** missing model preserves existing footprints; successful model replaces them and unload restores them

**Source / procedure:** [tests/buildings.test.js](../../../tests/buildings.test.js); execute the applicable command above.

**Expected:** The contract stated by “missing model preserves existing footprints; successful model replaces them and unload restores them” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-021

**Case:** hotel totals use the confirmed nightly rates and exclude checkout day

**Source / procedure:** [tests/dashboards.test.js](../../../tests/dashboards.test.js); execute the applicable command above.

**Expected:** The contract stated by “hotel totals use the confirmed nightly rates and exclude checkout day” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-022

**Case:** two dashboards share review, operations, permissions and reservation history

**Source / procedure:** [tests/dashboards.test.js](../../../tests/dashboards.test.js); execute the applicable command above.

**Expected:** The contract stated by “two dashboards share review, operations, permissions and reservation history” holds for the fixtures and assertions defined in that source.

**Actual — NOT RUN:** Runner skipped this database integration case; assertions were NOT RUN.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-023

**Case:** public waste areas require consent, approval and three reports per coarse cell

**Source / procedure:** [tests/environment-map.test.js](../../../tests/environment-map.test.js); execute the applicable command above.

**Expected:** The contract stated by “public waste areas require consent, approval and three reports per coarse cell” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-024

**Case:** category and status controls keep density hidden below the visible data threshold

**Source / procedure:** [tests/environment-map.test.js](../../../tests/environment-map.test.js); execute the applicable command above.

**Expected:** The contract stated by “category and status controls keep density hidden below the visible data threshold” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-025

**Case:** precise waste locations require owner access and never use the public projection

**Source / procedure:** [tests/environment-map.test.js](../../../tests/environment-map.test.js); execute the applicable command above.

**Expected:** The contract stated by “precise waste locations require owner access and never use the public projection” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-026

**Case:** Maps links are validated, parsed only when coordinates are explicit, and retained otherwise

**Source / procedure:** [tests/environment-map.test.js](../../../tests/environment-map.test.js); execute the applicable command above.

**Expected:** The contract stated by “Maps links are validated, parsed only when coordinates are explicit, and retained otherwise” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-027

**Case:** report submissions require a usable location and only coordinate reports can reach public grouping

**Source / procedure:** [tests/environment-map.test.js](../../../tests/environment-map.test.js); execute the applicable command above.

**Expected:** The contract stated by “report submissions require a usable location and only coordinate reports can reach public grouping” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-028

**Case:** collectors see only assigned exact reports

**Source / procedure:** [tests/environment-map.test.js](../../../tests/environment-map.test.js); execute the applicable command above.

**Expected:** The contract stated by “collectors see only assigned exact reports” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-029

**Case:** only owner approval can make a consented coordinate report map eligible

**Source / procedure:** [tests/environment-map.test.js](../../../tests/environment-map.test.js); execute the applicable command above.

**Expected:** The contract stated by “only owner approval can make a consented coordinate report map eligible” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-030

**Case:** historical comparison needs three reviewed aligned images and provenance

**Source / procedure:** [tests/environment-map.test.js](../../../tests/environment-map.test.js); execute the applicable command above.

**Expected:** The contract stated by “historical comparison needs three reviewed aligned images and provenance” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-031

**Case:** SOS uses dated official contacts and previously cached details while offline

**Source / procedure:** [tests/environment-map.test.js](../../../tests/environment-map.test.js); execute the applicable command above.

**Expected:** The contract stated by “SOS uses dated official contacts and previously cached details while offline” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-032

**Case:** multiple dishes keep the same restaurant identity and separate menu titles

**Source / procedure:** [tests/food-listings.test.js](../../../tests/food-listings.test.js); execute the applicable command above.

**Expected:** The contract stated by “multiple dishes keep the same restaurant identity and separate menu titles” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-033

**Case:** custom food categories validate and group consistently without overwriting standard categories

**Source / procedure:** [tests/food-listings.test.js](../../../tests/food-listings.test.js); execute the applicable command above.

**Expected:** The contract stated by “custom food categories validate and group consistently without overwriting standard categories” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-034

**Case:** published geographic layers have valid island GeoJSON and unique OSM IDs

**Source / procedure:** [tests/geography.test.js](../../../tests/geography.test.js); execute the applicable command above.

**Expected:** The contract stated by “published geographic layers have valid island GeoJSON and unique OSM IDs” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-035

**Case:** GeoJSON validation rejects swapped coordinates, malformed rings and duplicates

**Source / procedure:** [tests/geography.test.js](../../../tests/geography.test.js); execute the applicable command above.

**Expected:** The contract stated by “GeoJSON validation rejects swapped coordinates, malformed rings and duplicates” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-036

**Case:** GeoJSON loading reports HTTP and invalid JSON failures

**Source / procedure:** [tests/geography.test.js](../../../tests/geography.test.js); execute the applicable command above.

**Expected:** The contract stated by “GeoJSON loading reports HTTP and invalid JSON failures” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-037

**Case:** Google creates only clients, binds login to one browser, preserves existing accounts and requires explicit linking

**Source / procedure:** [tests/google-auth-integration.test.js](../../../tests/google-auth-integration.test.js); execute the applicable command above.

**Expected:** The contract stated by “Google creates only clients, binds login to one browser, preserves existing accounts and requires explicit linking” holds for the fixtures and assertions defined in that source.

**Actual — NOT RUN:** Runner skipped this database integration case; assertions were NOT RUN.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-038

**Case:** Google verification checks signature, audience, issuer, expiration, verified email and browser nonce

**Source / procedure:** [tests/google-auth.test.js](../../../tests/google-auth.test.js); execute the applicable command above.

**Expected:** The contract stated by “Google verification checks signature, audience, issuer, expiration, verified email and browser nonce” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-039

**Case:** Google configuration is optional and Google routes reject staff panels and cross-origin writes

**Source / procedure:** [tests/google-auth.test.js](../../../tests/google-auth.test.js); execute the applicable command above.

**Expected:** The contract stated by “Google configuration is optional and Google routes reject staff panels and cross-origin writes” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-040

**Case:** image upload errors distinguish configuration, credentials and provider failures without leaking secrets

**Source / procedure:** [tests/image-upload-errors.test.js](../../../tests/image-upload-errors.test.js); execute the applicable command above.

**Expected:** The contract stated by “image upload errors distinguish configuration, credentials and provider failures without leaking secrets” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-041

**Case:** successful uploads retain their metadata and malformed provider responses are rejected

**Source / procedure:** [tests/image-upload-errors.test.js](../../../tests/image-upload-errors.test.js); execute the applicable command above.

**Expected:** The contract stated by “successful uploads retain their metadata and malformed provider responses are rejected” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-042

**Case:** accepts decorative alt text and bounds editable metadata

**Source / procedure:** [tests/images.test.js](../../../tests/images.test.js); execute the applicable command above.

**Expected:** The contract stated by “accepts decorative alt text and bounds editable metadata” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-043

**Case:** recognizes supported headers and rejects oversized or unsupported files

**Source / procedure:** [tests/images.test.js](../../../tests/images.test.js); execute the applicable command above.

**Expected:** The contract stated by “recognizes supported headers and rejects oversized or unsupported files” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-044

**Case:** rejects malformed requests before accessing external services

**Source / procedure:** [tests/images.test.js](../../../tests/images.test.js); execute the applicable command above.

**Expected:** The contract stated by “rejects malformed requests before accessing external services” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-045

**Case:** client and staff galleries resolve Cloudinary metadata into the actual image URLs

**Source / procedure:** [tests/listing-photos.test.js](../../../tests/listing-photos.test.js); execute the applicable command above.

**Expected:** The contract stated by “client and staff galleries resolve Cloudinary metadata into the actual image URLs” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-046

**Case:** empty or malformed galleries fall back to the cover without producing broken object URLs

**Source / procedure:** [tests/listing-photos.test.js](../../../tests/listing-photos.test.js); execute the applicable command above.

**Expected:** The contract stated by “empty or malformed galleries fall back to the cover without producing broken object URLs” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-047

**Case:** island frame covers both labeled islands and cancelled geography leaves no layer

**Source / procedure:** [tests/locations.test.js](../../../tests/locations.test.js); execute the applicable command above.

**Expected:** The contract stated by “island frame covers both labeled islands and cancelled geography leaves no layer” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-048

**Case:** snapshot adapter labels all 28 actual OSM records as development data without commercial claims

**Source / procedure:** [tests/locations.test.js](../../../tests/locations.test.js); execute the applicable command above.

**Expected:** The contract stated by “snapshot adapter labels all 28 actual OSM records as development data without commercial claims” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-049

**Case:** partial repository errors preserve available categories and report failures; abort never returns stale results

**Source / procedure:** [tests/locations.test.js](../../../tests/locations.test.js); execute the applicable command above.

**Expected:** The contract stated by “partial repository errors preserve available categories and report failures; abort never returns stale results” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-050

**Case:** live adapter loads only reviewed API records and never promotes the OSM snapshot

**Source / procedure:** [tests/locations.test.js](../../../tests/locations.test.js); execute the applicable command above.

**Expected:** The contract stated by “live adapter loads only reviewed API records and never promotes the OSM snapshot” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-051

**Case:** search intersects category with case/accent-insensitive terms and honest empty categories

**Source / procedure:** [tests/locations.test.js](../../../tests/locations.test.js); execute the applicable command above.

**Expected:** The contract stated by “search intersects category with case/accent-insensitive terms and honest empty categories” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-052

**Case:** coordinates copy in latitude-longitude order and missing addresses stay hidden

**Source / procedure:** [tests/locations.test.js](../../../tests/locations.test.js); execute the applicable command above.

**Expected:** The contract stated by “coordinates copy in latitude-longitude order and missing addresses stay hidden” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-053

**Case:** detail cards expose available fields and keep unverified POIs free of booking and invented images

**Source / procedure:** [tests/locations.test.js](../../../tests/locations.test.js); execute the applicable command above.

**Expected:** The contract stated by “detail cards expose available fields and keep unverified POIs free of booking and invented images” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-054

**Case:** location contract rejects unsafe links, unverifiable verification and invalid positions

**Source / procedure:** [tests/locations.test.js](../../../tests/locations.test.js); execute the applicable command above.

**Expected:** The contract stated by “location contract rejects unsafe links, unverifiable verification and invalid positions” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-055

**Case:** reservation actions require explicit support, evidence-backed records and a safe URL

**Source / procedure:** [tests/locations.test.js](../../../tests/locations.test.js); execute the applicable command above.

**Expected:** The contract stated by “reservation actions require explicit support, evidence-backed records and a safe URL” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-056

**Case:** representative polygon anchors avoid holes and invalid geometry

**Source / procedure:** [tests/locations.test.js](../../../tests/locations.test.js); execute the applicable command above.

**Expected:** The contract stated by “representative polygon anchors avoid holes and invalid geometry” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-057

**Case:** every category has a distinct shared-brand marker and a visible selected variant

**Source / procedure:** [tests/locations.test.js](../../../tests/locations.test.js); execute the applicable command above.

**Expected:** The contract stated by “every category has a distinct shared-brand marker and a visible selected variant” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-058

**Case:** offline POIs support bilingual search, category filters, priority and approved deduplication

**Source / procedure:** [tests/locations.test.js](../../../tests/locations.test.js); execute the applicable command above.

**Expected:** The contract stated by “offline POIs support bilingual search, category filters, priority and approved deduplication” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-059

**Case:** marker filtering and selection reuse data sources; clusters, camera targeting and cleanup work

**Source / procedure:** [tests/locations.test.js](../../../tests/locations.test.js); execute the applicable command above.

**Expected:** The contract stated by “marker filtering and selection reuse data sources; clusters, camera targeting and cleanup work” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-060

**Case:** map coordinates are validated as a complete pair and can be cleared

**Source / procedure:** [tests/map-location.test.js](../../../tests/map-location.test.js); execute the applicable command above.

**Expected:** The contract stated by “map coordinates are validated as a complete pair and can be cleared” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-061

**Case:** Maps uses the saved destination and lets the visitor choose their origin

**Source / procedure:** [tests/map-location.test.js](../../../tests/map-location.test.js); execute the applicable command above.

**Expected:** The contract stated by “Maps uses the saved destination and lets the visitor choose their origin” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-062

**Case:** dry run inventories references and duplicate bytes without changing the manifest

**Source / procedure:** [tests/migration.test.js](../../../tests/migration.test.js); execute the applicable command above.

**Expected:** The contract stated by “dry run inventories references and duplicate bytes without changing the manifest” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-063

**Case:** optional tiles replace the globe only after loading, retain attribution, and restore the base map

**Source / procedure:** [tests/photorealistic-mode.test.js](../../../tests/photorealistic-mode.test.js); execute the applicable command above.

**Expected:** The contract stated by “optional tiles replace the globe only after loading, retain attribution, and restore the base map” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-064

**Case:** asset failure keeps the current map visible; tile failure restores it

**Source / procedure:** [tests/photorealistic-mode.test.js](../../../tests/photorealistic-mode.test.js); execute the applicable command above.

**Expected:** The contract stated by “asset failure keeps the current map visible; tile failure restores it” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-065

**Case:** late loading cannot activate after cancellation

**Source / procedure:** [tests/photorealistic-mode.test.js](../../../tests/photorealistic-mode.test.js); execute the applicable command above.

**Expected:** The contract stated by “late loading cannot activate after cancellation” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-066

**Case:** structured failures omit credentials and never render undefined

**Source / procedure:** [tests/photorealistic-mode.test.js](../../../tests/photorealistic-mode.test.js); execute the applicable command above.

**Expected:** The contract stated by “structured failures omit credentials and never render undefined” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-067

**Case:** portrait and landscape images crop centrally without distortion

**Source / procedure:** [tests/picture-crop.test.js](../../../tests/picture-crop.test.js); execute the applicable command above.

**Expected:** The contract stated by “portrait and landscape images crop centrally without distortion” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-068

**Case:** zoom and position remain inside source image boundaries

**Source / procedure:** [tests/picture-crop.test.js](../../../tests/picture-crop.test.js); execute the applicable command above.

**Expected:** The contract stated by “zoom and position remain inside source image boundaries” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-069

**Case:** client profile-picture endpoints require authentication

**Source / procedure:** [tests/picture-crop.test.js](../../../tests/picture-crop.test.js); execute the applicable command above.

**Expected:** The contract stated by “client profile-picture endpoints require authentication” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-070

**Case:** GeoJSON points, island bounds, provenance dates and categories are validated

**Source / procedure:** [tests/places.test.js](../../../tests/places.test.js); execute the applicable command above.

**Expected:** The contract stated by “GeoJSON points, island bounds, provenance dates and categories are validated” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-071

**Case:** source ID and bilingual nearby names identify duplicate places

**Source / procedure:** [tests/places.test.js](../../../tests/places.test.js); execute the applicable command above.

**Expected:** The contract stated by “source ID and bilingual nearby names identify duplicate places” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-072

**Case:** vendor claim reuses an imported POI and requires an unclaimed current revision

**Source / procedure:** [tests/places.test.js](../../../tests/places.test.js); execute the applicable command above.

**Expected:** The contract stated by “vendor claim reuses an imported POI and requires an unclaimed current revision” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-073

**Case:** OSM refresh inserts drafts, is repeatable, and protects verified edits

**Source / procedure:** [tests/places.test.js](../../../tests/places.test.js); execute the applicable command above.

**Expected:** The contract stated by “OSM refresh inserts drafts, is repeatable, and protects verified edits” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-074

**Case:** roles, ownership, business type and scuba review gates prevent self approval

**Source / procedure:** [tests/places.test.js](../../../tests/places.test.js); execute the applicable command above.

**Expected:** The contract stated by “roles, ownership, business type and scuba review gates prevent self approval” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-075

**Case:** public projection hides unapproved or suspended businesses and private review fields

**Source / procedure:** [tests/places.test.js](../../../tests/places.test.js); execute the applicable command above.

**Expected:** The contract stated by “public projection hides unapproved or suspended businesses and private review fields” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-076

**Case:** public POI projection merges approved business places and verified OSM records without overlaps

**Source / procedure:** [tests/places.test.js](../../../tests/places.test.js); execute the applicable command above.

**Expected:** The contract stated by “public POI projection merges approved business places and verified OSM records without overlaps” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-077

**Case:** public and protected endpoints enforce methods and authentication before database access

**Source / procedure:** [tests/places.test.js](../../../tests/places.test.js); execute the applicable command above.

**Expected:** The contract stated by “public and protected endpoints enforce methods and authentication before database access” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-078

**Case:** historical metadata and image bytes reject invalid dates, slots and formats

**Source / procedure:** [tests/plasticloop-history.test.js](../../../tests/plasticloop-history.test.js); execute the applicable command above.

**Expected:** The contract stated by “historical metadata and image bytes reject invalid dates, slots and formats” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-079

**Case:** published carousel returns up to 30 published entries in chronological order

**Source / procedure:** [tests/plasticloop-history.test.js](../../../tests/plasticloop-history.test.js); execute the applicable command above.

**Expected:** The contract stated by “published carousel returns up to 30 published entries in chronological order” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-080

**Case:** historical endpoints enforce method and super admin session before database access

**Source / procedure:** [tests/plasticloop-history.test.js](../../../tests/plasticloop-history.test.js); execute the applicable command above.

**Expected:** The contract stated by “historical endpoints enforce method and super admin session before database access” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-081

**Case:** older photos may specify only a known year without inventing an exact date

**Source / procedure:** [tests/plasticloop-history.test.js](../../../tests/plasticloop-history.test.js); execute the applicable command above.

**Expected:** The contract stated by “older photos may specify only a known year without inventing an exact date” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-082

**Case:** POI categories include named buildings and transport

**Source / procedure:** [tests/pois.test.js](../../../tests/pois.test.js); execute the applicable command above.

**Expected:** The contract stated by “POI categories include named buildings and transport” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-083

**Case:** a polygon label stays inside a concave polygon

**Source / procedure:** [tests/pois.test.js](../../../tests/pois.test.js); execute the applicable command above.

**Expected:** The contract stated by “a polygon label stays inside a concave polygon” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-084

**Case:** collection rejects mainland points and overlapping OSM objects

**Source / procedure:** [tests/pois.test.js](../../../tests/pois.test.js); execute the applicable command above.

**Expected:** The contract stated by “collection rejects mainland points and overlapping OSM objects” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-085

**Case:** bilingual island names deduplicate an island node and its coastline

**Source / procedure:** [tests/pois.test.js](../../../tests/pois.test.js); execute the applicable command above.

**Expected:** The contract stated by “bilingual island names deduplicate an island node and its coastline” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-086

**Case:** published POIs remain attributed, unique, and within the reviewed coastlines

**Source / procedure:** [tests/pois.test.js](../../../tests/pois.test.js); execute the applicable command above.

**Expected:** The contract stated by “published POIs remain attributed, unique, and within the reviewed coastlines” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-087

**Case:** QR matrix generator produces valid finder, timing and version-7+ matrices

**Source / procedure:** [tests/sea-route-visitors.test.js](../../../tests/sea-route-visitors.test.js); execute the applicable command above.

**Expected:** The contract stated by “QR matrix generator produces valid finder, timing and version-7+ matrices” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-088

**Case:** incoming ship QR scans increment today count, ignore outgoing departures and deduplicate scanId

**Source / procedure:** [tests/sea-route-visitors.test.js](../../../tests/sea-route-visitors.test.js); execute the applicable command above.

**Expected:** The contract stated by “incoming ship QR scans increment today count, ignore outgoing departures and deduplicate scanId” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-089

**Case:** scans open at 6 AM, close at 6 PM and saved totals roll over only at next 6 AM Bangladesh time

**Source / procedure:** [tests/sea-route-visitors.test.js](../../../tests/sea-route-visitors.test.js); execute the applicable command above.

**Expected:** The contract stated by “scans open at 6 AM, close at 6 PM and saved totals roll over only at next 6 AM Bangladesh time” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-090

**Case:** scanPayload and sea-route-visitors route validate inputs and methods

**Source / procedure:** [tests/sea-route-visitors.test.js](../../../tests/sea-route-visitors.test.js); execute the applicable command above.

**Expected:** The contract stated by “scanPayload and sea-route-visitors route validate inputs and methods” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-091

**Case:** service requests route to the real owner, isolate guests, replay safely and enforce owner decisions

**Source / procedure:** [tests/service-requests-integration.test.js](../../../tests/service-requests-integration.test.js); execute the applicable command above.

**Expected:** The contract stated by “service requests route to the real owner, isolate guests, replay safely and enforce owner decisions” holds for the fixtures and assertions defined in that source.

**Actual — NOT RUN:** Runner skipped this database integration case; assertions were NOT RUN.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-092

**Case:** service requests support four services and derive their type from the business

**Source / procedure:** [tests/service-requests.test.js](../../../tests/service-requests.test.js); execute the applicable command above.

**Expected:** The contract stated by “service requests support four services and derive their type from the business” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-093

**Case:** requests reject past dates, invalid ranges, missing contact and invalid quantities

**Source / procedure:** [tests/service-requests.test.js](../../../tests/service-requests.test.js); execute the applicable command above.

**Expected:** The contract stated by “requests reject past dates, invalid ranges, missing contact and invalid quantities” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-094

**Case:** only an owner can confirm or decline and terminal requests cannot be reopened

**Source / procedure:** [tests/service-requests.test.js](../../../tests/service-requests.test.js); execute the applicable command above.

**Expected:** The contract stated by “only an owner can confirm or decline and terminal requests cannot be reopened” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-095

**Case:** service requests require authentication and enforce same-origin writes on both deployments

**Source / procedure:** [tests/service-requests.test.js](../../../tests/service-requests.test.js); execute the applicable command above.

**Expected:** The contract stated by “service requests require authentication and enforce same-origin writes on both deployments” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-096

**Case:** account roles have separate collections and the shared identity index excludes credentials

**Source / procedure:** [tests/storage-layout.test.js](../../../tests/storage-layout.test.js); execute the applicable command above.

**Expected:** The contract stated by “account roles have separate collections and the shared identity index excludes credentials” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-097

**Case:** profile and service media paths isolate role, owner and business

**Source / procedure:** [tests/storage-layout.test.js](../../../tests/storage-layout.test.js); execute the applicable command above.

**Expected:** The contract stated by “profile and service media paths isolate role, owner and business” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-098

**Case:** profile themes retain existing categories and map new types to supported applications

**Source / procedure:** [tests/storage-layout.test.js](../../../tests/storage-layout.test.js); execute the applicable command above.

**Expected:** The contract stated by “profile themes retain existing categories and map new types to supported applications” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-099

**Case:** client tables are atomic, scoped, idempotent and notify the owning restaurant

**Source / procedure:** [tests/table-reservations-integration.test.js](../../../tests/table-reservations-integration.test.js); execute the applicable command above.

**Expected:** The contract stated by “client tables are atomic, scoped, idempotent and notify the owning restaurant” holds for the fixtures and assertions defined in that source.

**Actual — NOT RUN:** Runner skipped this database integration case; assertions were NOT RUN.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-100

**Case:** table reservation validation uses Dhaka time, real dates and bounded table quantities

**Source / procedure:** [tests/table-reservations.test.js](../../../tests/table-reservations.test.js); execute the applicable command above.

**Expected:** The contract stated by “table reservation validation uses Dhaka time, real dates and bounded table quantities” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-101

**Case:** overlap checks count peak concurrent tables, allow adjacent times and ignore cancellations

**Source / procedure:** [tests/table-reservations.test.js](../../../tests/table-reservations.test.js); execute the applicable command above.

**Expected:** The contract stated by “overlap checks count peak concurrent tables, allow adjacent times and ignore cancellations” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-102

**Case:** restaurant configuration rejects invalid counts and overnight hours

**Source / procedure:** [tests/table-reservations.test.js](../../../tests/table-reservations.test.js); execute the applicable command above.

**Expected:** The contract stated by “restaurant configuration rejects invalid counts and overnight hours” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-103

**Case:** private reservation and notification routes require authentication before database access

**Source / procedure:** [tests/table-reservations.test.js](../../../tests/table-reservations.test.js); execute the applicable command above.

**Expected:** The contract stated by “private reservation and notification routes require authentication before database access” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-104

**Case:** table labels are stable and selections reject duplicates or invalid labels

**Source / procedure:** [tests/table-reservations.test.js](../../../tests/table-reservations.test.js); execute the applicable command above.

**Expected:** The contract stated by “table labels are stable and selections reject duplicates or invalid labels” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-105

**Case:** specific tables are held for any overlap, released at boundaries, and legacy bookings retain capacity

**Source / procedure:** [tests/table-reservations.test.js](../../../tests/table-reservations.test.js); execute the applicable command above.

**Expected:** The contract stated by “specific tables are held for any overlap, released at boundaries, and legacy bookings retain capacity” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-106

**Case:** notice validation requires bounded text, known priorities and safe source links

**Source / procedure:** [tests/travel-notices.test.js](../../../tests/travel-notices.test.js); execute the applicable command above.

**Expected:** The contract stated by “notice validation requires bounded text, known priorities and safe source links” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-107

**Case:** public board selects only published, nondeleted notices with public fields

**Source / procedure:** [tests/travel-notices.test.js](../../../tests/travel-notices.test.js); execute the applicable command above.

**Expected:** The contract stated by “public board selects only published, nondeleted notices with public fields” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-108

**Case:** draft, publish, edit, unpublish and delete preserve revision protection

**Source / procedure:** [tests/travel-notices.test.js](../../../tests/travel-notices.test.js); execute the applicable command above.

**Expected:** The contract stated by “draft, publish, edit, unpublish and delete preserve revision protection” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-109

**Case:** public endpoint is read only; both admin entry points require authentication

**Source / procedure:** [tests/travel-notices.test.js](../../../tests/travel-notices.test.js); execute the applicable command above.

**Expected:** The contract stated by “public endpoint is read only; both admin entry points require authentication” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-110

**Case:** anonymous readers receive published notices through the deployed public route

**Source / procedure:** [tests/travel-notices.test.js](../../../tests/travel-notices.test.js); execute the applicable command above.

**Expected:** The contract stated by “anonymous readers receive published notices through the deployed public route” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-111

**Case:** applications need only category, name and bio; inventory cannot enter the application

**Source / procedure:** [tests/vendor-catalog.test.js](../../../tests/vendor-catalog.test.js); execute the applicable command above.

**Expected:** The contract stated by “applications need only category, name and bio; inventory cannot enter the application” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-112

**Case:** hotel pricing uses Thursday–Saturday weekends and date overrides take precedence

**Source / procedure:** [tests/vendor-catalog.test.js](../../../tests/vendor-catalog.test.js); execute the applicable command above.

**Expected:** The contract stated by “hotel pricing uses Thursday–Saturday weekends and date overrides take precedence” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-113

**Case:** mixed weekday and weekend stays calculate each night and preserve saved totals after edits

**Source / procedure:** [tests/vendor-catalog.test.js](../../../tests/vendor-catalog.test.js); execute the applicable command above.

**Expected:** The contract stated by “mixed weekday and weekend stays calculate each night and preserve saved totals after edits” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-114

**Case:** menu items validate meal periods, prices and category

**Source / procedure:** [tests/vendor-catalog.test.js](../../../tests/vendor-catalog.test.js); execute the applicable command above.

**Expected:** The contract stated by “menu items validate meal periods, prices and category” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-115

**Case:** stay applications require a supported category and other services do not inherit one

**Source / procedure:** [tests/vendor-catalog.test.js](../../../tests/vendor-catalog.test.js); execute the applicable command above.

**Expected:** The contract stated by “stay applications require a supported category and other services do not inherit one” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-116

**Case:** food applications require a supported category and stays discard food categories

**Source / procedure:** [tests/vendor-catalog.test.js](../../../tests/vendor-catalog.test.js); execute the applicable command above.

**Expected:** The contract stated by “food applications require a supported category and stays discard food categories” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-117

**Case:** ride applications require a supported ride type and isolate unrelated services

**Source / procedure:** [tests/vendor-catalog.test.js](../../../tests/vendor-catalog.test.js); execute the applicable command above.

**Expected:** The contract stated by “ride applications require a supported ride type and isolate unrelated services” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-118

**Case:** sea experiences require a supported category and clear unrelated service categories

**Source / procedure:** [tests/vendor-catalog.test.js](../../../tests/vendor-catalog.test.js); execute the applicable command above.

**Expected:** The contract stated by “sea experiences require a supported category and clear unrelated service categories” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-119

**Case:** SeaRoute requires a valid category and stays separate from sea experiences

**Source / procedure:** [tests/vendor-catalog.test.js](../../../tests/vendor-catalog.test.js); execute the applicable command above.

**Expected:** The contract stated by “SeaRoute requires a valid category and stays separate from sea experiences” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-120

**Case:** profiles support drafts, validate details and discard privileged fields

**Source / procedure:** [tests/vendor-profile.test.js](../../../tests/vendor-profile.test.js); execute the applicable command above.

**Expected:** The contract stated by “profiles support drafts, validate details and discard privileged fields” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-121

**Case:** applications reuse saved details, permit overrides and preserve the review snapshot

**Source / procedure:** [tests/vendor-profile.test.js](../../../tests/vendor-profile.test.js); execute the applicable command above.

**Expected:** The contract stated by “applications reuse saved details, permit overrides and preserve the review snapshot” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-122

**Case:** Hobby deployment groups PlasticLoop routes without changing their public URLs or permission boundaries

**Source / procedure:** [tests/vercel-plasticloop-routing.test.js](../../../tests/vercel-plasticloop-routing.test.js); execute the applicable command above.

**Expected:** The contract stated by “Hobby deployment groups PlasticLoop routes without changing their public URLs or permission boundaries” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [unit-tests.txt](../Planning-Archive/evidence/unit-tests.txt).

## TC-123

**Case:** built panels serve direct links, panel assets and the shared API on one origin

**Source / procedure:** [tests/panel-routing.js](../../../tests/panel-routing.js); execute the applicable command above.

**Expected:** The contract stated by “built panels serve direct links, panel assets and the shared API on one origin” holds for the fixtures and assertions defined in that source.

**Actual — PASS:** Runner recorded PASS; assertions completed without a reported failure.

**Evidence:** [panel-routing.txt](../Planning-Archive/evidence/panel-routing.txt).
