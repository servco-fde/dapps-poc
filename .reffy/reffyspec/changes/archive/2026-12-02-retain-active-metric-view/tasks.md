## 1. Shared metric-view context and catalog

- [x] 1.1 Centralize configured keys and labels and expose the active view from the shared layout. Resolve and persist the validated selection in tab storage with an in-memory fallback.
- [x] 1.2 Move the labeled AppKit selector to the shared header and verify it is visible and keyboard-accessible at desktop and mobile widths.
- [x] 1.3 Bind catalog rendering and analytics to that context. Preserve user execution and view-specific loading, empty, and error states.

## 2. Proposals and guide

- [x] 2.1 Filter the authorized proposal list by configured target identifier by default, expose All proposals, and retain direct access to authorized details with their stored target.
- [x] 2.2 Create per-view draft defaults, including the target-only technical defaults for Sample Orders where a template is unavailable. Guard edits and pending submissions when switching views.
- [x] 2.3 Update the in-app guide’s catalog and proposal instructions.

## 3. Verification

- [x] 3.1 Add regression coverage for navigation and refresh, invalid tab state, explicit switch back to Auto Retail, and view-specific results when queries complete out of order.
- [x] 3.2 Cover proposal scopes, unmatched targets, record links, Sample Orders defaults, and both draft-switch choices. Run lint, type checks, tests, and build.
- [x] 3.3 Run the walkthrough against the full-stack local app and verify that each view returns live KPI data.
- [x] 3.4 Verify governed analytics under browser-user authorization in a deployed test session after local review and deployment approval.

Deployment `01f1ee9c76fa117fb4712e44ee3ea340` succeeded in Hawaii development. The authenticated browser loaded four KPI cards in each view and retained Sample Orders through proposal navigation and refresh. The health, identity, and proposal endpoints returned HTTP 200.
