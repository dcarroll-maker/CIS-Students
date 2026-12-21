# V5.0.0 — consistency, fewer clicks, loading efficiency

- 27 student study and specialist pages share a scoped style for headings, filters, cards and keyboard focus; individual activities and maps retain their own styling.
- Published lessons show five primary topic-linked destinations (lessons, videos, cases, key terms, exam practice); every original supporting destination remains under More learning resources. Existing published lesson manifests are unchanged.
- Shared navigation now includes Digital textbook. Numbered syllabus point is retained between compatible textbook, video and practice pages, alongside subject, topic and level. Study selections update the shareable URL.
- Search topic pathways link directly to lesson, video, glossary and case libraries, rather than a second filter screen. Existing news, GIS, model-answer and progress pathways remain.
- Search normalizes searchable record text on demand and caches the result, calculates results once per draw, uses normal HTTP caching for static catalogues, and overlaps news and published manifest fetches with unrelated data. News freshness and approved manifest checks remain unchanged. No measured speed claim.
- Additional video thumbnails and cards are created only when the viewer expands additional viewing (or follows a direct video link). Primary pairs and all video sources remain unchanged.

## Open and deploy
Use [ESS](https://dcarroll-maker.github.io/CIS-Students/ess/) or [Geography](https://dcarroll-maker.github.io/CIS-Students/geography/). GitHub Pages serves the full main branch. If developing locally, use HTTP serving, not file://. Some external media or school links retain their original access requirements; network speed depends on the device and external publishers.

## QA
Existing browser and data regression suites retained; added checks for exact-point navigation, on-demand additional media, direct pathway routes and search cache invalidation. Verify results in GitHub Actions.
