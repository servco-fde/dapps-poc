# Change: Retain the active metric view across Metric View Hub

## Why

After selecting Sample Orders, users who leave the catalog and return see Auto Retail cards again. The catalog initializes its own default at each mount, and the proposal builder independently starts with Auto Retail examples. A user should be able to browse a metric view and then review or create a proposal in the same context.

## What Changes

- Move metric-view selection into the shared app header. Retain it through navigation and refresh in the current tab. Use Auto Retail when there is no valid saved selection.
- Drive the catalog source, cards, charts, and member lists from the active view.
- Scope Proposals to the active view by default. Offer All proposals and keep direct links to authorized proposal records usable from either view.
- Initialize new proposals from the active view. Require an explicit choice before replacing a draft with unsaved edits.
- Update the in-app guide to describe the shared selector and proposal defaults.

## Impact

- Modify [sample-orders-catalog](../../../specs/sample-orders-catalog/spec.md) and [in-app-reference-documentation](../../../specs/in-app-reference-documentation/spec.md), and add requirements for shared selection and proposal context.
- Update the shared layout, catalog, proposal list and builder, and in-app guide. Use existing proposal targets, server authorization, and signed-in-user analytics.

## Reffy References

- [`metric-view-hub-active-metric-view.md`](../../../../artifacts/metric-view-hub-active-metric-view.md) — deployed navigation feedback, proposed scope, and test walkthrough.
