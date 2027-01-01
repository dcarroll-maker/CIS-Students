# Exam Writing Centre V5.12.0 — 1 January 2027

Upgrade of V5.11.0 for ESS and Geography. Existing catalogue retained unchanged; extension merged at runtime. No accounts or student-data transmission.

- 361 new original practice records (ESS 174, Geography 187); 1,173 total.
- 63 new complete annotated responses: ESS 33, Geography 30; 91 complete-format models including retained examples. Four quality stages for each new extended model; the effective stage is explicitly an extract.
- 124 new annotated short-answer drills and 12 separate unmarked Geography HL Paper 3 evidence-analysis drills.
- 162 new data-response tasks in 58 source-linked focused case sets; 125 sets overall. 34 distinct institutional source contexts, with dated evidence, accessible exact tables, charts and limitations.
- Model viewing modes, comparative answer improvement, evidence selection/rejection/qualification, stronger CER feedback, links from command terms to practice, and expanded essay plan preview.
- Existing five guides and SL/HL rules preserved; 164 CER tasks retained and enhanced.
- Rebuild extension: from repository root run `python tools/study/exam-writing-source/build-extension.py`. Open the live centres via the subject pages or `tools/study/exam-writing.html?subject=ess` / `?subject=geography`.
- Tests: `node tools/study/exam-writing.test.cjs` and `node tools/study/exam-writing-extension.test.cjs`; browser regression via `tools/study/browser-smoke.cjs`.

## Limitations
Original formative responses and approximate teaching mark guidance, not official awarded scripts. Focused cases are not full multi-resource unseen booklets or mock papers. Real visuals are primarily line and bar plots; original maps/images are linked where relevant rather than embedded, and other visual types remain to be developed. Coverage check confirms explicit broad-strand identifiers, not individual numbered syllabus-point moderation. Retained compact responses remain labelled; legacy scaffolds not individually re-moderated. Browser-only drafts must be downloaded before closing.
