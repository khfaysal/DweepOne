# Geography, environment and content API

## Reviewed places

GET `/api/places` and `/api/pois` return the public reviewed-place contract; `places?id=...` returns public detail. Publication requires eligible approved/verified geography and approved linked business where applicable. This is distinct from local static map layers. Vendor GET `/api/vendor-places` returns `{records}` for owned business links; POST `submit`/`resubmit` validates category, geometry, source and ownership and returns `{record}`. Duplicate imported records may be claimed through guarded logic.

Admin GET `/api/admin-places` returns a filtered page for owner/reviewer. POST supports `create`, `update`, `approve`, `verify`, `reactivate`, `correct`, `reject`, `suspend`, `hide`; existing-record changes require revision. Editing resets review to pending. Imported origin alone is not verification. [places.js](../../../src/server/places.js) defines bounded island coordinates, HTTPS sources, dates, duplicate rules and review evidence; [D12](../../05-Diagrams/D12-place-import-and-review-activity.md) explains the lifecycle.

## Waste reports and public map

POST `/api/waste-reports` accepts category, reporterName, reporterContact, optional email, currentLocation or supported googleMapsUrl, and publicMapConsent. It returns 201 after validated pending intake. GET `/api/waste-map` returns generalized eligible groups, never precise reporter contacts. GET `/api/admin-waste-map` provides scoped precise records; `view=collectors` lists eligible collectors for authorized use. POST `approve` and `assign` are owner operations. Assigned collectors have scoped read access; there is no implemented completion/reward endpoint. See [wasteMap.js](../../../src/server/wasteMap.js) and [F-14](../../03-Feature-Guides/14-plasticloop.md).

## Historical photo publication

GET `/api/plasticloop-history` is anonymous and returns `{entries:[...]}` for published, nondeleted records sorted by year then displayOrder, limited to 30. Despite the internal name, this powers “Saint Martin through the years” on the homepage, not GIS historical-map imagery.

Owner GET `/api/admin-plasticloop-history` lists nondeleted entries. POST `create` takes year, optional acquisitionDate, displayOrder, title, description, source and canonical base64 data; it uploads to Cloudinary and creates a draft, returning 201 `{entry}`. POST `save`, `replace`, `publish`, `unpublish`, `delete` require id/revision. Replace also uploads a new image; successful changes return `{saved:true}`. Published slot conflicts and stale revisions return 409. Replaced/deleted assets are retired with cleanup retry metadata.

**Where an uploaded photo goes:** image bytes go to Cloudinary; URL, provider ID, caption/source/year/slot and publication state go to MongoDB `plasticLoopHistory`. Creating a draft does not show it publicly. After publication, the homepage fetches its URL and displays it chronologically in the carousel, with a six-second rotation when allowed. No client sign-in is required. The GIS comparison manifest is unaffected. See [F-16](../../03-Feature-Guides/16-historical-photo-carousel.md).

## Travel notices

GET `/api/travel-notices` is anonymous and returns `{notices:[...]}`, newest updated first. Owner GET `/api/admin-travel-notices` lists nondeleted notices. POST `create` accepts title/body/source/optional sourceUrl and priority `information`, `important` or `urgent`; it returns 201 with the draft record directly. `save`, `publish`, `unpublish`, `delete` require id/revision and return `{saved:true}`. Draft creation is separate from publication. Saving an already-published notice updates public content; no expiry/scheduled-publish mechanism exists. [travel-notices.js](../../../src/server/travel-notices.js) defines exact fields.

Illustrative draft shape (not submitted):

```json
{"action":"create","title":"Example visitor update","body":"Replace with verified notice details.","source":"Verified issuing authority","sourceUrl":"","priority":"information"}
```

## Arrival reporting

GET `/api/sea-route-visitors` returns reporting date, count, acceptingScans, nextUpdateAt and updatedAt. POST accepts direction incoming/outgoing (incoming default) and optional scanId. Incoming reporting is accepted from 06:00 until 18:00 Bangladesh time; the reporting date rolls over at the next 06:00. Outgoing events do not increase the count. ID deduplication applies only when supplied. The endpoint requires no operator login and is not ticketing or verified passenger accounting. See [D17](../../05-Diagrams/D17-arrival-reporting-state-machine.md).

All live publication/upload/map/count operations above remain NOT RUN in this audit. Named mock/validation tests are linked from their feature chapters.
