# CIS student learning sections v3.0.0 — 20 December 2026

## Changes
- At both course entrances, make Lessons, Case Studies, and Key Terms & Definitions first-class navigation. The three dedicated pages share a consistent responsive layout, type scale, accessible interaction sizes and the same three-section navigation.
- New Lesson Library indexes the existing 24 syllabus topics, course lessons/reviews, original published catalogue, curriculum notes, and ESS HL sequence with prepared evidence lessons distinguished from teaching outlines. Topic, subject, level and search filters connect to syllabus notes, case studies, key terms and exam practice. Original lesson pages and student activities are unchanged.
- Glossary v1.1.0: 833 subject/topic entries (385 Geography, 448 ESS), 98 more than v1.0.1. Includes more precise disciplinary vocabulary across both curricula and continued recall and print support.
- Case library v2.1.0: 134 unique profiles (132 Geography, 98 ESS, overlapping), eight additional source-linked examples: Toledo/Lake Erie, England carrier bag charge, Ahmedabad heat adaptation, Iceland geothermal heat, Tiritiri Matangi restoration, Curitiba BRT, Hong Kong country parks, Niger natural regeneration. Includes geography and ESS strand mapping, stakeholder perspectives, dated evidence, limitations and linked exam tasks. Newly added profiles appear first by default, with original order and name sorting available.

## Opening or deploying
GitHub Pages deploys from main at the repository root. Start in Geography or ESS and choose the relevant section. The complete website remains in CIS-Students; original source assets are retained. The public student release does not alter the separate teacher repository.

## Verification and limitations
The 18 existing glossary, case model, case UI and case-core unit tests passed locally. The new browser workflow checks both actual homepages, topic-context links, typography, mobile width and case-to-exam routes. Browser testing locally was blocked by the unavailable Chromium executable; see GitHub Actions for the hosted test result. The lesson index is a curated index of existing resources, not certification that every syllabus understanding has a taught lesson. Existing original lesson formats remain unchanged. Some school-linked materials require school sign-in. Case-study notes and revision definitions are teaching applications rather than verbatim, teacher-approved IB markschemes; historical data are labelled by period.
