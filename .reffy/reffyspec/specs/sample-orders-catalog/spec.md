# sample-orders-catalog Specification

## Purpose
Define selectable Auto Retail and Sample Orders catalog examples with coherent content, user-authorized analytics, and honest query states.

## Requirements

### Requirement: Selectable catalog examples

The catalog SHALL use the active view from the shared metric-view selector, offering Auto Retail and Sample Orders and using Auto Retail as the initial default when the tab has no valid saved choice. The catalog SHALL display the active view's source, summary measures, charts, and measure and dimension lists together. Each view SHALL use signed-in-user execution. Sample Orders SHALL bind to `hawaii_dev.testing.vw__sample_orders_test`.

#### Scenario: User selects Sample Orders

- **WHEN** the user selects Sample Orders and opens or is already on Metric catalog
- **THEN** the catalog displays its source, order summaries, orders by market segment, monthly revenue, and its own measure and dimension lists
- **AND** only Sample Orders analytics requests are started for that selection

#### Scenario: User returns to the catalog with Sample Orders active

- **WHEN** the user navigates back to Metric catalog with Sample Orders active
- **THEN** the catalog shows Sample Orders and queries only that view

#### Scenario: User switches back to Auto Retail

- **WHEN** the user switches back to Auto Retail on Metric catalog
- **THEN** the original Auto Retail summaries, charts, and source are available under signed-in-user execution
- **AND** Sample Orders results, including responses that arrive after the switch, are never displayed as Auto Retail results

### Requirement: Honest catalog query states
Each example SHALL display loading, empty, and query-error states without attributing another example's results to it. Member counts SHALL come from generated metadata.

#### Scenario: Selected example is unavailable
- **WHEN** an analytics request fails or returns no rows
- **THEN** the affected panel displays a useful error or empty message
- **AND** the selector and source remain available to choose another example
