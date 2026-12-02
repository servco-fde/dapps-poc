# retain-active-metric-view Specification

## Purpose
Define how the active metric view persists through navigation and refresh and guides catalog browsing, proposal review, and draft creation in Metric View Hub.

## Requirements

### Requirement: Shared active metric view

Metric View Hub SHALL expose a labeled, keyboard-accessible metric-view selector in the shared header on desktop and mobile. It SHALL identify Sample Orders as sample data, preserve the active selection across app navigation and refresh in the current tab, and default to Auto Retail when the tab has no valid saved selection. Documentation and My Microsoft Profile SHALL be accessible from either view.

#### Scenario: User leaves and returns to the catalog

- **GIVEN** the user selected Sample Orders
- **WHEN** the user visits Proposals, Documentation, or My Microsoft Profile and returns to Metric catalog
- **THEN** the header and catalog still show Sample Orders
- **AND** refreshing the tab restores Sample Orders before catalog queries begin

#### Scenario: User opens the app without a valid saved view

- **WHEN** the tab has no saved metric-view key or the saved key is no longer configured
- **THEN** the app starts with Auto Retail selected

### Requirement: Proposal browsing follows the active view

Proposals SHALL open scoped to records whose stored metric-view target matches the active configured view. All proposals SHALL show the full authorized list, including records without a recognized target. Proposal detail SHALL resolve the authorized record by ID and display its stored target without changing the active view.

#### Scenario: User opens Proposals from Sample Orders

- **WHEN** the active view is Sample Orders and the user opens Proposals
- **THEN** the list identifies the active scope and displays only records whose target matches Sample Orders
- **AND** a successful response with no matching records shows an empty state with access to All proposals

#### Scenario: User opens a proposal in another view

- **GIVEN** Sample Orders is active
- **WHEN** the user opens an authorized Auto Retail proposal from All proposals or a direct link
- **THEN** the detail identifies the record's Auto Retail target
- **AND** the active view is still Sample Orders when the user returns to Metric catalog

### Requirement: Proposal drafts start in the active view

New proposal SHALL initialize its target and available defaults from the active metric view. Fields without supported defaults SHALL be left for the author to complete. Switching views SHALL require confirmation before an edited draft is replaced.

#### Scenario: User starts a Sample Orders proposal

- **WHEN** the user opens New proposal with Sample Orders active
- **THEN** the draft starts with the configured Sample Orders target and supported defaults
- **AND** source, candidate name, dimensions, and measures without Sample Orders defaults are left for the author to supply

#### Scenario: User changes views while editing

- **GIVEN** the user has unsaved edits to a new proposal
- **WHEN** the user selects a different metric view
- **THEN** the app offers to keep editing or discard the draft and switch
- **AND** keeping the draft preserves every edit and the current view
- **AND** discarding applies the new view and starts a fresh draft with its defaults
