# CIS student sites v3.2.1 — Global News Explorer
20 December 2026

## Added
- Dedicated **Global News** in the core learning-section navigation for both Geography and ESS, plus the existing course NEWS navigation and hub card.
- News landing page is now map-first. Compact expandable filters retain the complete news search, collections, date, place, source and access controls.
- Locally hosted Leaflet 1.9.4 and generalised Natural Earth/QGIS country polygons support a world basemap without external tile requests. Pan, zoom, reset and hover countries for their names. Optional detailed OpenStreetMap layer; if unavailable the built-in map remains.
- Colour-coded and clustered markers, location counts, source-linked story detail, subject/topic-aware inquiry, reading list, case study, exam practice and lesson links. Accessible article and location lists remain available, including a separate section for genuinely global or unresolved locations.
- Uses the actual selected archive and feed, with existing subject and topic filters applied to both map and article list. Checked location references take priority; new country/city/region points are explicitly approximate. Future feed headlines can be tagged for a named geographical reference, explicitly marked as automatically inferred and requiring checking against the source.
- Map data, licensing and attribution are documented in tools/news/MAP_DATA_CREDITS.md.

## Preserved
No lessons, videos, case studies, article records, existing reading lists, GIS tools, or teacher-side source files were removed. All navigation endpoints remain; the existing news URL is enhanced in place. The archive, syllabus-linked collections, classroom studio, case-study workflow, daily feed and wider research remain available. No private teacher data is copied into the public repo.

## Patch v3.2.1
- Updated the existing news and unified student-section browser tests for five sections, the deliberately collapsed filter panel, map pin links, zoom/reset, zero-result counts, both subjects and mobile overflow. The existing news workflow runs the new map unit tests automatically.

## QA before update
- Node syntax checks on modified scripts.
- Node tests in tools/news/global-news.test.cjs check mapped/unmapped conservation, checked-location precedence, multiple points per story, invalid/unknown location rejection, clustering, theme selection and automatic headline tagging.
- Local HTML parser confirms unique IDs, all local news scripts/styles available, and required map elements present.
- Bundled snapshot: 95 distinct validated articles, 72 mapped to 82 location references, 23 global or not safely located. Counts vary with reading filters and feed refresh.
- Full browser QA could not run in the local executor because the browser executable was missing and browser-download access was denied. Browser rendering and optional live tiles require a live environment.
- Existing broad repo checks reported unrelated failures in the prior release (legacy notes/navigation and platform usability); this release does not claim to resolve those.

## Limitations
Approximate or headline-mentioned markers are not verified event coordinates, and a multi-location story may contribute several map references. Global and unresolved stories are never assigned arbitrary pins. The map shows the editorial archive, not the global incidence of issues. Publisher links are inherited from the existing repository; no blanket claim that all external articles are free to read or accessible. Live automatic news still depends on the existing feed workflow. Optional detailed tiles need internet; no SLA for that external service. No new student accounts or server-side personal data collection are added.

## Open/deploy
The full student site remains in the same CIS-Students repository. Use GitHub Pages with main / (root) as before. On the local copy, use an HTTP server rather than file://, for example `python3 -m http.server 8000`, then open `/tools/news/?subject=ess` or `/tools/news/?subject=geography`. The built-in basemap works without external tile requests after local assets load. 
