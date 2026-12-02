## Shared selection

The shared route layout owns one active view key for all child routes. Resolve it from tab-scoped `sessionStorage` before rendering any view-specific page. Accept only configured keys and fall back to Auto Retail when the value is missing or invalid. If storage is unavailable, carry the selection in memory through route navigation. Store only the view key. Shareable view links and preferences across tabs or devices are deferred.

Move the catalog's labeled AppKit `Select` to the shared header in a position visible on desktop and mobile. Keep its keyboard interaction and Sample Orders sample-data label. Reuse the existing configured view definitions to resolve keys to catalog identifiers. The catalog mounts analytics for the active key, using its existing signed-in-user queries and panel states. A response from an earlier view belongs only to that view.

## Proposal browsing

The existing proposal list response includes `target_metric_view`. Filter the already authorized list by unambiguous matches with the configured metric view's fully qualified identifier. Match catalog, schema, and view together. Target names used for export, free-text business area, and titles do not determine membership. All proposals uses the full authorized response, including unmatched targets. Scope changes preserve the API's existing order. A fresh visit to Proposals opens in the active-view scope, and an explicit All proposals selection remains in effect while that list is open.

Proposal detail continues to resolve by proposal ID and identifies the record by its own target. Opening a record, including a direct link, leaves the app's active view in place. Use the existing list loading and error states and show an empty state for a successful scope with zero matches.

## Proposal authoring

For Auto Retail, reuse the existing draft template. For Sample Orders, default the business area and existing metric-view target to Sample Orders. Leave fields without verified Sample Orders defaults for the author to fill, including the underlying source and candidate name. The catalog's queried metric-view identifier identifies the target. The draft source field identifies the relation used by the candidate definition. Reuse existing form validation, field editability, and submission behavior.

When a new-proposal form is pristine, a confirmed view selection can immediately initialize it for that view. When the form has unsaved edits, ask the author to keep editing or discard and switch. Keep the current selection and every field value on cancel. On discard and switch, apply the new selection and initialize a fresh draft together. While a create request is pending, defer view changes until it settles. General draft recovery after leaving or refreshing the route is outside the scope of this behavior.
