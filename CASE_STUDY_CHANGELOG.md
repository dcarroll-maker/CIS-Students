# CIS-Students case-study release v2.0.0 · 20 December 2026

**Base:** 1171f1caa1c9297839bc06eccd5c1d14a32eddea (15 December 2026).

## Changes
- Expanded the existing shared Case Study and News Lab used by the Geography and ESS sites. 126 indexed cases: 105 pre-existing research-evidence records, 12 original evidence articles and 9 new publisher-checked case profiles (Minamata; Everglades pythons; IPBES invasive species; GBR coral cover; Mount St Helens succession; Antarctic ozone; biodiversity Target 3; Ireland migration; Panama Canal drought).
- Coverage across 13 Geography topic/option/HL groups and eight ESS topics plus three HL lenses. Retained existing Geography syllabus statement mappings. Supplementary ESS mapping covers all 27 site subtopics and the three HL lenses.
- Each case provides dated evidence, process, stakeholder/management discussion, limitations, concept routes, syllabus links, comparison and original unmarked case-linked exam practice. Exam links open the exact selected case in the existing exam workspace; ordinary bank behaviour and marked practice remain intact. ESS links offer Paper 1 and Paper 2; Geography routes to Paper 1, 2 or 3 HL based on topic.
- Subject, level, topic and multiword search filters; topic coverage counts, responsive profile/compare views, case-specific print support, original publisher links, representative map links when available, and links to the original evidence/knowledge tools and personal research records. Existing personal records, map, backup and editing remain in place.
- Added contextual navigation from existing course resource menus, curriculum centre, evidence library, knowledge library and exam centre. Existing lessons and original data files are not changed.

## Opening and deployment
Use the existing public student-only GitHub Pages deployment from main/root:
- Geography: https://dcarroll-maker.github.io/CIS-Students/geography/
- ESS: https://dcarroll-maker.github.io/CIS-Students/ess/
- Geography case library: https://dcarroll-maker.github.io/CIS-Students/tools/news/case-studies.html?subject=geography
- ESS case library: https://dcarroll-maker.github.io/CIS-Students/tools/news/case-studies.html?subject=ess
No new authentication/backend required; the private teacher repository is unaffected. Personal research and exam attempts stay browser-local and should be backed up using the existing export controls.

## QA
Run `node --test tools/news/case-core.test.cjs tools/news/case-library.test.cjs tools/news/case-library.ui.test.cjs`. Tests validate retention, filters, all 24 topic groups and 30 ESS strand/lens IDs, mapped Geography statements, exact case-specific exam routing and safe publisher URLs. All 13 tests passed, including execution of the actual catalogue UI with a simulated DOM and the two subjects’ exact exam deep links. JS syntax checks passed for modified scripts. A Playwright test is included in the repository's existing news browser suite (requires installed Chromium); the local execution environment lacks its actual Chromium binary, so full browser test execution should be verified in CI / live deployment. No student or teacher records included.

## Limitations
Mapping is pedagogical, based on the existing site curriculum and Geography statement map; ESS labels are subtopic/lens numbers, not a fully audited individual-understanding crosswalk. School-selected Geography options still govern course coverage. New cases point to located original publishers; archived evidence is retained with dates and should be rechecked before formal citation. The practice prompts are original unmarked exercises, not IB questions or official markschemes. External sources and maps require internet and may change; nominal case group coverage does not guarantee every possible prescribed example or all SL/HL extensions. 
