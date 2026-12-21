# V5.1.0 — simple student navigation and loading reliability

- The existing quick study links on both course homes are now available on desktop/tablet/mobile, with Find a syllabus topic as the primary route. Lessons, glossary, videos, cases, news and exams are one click away; case atlas remains in the main menu and on study pages.
- The 17 connected learning pages show subject, active topic and level in a compact selection strip wherever topic controls exist. Clear topic changes only the topic filter and preserves the subject; existing full filters and reset controls remain available. No progress or saved work is reset.
- Ten specialist pages prioritize the appropriate existing return-to-course link or add one when absent. Existing navigation links are preserved.
- Search result, curated case, and video pagination append new items rather than recreating already displayed cards/images. All photos, video thumbnails, evidence and resource data remain intact. Browser lazy loading and existing source fallbacks are retained.
- Browser tests measure homepage and resource readiness on the local test server, verify direct course routes, subject-preserving topic clearing and existing card identity after pagination. These are isolated test timings, not production network speed guarantees.

## Open and deploy
[ESS](https://dcarroll-maker.github.io/CIS-Students/ess/) · [Geography](https://dcarroll-maker.github.io/CIS-Students/geography/). The full main branch is used for GitHub Pages; local copies should be served over HTTP. External media remains subject to publisher/network access; saved study history remains device-local.

## Verification
Check GitHub Actions for automated data, navigation, desktop/mobile and existing learning-centre regression results. No teacher content or private features introduced.
