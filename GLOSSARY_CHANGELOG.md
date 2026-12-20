# Key Terms & Definitions v1.0.1 — 20 December 2026

Additive student-site feature, built on the case-study library v2.0.0 release (3c84b211). No existing lesson, evidence, assessment, resource or student record is replaced or deleted.

## Release
- Patch 1.0.1 clarifies the two syllabus contexts of assimilation and adds shared-core development indicators and demographic vocabulary.
- 735 subject/topic entries: 339 Geography and 396 ESS. Counts include terms applicable in more than one topic; they are not counts of unique words.
- All 13 Geography syllabus topic groups, eight ESS topics and three HL lenses; all 27 ESS numbered subtopics plus separate skills/concepts collections. Terms are mapped to topic and, where specifically available, strand.
- Merge existing course, extended and strand revision definitions, curriculum terminology and ESS HL teaching-pack vocabulary with additional original definitions. Regenerate the catalogue using `python3 tools/study/build-glossary.py`.
- Search terms, abbreviations, and definitions; subject, level, topic, subtopic and A–Z filters; hide/reveal definition recall; print/save filtered lists; curriculum, case-study and exam links keep relevant topic context.
- Prominent course-home links plus hub, curriculum, exam, case study, knowledge library, revision and learning search entry links.

## Open or deploy
- Geography: https://dcarroll-maker.github.io/CIS-Students/tools/study/glossary.html?subject=geography
- ESS: https://dcarroll-maker.github.io/CIS-Students/tools/study/glossary.html?subject=ess
- Uses existing static GitHub Pages deployment; no authentication, API key, install or school data migration. If testing locally serve the complete repository with `python3 -m http.server 8000` from its root.

## QA and limitations
- Five focused Node checks cover record integrity, curriculum coverage, filtering, direct links and navigation entry integration.
- A dedicated Chromium workflow checks real navigation, filtering, recall and mobile layout. Existing unrelated workflow failures from the prior release (visual atlas expected count and ambiguous syllabus-statement locator) are not modified.
- Teacher-authored term mappings and levels are study guidance, not an exhaustive official list of every IB syllabus phrase or formal markscheme definitions. Select all subtopics for the topic-wide list. Existing course lesson vocabulary remains where it was.
- No tracking or personal student information is collected by the glossary.
