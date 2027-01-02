# V5.20.0 — ESS lesson presentation and design system

## Scope and baseline (2 January 2027)

Current source V5.19.2 (12d308499cf15aec56a0b0db61f949e84d5cf092); 60 published SL/shared/HL lessons. All 60 were opened in the live browser at a 1363×936 viewport and measured. Learning objectives were located at approximately 1,294–2,813 CSS pixels from the top of the document. No horizontal overflow was detected at that viewport. Representative visual inspections of legacy IUCN and resource-heavy soil lessons showed that the objectives were buried underneath large resource collections, repeated preview instructions and/or document frames. These are layout observations, not an educational achievement rating.

## Design changes

- Place the original learning objective, success criteria and inquiry question where present in a compact reading-focus panel immediately under the overview heading. The original syllabus, instructions, links, questions and resources are not edited.
- Promote notes and activity packs in the resource-heavy water, fisheries and soil lessons. Additional resources remain individually accessible under a labelled disclosure. Identical preview advice is displayed once.
- Introductory video playback, document previews and printable-page thumbnail galleries open on request; the direct publisher link is always visible. Failed decorative cover thumbnails are hidden while their original resource links remain available. Legacy dark header styles are normalised for readable contrast. Direct links and existing print/download buttons remain available. Print mode preserves the previously available worksheet pages.
- Consolidate duplicate secondary navigation, saving and revision controls in a labelled tools disclosure; update warnings automatically reopen it. Keep breadcrumbs, course links, initial section navigation and classroom controls accessible. Hide surrounding navigation while classroom mode is active.
- Make section spacing, typography, content width, resource cards, diagrams, tables, exam questions, knowledge checks, controls and navigation consistent. Retain the CIS burgundy accent, scientific image proportions, original diagram enlargement, and the original stage sequence.
- Apply responsive layout at desktop, tablet and mobile widths; maintain classroom enlargement, previous/next stages and teacher-only markscheme privacy.
- Shared design tokens and scoped assets: tools/lessons/ess-layout.css and ess-layout.js. Student renderer view.js loads these for future ESS pages as well. Existing Geography rendering and private teacher editor are not restyled.

## Verification method

The dedicated layout-browser suite compares the previous and updated DOM on every published page, including resource and exam counts, all rendered link destinations and original section order. It measures the position of the learning objective, checks horizontal overflow at 375, 390, 768, 1280, 1440 and 1920 pixels, tests disclosures and classroom navigation. Representative screenshots compare desktop/mobile before and after plus classroom mode, with a CSV of measurements in the workflow artifact. Real external sites are blocked during automated layout testing to avoid third-party unpredictability; link destinations are compared, not external content availability. Actual deployment is checked independently.

## Limitations

This is a presentation-only release. It does not certify external video playback, Google Drive access using a separate student account, full WCAG 2.2 AA compliance, or subjective quality on the entire 15-category rubric. Full visual judgments cannot be replaced by numeric automated checks. No unsupported 70/75 scores are assigned. Screenshots are representative, not a full-page screenshot of every lesson at every width.

## Deployment

The existing GitHub Pages site remains the release target. Open https://dcarroll-maker.github.io/CIS-Students/ess/ or serve the complete repository from its current root. No authentication or extra service is required for the new layout itself.

## Verified staging results

Tested release commit: `23f09e2a9e24c48fd78ebfe4b9289cd192478460`. The [existing Notes and navigation tests](https://github.com/dcarroll-maker/CIS-Students/actions/runs/53238044721) and [dedicated ESS layout suite](https://github.com/dcarroll-maker/CIS-Students/actions/runs/53238044811) both passed.

| Measure (desktop 1440 × 960) | Before | After |
|---|---:|---:|
| Average objective y-position | 1,890 px | 507 px |
| Objective y-position range | 1,483–2,956 px | 409–556 px |
| Average overview height | 1,666 px | 1,049 px |

- 60/60 lessons passed all six viewport checks (360 checks), with no measured document overflow.
- 201 exam question elements and 1,108 rendered resource elements remained unchanged; all rendered link destinations and original lesson-section order matched the baseline. This is a DOM inventory, not the count of resource manifest records.
- Complete per-lesson measurement: [ESS_V5200_LAYOUT_AUDIT.csv](ESS_V5200_LAYOUT_AUDIT.csv).
- Representative before/after desktop and mobile images and classroom-mode screenshots of three contrasting lessons: [layout QA artifact](https://github.com/dcarroll-maker/CIS-Students/actions/runs/53238044811/artifacts/18441581653). GitHub artifact availability is subject to its retention policy.
- Screenshot review informed two additional changes: consolidating duplicate navigation and revision controls on mobile, and correcting an inherited dark HL heading background that produced a contrast problem. The final screenshots confirm those corrections. External embeds were intentionally disabled in automated screenshots; this is not a playback or accessibility certification.
