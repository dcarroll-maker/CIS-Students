# Global News Atlas v3.7.0 — 20 December 2026

Built on CIS Students v3.6.0; preserves all existing learning materials, prior news collection, teacher/student boundaries, original links, reading lists, case-study actions and classroom studio.

## Features
- Shared dedicated Geography and ESS map routes; course selector, date window, regional map window, colour-coded theme filters with counts and selected marker highlight.
- 26 additional syllabus-linked stories; 75 curated stories, 121 unique stories in the combined snapshot, 99 mapped stories, 114 geographic references and 22 intentionally unlocated. Includes sources from NASA, Reuters, AP, WHO, FAO, UNDP, Hong Kong Government, Brazilian public news and specialist reporting. All added stories have original source URLs and approximate map references. Local cases include food waste, demographic change and a weather record.
- Side-by-side comparison from the story panel, numbered comparison pins, approximate straight-line separation, shared syllabus topics and subject-specific inquiry prompts.
- Browser-local field notes and plain-text export; direct links to lessons, case studies and exam practice retained.
- Clear visual distinction between verified coordinates, approximate location references and automatic headline-derived locations.

## Verification
- Node test suite: 9 passed, including validation of all 26 additions (approved HTTPS publisher and recognised syllabus IDs), location coverage, deduplication, geographic windows and antimeridian distance.
- JavaScript syntax checked. Browser test script included for both subjects, controls, exports and mobile; local Chromium executable unavailable in this environment. See live check in delivery.
- Sources reviewed against publisher search results. Availability and paywalls can change; not a guarantee of continued access. Rolling institutional reports can update independently. Automatic feed cannot be treated as teacher-approved or fully checked.
- Regional boxes overlap and are not national borders. Markers are reference points; distance measures reference separation only. Optional detailed tiles require external internet; self-hosted world basemap and fallback coordinate grid remain available.
- Notes are local to the student's browser; there is no server sync. No teacher answer keys added.

## Deploy
Complete student website is in the existing repository. Deploy GitHub Pages from main / root, or serve the root of a full checkout using a static web server. Open tools/news/?subject=geography or tools/news/?subject=ess. The complete teacher workspace remains separate.
