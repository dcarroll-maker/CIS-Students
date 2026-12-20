# CIS student learning sites v3.1.1 — 20 December 2026

## Patch v3.1.1
- Following live checks, replaced or refined 89 explainer mappings via focused title and subject relevance checks, including ecological succession, species identification, water management, and Geography hazard and extreme-environment topics. The complete coverage remains unchanged. The updated catalogue has 599 distinct videos (494 short and 105 longer), with running time retrieved for 32.
- Added a one-time automatic retry for transient data-load failures observed at deployment.
- The initial v3.1.0 coverage, navigation, and responsive-layout tests passed on GitHub Actions. Two broader repository checks (legacy notes/navigation and platform usability) were already failing before this update; their unrelated issues remain.

## Original release v3.1.0

## Added
- A fourth prominent **Video Library** within the consistent lesson, case-study and key-term navigation on both subject homepages and learning-section pages.
- 655 individually indexed syllabus points: all 174 CIS Geography syllabus-map statements and all 481 numbered ESS understandings (281 shared, 200 HL-only), including all three HL lenses in the first-assessment-2026 IB ESS guide. Geography uses existing school reference identifiers, not official statement numbering.
- Each point has a short-explainer link and a different longer documentary, documentary-style report, or in-depth teaching video: 1,310 linked slots, 581 distinct indexed YouTube videos (476 short and 105 longer).
- Search by syllabus code, concept, title or publisher; subject, topic, subtopic and SL/HL filters; shareable exact-point links; topic-specific syllabus, lesson, case-study, key-term and exam-practice links.
- Consistent typography and responsive layout, using the existing student design system.
- Automated data and browser regression coverage, including complete statement coverage, valid point pairing, preserved topic context, and mobile widths.

## Research and limitations
- All watch URLs were found in video-search or web-index results; direct external links are used rather than search-results pages. Related syllabus points may share the same in-depth documentary; specialist topics may use lectures or detailed case reports. The longer videos are intended to provide relevant context, not necessarily cover every part of a statement.
- Only 37 running times were available in retrieved video metadata. Other short/long classifications reflect the published format and titles, not an independently measured runtime. Playback, regional access, advertisements, transcripts and suitability of every video have not been independently checked end-to-end. Teacher preview is recommended.
- ESS labels are original short learning cues; the complete official guide is linked instead of reproducing its text. Geography retains its existing CIS map.
- This is a static student-site upgrade. No teacher credentials, private records, or answer keys were added. Existing resources and routes have been preserved.

## Open or deploy
Open the existing [Geography Video Library](https://dcarroll-maker.github.io/CIS-Students/tools/lessons/videos.html?subject=geography) or [ESS Video Library](https://dcarroll-maker.github.io/CIS-Students/tools/lessons/videos.html?subject=ess). The entire source is retained in the CIS-Students repository on the main branch; GitHub Pages publishes the update from that branch. To run locally, serve the repository root with a static HTTP server (e.g. `python3 -m http.server 8000`) and open the two course homepages. Do not open the HTML directly using file:// (JSON fetches require a server).
