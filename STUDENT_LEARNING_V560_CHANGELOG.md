# V5.6.0 — precise case applications and repeatable source checks

- Preserve all 140 case profiles, all 41 enquiries and the original evidence, photographs and comparison workshops.
- Add 88 ESS point-level case applications across 76 numbered understandings and 38 cases; visibly separate these from strand-level coverage and link directly to the point explanation and videos.
- Add 9 Geography statement links with explicitly scoped case evidence (116 direct, 58 enquiry-only, 0 completely unmapped). Partial coverage is not full IB syllabus coverage.
- Improve 12 primary video choices; correct five publisher classifications after indexed publisher checks. Retain all displaced selections as alternatives. 936 unique YouTube videos, 655 pairs, 43 recorded runtimes. 154 pairs still contain one independent/unconfirmed primary; no pairs have two such sources. Add official PBS NOVA malaria documentary as a possible external viewing option with publisher-reported runtime.
- Resource audit shows exact named cases with direct case navigation; adds a public external-resource audit workflow with downloadable JSON results. Sample on push, full on schedule or manually. HTTP responses, content types and oEmbed are preliminary reliability signals, not verification of actual playback, visual content, rights, truth or length. Blocked requests remain inconclusive.
- No changes to student authentication or original saved activities. Website remains the complete repository. GitHub Pages serves ESS and Geography; local deployment: serve repository root using `python3 -m http.server 8000`. Run a full link audit with `node tools/lessons/verify-external-resources.cjs` in a network-enabled checkout or choose Run workflow in GitHub Actions. A sample is not a full verification.

## First external audit sample
43 endpoints checked: six oEmbed metadata responses, 12 image responses, 18 HTTP responses, six restricted/rate-limited and one network error. No 404/410 result in the sample. [Workflow artifact](https://github.com/dcarroll-maker/CIS-Students/actions/runs/50793524585). Seven results require manual review; the remaining inventory has not been live-tested in this run.
