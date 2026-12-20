# v4.1.0 — simplified student experience
21 December 2026. Incremental release from v4.0.0.
- Direct course-first landing page, compact course menus, More resources disclosure, compact shared section links, collapsible course overview.
- Move ESS floating backup and study tools into optional menu; Geography mobile navigation opens on demand.
- Public student study without individual accounts. Local notes, practice, exports, optional teacher file exchange preserved. Removed private portal prompts from My Learning and assessment progress; retired legacy student remote-submit branch; learner code optional for ESS response downloads.
- Existing original lessons, videos, cases, data and assessment resources retained. External school-owned documents may still require Google/school permissions; those permissions cannot be changed here.
- Deploy from main/root on GitHub Pages; no build or account required for public learning. Browser state is device-local.
- Updated browser tests for current navigation, disclosure and mobile use, and stale case-study selector. Local browser executable unavailable; GitHub Actions provides browser validation.

Static checks: inline scripts in both course pages parse; Geography's embedded published lesson payload is unchanged; all 17 root-hub resource links retained; hosted student-submit API calls and progress portal links removed.

## v4.1.1 follow-up
The first CI run passed glossary, study tools and news checks, but identified mobile ESS menu-close interception and two outdated test locators. Added a mobile sidebar close button with keyboard focus restored to the menu toggle; updated the affected tests. Browser re-run pending.
