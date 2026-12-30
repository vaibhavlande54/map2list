# Map2List release record

- **Version:** 0.3.0
- **Creator and project owner:** Vaibhav Lande
- **Implementation:** AI-assisted
- **License:** [MIT](LICENSE)
- **Provenance documentation date:** 2026-12-30 (not a new software release date)
- **Previous source commit:** [`e8b297e30fc9bad9b767636e38ec4193ecf7c4f0`](https://github.com/vaibhavlande54/map2list/commit/e8b297e30fc9bad9b767636e38ec4193ecf7c4f0)
- **Live application:** [https://vaibhavlande54.github.io/map2list/](https://vaibhavlande54.github.io/map2list/)

Find local businesses and export their details to Excel.

## Update scope

Publication of provenance records, citation metadata, integrity manifests and a release information link; no application logic, version label, license or existing downloadable artifact changed.

## Validation and limitations

- 12 automated assertions passed on Node.js 24.24.0 (npm test, 2026-12-30).
- Historical Pune healthcare pilot: 47 named listings, three with contact information.
- Historical Beed 500 m pilot: 13 listings, no available phone/email fields; the exported workbook opened successfully. A 2 km query timed out.
- Results are source-listed public business details, not independently verified or exhaustive; missing fields are left blank. No private contact or patient data is required.

## Copyright and attribution

Copyright © 2026 Vaibhav Lande for original project work; MIT permits reuse under its terms. Third-party dependencies and data retain their own rights. Implementation was AI-assisted. Integrity hashes and Git history establish file identity and change history, not legal ownership registration or proof of unaided authorship.

GeoNames and OpenStreetMap data are separately licensed (CC BY 4.0 and ODbL respectively); data attribution and terms remain in DATA-LICENSES.md.

## Verify integrity

From repository root: `sha256sum -c SOURCE-SHA256SUMS.txt`. From the docs directory: `sha256sum -c SHA256SUMS.txt`. Each manifest excludes itself. The source manifest also includes the deployment manifest and retained published artifacts, if present. These records describe this documentation snapshot. For future versions, use the relevant Git commit and regenerate the manifests. The commit linked above is the baseline before this update; Git history records the full SHA of this documentation update.

[Machine-readable metadata](RELEASE.json) · [Source checksum manifest](SOURCE-SHA256SUMS.txt) · [Live release information](https://vaibhavlande54.github.io/map2list/release.html)
