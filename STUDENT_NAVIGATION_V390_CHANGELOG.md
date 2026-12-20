# v3.9.0 – Menu hierarchy and fifth video review

21 December 2026. Based on v3.8.0 (25c9695).

- Both sidebars: non-interactive section titles use 16px bold forest green, against 14px burgundy navigation items. Core lessons, video library, glossary, case studies, news, assessment and research are grouped and directly accessible.
- Geography: Class lessons and Syllabus lesson library are distinct destinations. Existing resource dialog and curriculum routes remain available.
- ESS: homepage shortcut form replaced with direct menu access to search/pathways, glossary, cases, curriculum, academic resources, textbook, HL sequence and reference bank. Mr Kremer syllabus overview retains its own link. Search and pathways are combined because they open the same page.
- Video library v1.5.0: 8 new indexed videos, 11 primary-slot replacements across six points; prior links retained as additional viewing. Topics: ESS niches, climate–biome patterns, biome exceptions, artificial selection; Geography ENSO and extreme climates. All 655 points now have at least one institutional or established-broadcaster resource, including supplements. 904 video records and 43 supplied runtimes. Full CSV audits regenerated.
- Publisher/title/description screening, not full playback or transcript verification; lectures may need targeted chapters, and runtimes or access may vary. Existing lesson assets, data, news and overview videos unchanged.
- Open geography/ or ess/ from the GitHub Pages deployment; deploy the full repository from main/root. No credentials or new services required. Existing school links can require sign-in.

## v3.9.1 patch
- Resolved a higher-specificity legacy menu font reset caught by CI; preserved heading-first Geography layout despite legacy lesson reorder. Re-run browser verification required.

## v3.9.2
- Promoted the existing subject-filtered cross-resource search link to the top of the ESS sidebar as **Search all resources**. It remains separate from the lesson-only search field. No resources removed. Added a browser regression assertion for the dedicated menu label and destination.
