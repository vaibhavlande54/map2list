# Map2List (public beta)

[Release information, citation and integrity records](RELEASE.md).

**Created by [Vaibhav Lande](https://github.com/vaibhavlande54)** · Copyright © 2026 · MIT license.

**[Live demo](https://vaibhavlande54.github.io/map2list/)** · Free, no API key.

Find local businesses and export their details to Excel. Copyright (c) 2026 Vaibhav Lande. Original code is MIT licensed; third-party data remains subject to its own licenses. See DATA-LICENSES.md.

## Example

1. Enter **Pune** and choose **Hospitals**.
2. Select a search radius and click **Find businesses**.
3. Review the results, then click **Download Excel** to save business names, addresses, available public phone numbers, emails, websites and source links. Missing contact details stay blank.

## GitHub Pages

To deploy the static demo for free: Settings → Pages → Deploy from a branch → main → /docs → Save. The same web app is in dist for local development.

## Run
Install Node.js 22 or newer, extract or clone the project, then run `npm test` and `npm start`. Open http://127.0.0.1:4173. No npm install or API key is required. Select a place from the filtered Indian GeoNames index (7,332 populated places), or set coordinates, choose categories and a 0.5–5 km radius, then Find businesses. Filter the results and download Excel or CSV. The bundled Pune snapshot was captured from the provider on 29 December 2026 at 11:55:08 UTC, a 1.2 km sample of hospitals and clinic tags. It contains 47 named deduplicated rows; unconfirmed contact fields are withheld in this public snapshot. No contacts are invented.

## User guide

Open **User guide** in the application for the built-in instructions, or see [USER-GUIDE.md](USER-GUIDE.md).

## Data sources, constraints
- Local GeoNames cities500 index filtered to India, admin1 names, rounded coordinates: https://www.geonames.org/export/ — CC BY 4.0. No public Nominatim usage or API account.
- OpenStreetMap via Private.coffee Overpass: https://overpass.private.coffee/ — explicit commercial use allowed, shared resource; low-volume pilot only (one request at a time, 10 seconds between requests, in-memory 15-minute cache, up to 200 results per bounded query). Source attribution © OpenStreetMap contributors; ODbL 1.0: https://www.openstreetmap.org/copyright and https://opendatacommons.org/licenses/odbl/1-0/. Exports preserve attribution, source link and timestamp; comply with ODbL when sharing extracted databases. For public production, use regional extracts or dedicated infrastructure and permission for scale.
- Do not use Google Maps as an export data source without appropriate license; Google Places restrictions: https://developers.google.com/maps/documentation/places/web-service/policies.
- Provider results are source-listed, not independently verified, not comprehensive or guaranteed current. Public business contact tags only; no patient data, enrichment from private individuals, or automated outreach. Verify details and comply with applicable consent and contact regulations.
- XLSX uses inline strings, two sheets, filters and data attribution. CSV prefixes potentially unsafe formulas.

## Test
`node tests/core.test.mjs` writes two local workbook checks; optionally validate with openpyxl. No key, account or paid API required for the snapshot.

## Roadmap
1. Validate with the user's friend: compare time, correct rows, contact completeness against a manual workflow for a small area; no mass outreach.
2. Add separately licensed public registries and explicit permission-based official business websites, review and track provenance. Missing contact fields remain blank.
3. Add saved lists, dedup rules and permitted follow-up workflow. Scale with licensed data extracts and a private database, not unbounded scraping of public APIs.
