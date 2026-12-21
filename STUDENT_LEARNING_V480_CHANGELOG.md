# Student learning V4.8.0 — navigation release

- Both course menus reorganized into Learn, Revise & practise, and Case studies & news. Search, key terms, video library, syllabus practice, atlas and assessment prioritized.
- Specialist resources retained in categorized More resources disclosure. Course switching and all-courses return now explicit.
- Mobile quick-study links and easier menu dismissal; touch targets and keyboard focus improved.
- Seventeen standalone learning tools share compact subject-aware navigation, including direct routes to search, exam practice and case atlas. Existing local navigation remains in More page links. Syllabus filters are carried where supported.
- Main landing page prioritizes the video library, lessons, case studies and atlas; secondary discovery and GIS links remain available.
- No student sign-in introduced; existing lessons, images, videos, data and activities are unchanged.

## Verification
The student-section browser suite now checks menu groups, specialist disclosure, course-home destinations, filter retention and mobile tool navigation. Existing regression tests retained. Check GitHub Actions for deployment and browser-test results.

## Open / deploy
Open the published [ESS course](https://dcarroll-maker.github.io/CIS-Students/ess/) or [Geography course](https://dcarroll-maker.github.io/CIS-Students/geography/). The GitHub Pages deployment publishes the full repository. For local testing, serve the repository as static HTTP rather than opening file:// URLs. Some external school documents still require their own permissions; study progress remains local to the browser.

## V4.8.1 follow-up
Revision centre is now a primary item. Navigation regression checks explicitly distinguish the new primary and expandable research routes and the compact menu styling.

## V4.8.2
Consistent search emphasis and subject-switch style in both legacy course shells.

## V4.8.3
Resolve legacy ESS colour precedence for search and course switch.
