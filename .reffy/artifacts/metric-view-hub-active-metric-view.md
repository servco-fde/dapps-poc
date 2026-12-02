# Keep the active metric view across Metric View Hub

## Observation from deployed testing

Selecting **Sample Orders** changes the metric cards and other catalog content. After navigating to another page and returning to **Metric catalog**, the selector and cards reset to **Auto Retail**. A view selection feels like choosing which metrics to work with in the Hub, so returning to the catalog should pick up where the user left off.

The local source explains the reported behavior. `MetricCatalogPage` initializes its own state to `auto_retail` each time it mounts. The shared layout persists across routes, but it has no active view selection. The proposal list fetches all proposals and the builder independently starts with Auto Retail business area, target, source, dimensions, and measures. These are three places where the same user intent can currently diverge. [Catalog selector](../../metric-view-hub/client/src/pages/MetricCatalogPage.tsx#L158) · [App routes](../../metric-view-hub/client/src/App.tsx#L114) · [Proposal list](../../metric-view-hub/client/src/pages/ProposalListPage.tsx#L18) · [Builder defaults](../../metric-view-hub/client/src/pages/ProposalBuilderPage.tsx#L24)

## Proposed experience

- Put the existing labeled, keyboard-accessible AppKit `Select` in the shared app header, where the active metric view is visible on desktop and mobile. Retain the sample-data label for Sample Orders.
- Keep the active view in the shared layout and remember it for the current browser tab, including refresh. Use Auto Retail as the initial default when the tab has no valid selection. This refines the default in the [selectable catalog examples requirement](../reffyspec/specs/sample-orders-catalog/spec.md#requirement-selectable-catalog-examples).
- On return to **Metric catalog**, show the active view’s source, cards, charts, measures, and dimensions together. Reuse the existing cards and charts with view-specific analytics. Show loading, empty, or error states for the active view and keep the selector available if its data cannot be read. Governed reads continue under the signed-in user’s permissions.
- Open **Proposals** scoped to the active view, with an explicit **All proposals** option so browse and review workflows can still find proposals across views, including records without a recognized target. Identify matches using the proposal’s metric-view target where it maps unambiguously to a configured view. A proposal detail link should open the requested record and show its own target, even if it differs from the active view.
- Start **New proposal** with the active view’s supported defaults. Where a view lacks a configured template, identify the selected target and let the author supply the remaining fields. If the author switches views with an edited draft open, protect the work by letting them keep editing the original draft or explicitly start over in the newly selected view.
- Keep Documentation and My Microsoft Profile available from either view. Visiting those pages preserves the active selection.

## Walkthrough for the next test

1. Open the Hub in a fresh tab and confirm it starts on Auto Retail. Select Sample Orders and confirm the header and catalog agree.
2. Open Proposals, then Documentation, then return to Metric catalog. Confirm Sample Orders remains selected and the catalog shows its cards. Refresh and confirm the same selection.
3. From Sample Orders, open New proposal and confirm the target and any prefilled fields belong to Sample Orders. Edit the draft and try switching views to verify it cannot be silently retargeted or cleared.
4. Open an Auto Retail proposal from **All proposals** while Sample Orders is active. Verify the detail identifies its Auto Retail target and returning to the catalog still shows Sample Orders.
5. Switch explicitly to Auto Retail. Verify the catalog and proposal defaults follow the change and a failed or slow Sample Orders request cannot populate the Auto Retail cards.

One question for formal planning is whether shareable links should carry the view explicitly. Tab-scoped memory covers the navigation and refresh behavior above. An explicit link would also let recipients open a specific view in their own tab.
