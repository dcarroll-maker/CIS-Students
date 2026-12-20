# Student learning v4.0.0 — 21 December 2026
Incremental update from v3.9.2; original course pages, lessons, video selections and resources retained.

- Search: video titles/publishers, glossary, curated case supplements, syllabus-point practice and source-linked data investigations; new destinations compatible with saved resources.
- Syllabus studio: all 655 points from the existing syllabus-linked catalogue, existing Geography explanations, ESS subtopic context distinguished from point-specific lessons; confidence and attempted-practice filters/CSV; links to full lessons, case studies, glossary and exams.
- 24 original four-mark practice questions across the 24 topic groups, including HL lenses.
- Two new dated datasets from UN World Population Prospects 2024 and IRENA 2025 capacity highlights, with source, tasks and caveats; existing multi-value datasets available for investigation.
- Case evidence evaluation checklist; local data analysis downloads; responsive study UI.
- Test updates for stale schematic count and map filter selector; new coverage, safe links, export and data checks; CI enabled. Nine local unit tests passed (syllabus studio and saved-resource library).

Deploy: GitHub Pages from main / root, or serve the complete repository with a static HTTP server. Open geography/ or ess/, or tools/lessons/syllabus-studio.html. No build step or external authentication is needed for the new tools.

Limitations: Existing ESS subtopic notes are not a full point-by-point textbook. Video metadata screening is not a full playback or transcript audit; no video selections were removed in this release. Student records are browser-local, self-reported, not synchronised or grades. Projections are not observations; installed capacity is not generation. New practice is original IB-style, not official IB questions. External resources depend on source availability. CI/browser verification status should be checked on the release commit.
