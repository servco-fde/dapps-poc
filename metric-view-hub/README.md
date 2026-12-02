# Metric View Collaboration Hub

A Databricks App proof of concept for discovering a governed Unity Catalog metric view, proposing structured changes, reviewing them, and exporting an engineering-ready SQL/YAML artifact.

This is the working example in an FDE reference repository for composing and adapting Databricks Apps. Its operational guidance covers this app's resources, configuration, permissions, local/deployed behavior, and lifecycle. General workstation preparation, editor/agent integrations, CI/CD, and development-environment certification belong to a separate colleague-led DevOps project; see the [scope and handoff notice](../dapps-env-setup.md).

## Architecture

- **Governed reads:** The shared metric view selector offers Auto Retail (`hawaii_prod.testing.vw__metrics_test`, the default) and Sample Orders (`hawaii_dev.testing.vw__sample_orders_test`). Each uses AppKit `useMetricView` with user/OBO execution. Selecting an example switches its summaries, charts, source, and generated measure/dimension lists. Sample Orders shows order count, total revenue, unique customers, average order value, orders by market segment, and monthly revenue. Total Revenue and Avg Order Value KPI cards use dollar currency formatting with two decimal places. This is an app display choice; the view does not declare a currency format, and the monthly revenue chart retains source units.
- **Identity:** Metric queries use on-behalf-of execution and the app declares the `sql` user API scope.
- **Application roles:** Authenticated users are reviewers by default. Emails in the comma-separated `APP_ADMIN_EMAILS` setting are admins and can accept proposals.
- **Collaboration state:** The AppKit Lakebase plugin stores proposals, immutable versions, comments, status transitions, and audit events in the app-owned `metric_hub` schema.
- **Publication boundary:** The app only downloads an artifact. It never creates, replaces, or drops a Unity Catalog object.

## In-app documentation

The deployed UI identifies Metric View Hub as a reference implementation and includes two static, version-controlled guides:

- `/docs/app`: the Metric View Hub Guide for business users, reviewers, admins, and demo participants.
- `/docs/fde`: the FDE Reference Guide for understanding the demonstrated Databricks primitives, Metric Hub defaults, environment bindings, source locations, and expected customization points.

The in-app guides summarize purpose, behavior, architecture, and adaptation. This README remains the operational source for local commands and current bindings; [`../reference-app-poc-playbook.md`](../reference-app-poc-playbook.md) remains the detailed build journal. The guides do not inspect workspace resources at runtime and do not expose credentials or user-specific local settings.

## App prerequisites and configuration

Use an already prepared workstation with Node.js 22+, npm, a modern Databricks CLI 1.0.0+, and an authenticated profile for the selected workspace. This app also requires access to its SQL warehouse, Unity Catalog metric views, and existing Lakebase resources. Required permissions and bindings are application-specific; having the tools installed does not prove access.

For agent-guided app configuration, use [`init.md`](../init.md). It leads through an explicitly selected profile, app dependencies, resource values, existing `.env` preservation, and the full-stack local proxy. Missing general prerequisites go through the external ownership handoff; this repository provides no workstation scanner or installer.

## Local project commands

```sh
npm ci
npm run typegen -- --wait
npm run typecheck
npm run lint
npm test
npm run build
databricks apps validate --profile hawaii-dev-workspace
```

## Full-stack local development

The React client and Express API can run locally with hot reload while using the development workspace's SQL warehouse, Unity Catalog metric view, and Lakebase project. Local proposal data uses a developer-owned schema so migrations and test records cannot affect the deployed app's `metric_hub` schema.

This local process and unique schema are the per-FDE isolation boundary. The deployed development app is a shared
integration instance, not one app per FDE; the BA deployment is a separate shared environment. Deployment and
shared-app lifecycle operations require separate approval and the documented explicit target/profile.

Create the ignored local environment file once on each computer, only if `.env` does not already exist:

| Shell                             | Command                       |
| --------------------------------- | ----------------------------- |
| macOS Terminal / Windows Git Bash | `cp .env.example .env`        |
| Windows PowerShell                | `Copy-Item .env.example .env` |

For this POC, populate it with the existing development resource values and set `DATABRICKS_CONFIG_PROFILE=hawaii-dev-workspace`. AppKit uses the Databricks CLI profile for Databricks authentication; do not copy its OAuth tokens into `.env`.

Start the complete local client and API through the Databricks proxy:

```sh
databricks apps run-local --entry-point app.local.yaml --profile hawaii-dev-workspace --env METRIC_HUB_SCHEMA=metric_hub_local_roberto --env LOCAL_DEV_EMAIL=roberto.delgado@servco.com
```

Open <http://localhost:8001>. Vite hot-reloads client changes, and the server watcher restarts for backend changes. Press `Ctrl+C` to stop both processes.

Use a stable, unique lowercase schema such as `metric_hub_local_<name>` for each developer. The first run creates that schema and its tables under the developer's Lakebase identity. Production continues to use `metric_hub` because `METRIC_HUB_SCHEMA` is unset in `app.yaml`.

This loop runs the application stack locally, but it is not offline: SQL Warehouse, Unity Catalog, OAuth, and Lakebase remain managed Databricks services in the development workspace.

Metric queries run with the CLI-authenticated developer identity during local development. AppKit cannot reproduce deployed browser-user OBO impersonation without a forwarded app user token, so verify OBO permissions once after deployment.

### Microsoft profile proof

The `My Microsoft profile` page at `/profile` is currently an app-only connection prototype. The server selects the current user's email from Databricks' forwarded identity header; the local proxy uses `LOCAL_DEV_EMAIL` as its development-only stand-in. The existing registration can return a photo, but its application token cannot read the profile text fields: the observed `/users/{email}` response is Graph 403. This does not prove that the signed-in user is connected to Microsoft. The proposed `Connect Microsoft` experience and delegated Graph `/me` authentication are tracked separately in `.reffy/reffyspec/changes/add-microsoft-profile-proof/` and `.reffy/reffyspec/changes/add-microsoft-delegated-connection/`. Manager, Teams, mail, and SharePoint actions are not part of this proof.

For local preview, set `MICROSOFT_GRAPH_TENANT_ID` and `MICROSOFT_GRAPH_CLIENT_ID` in your existing ignored `.env` using the values provided by the registration owner; `.env.example` contains placeholders. Add `MICROSOFT_GRAPH_CLIENT_SECRET` there only on your own workstation, or provide it as a private process environment variable. Do not put the value in a tracked file, terminal command line, or chat. Keep any existing `.env` entries intact. Without these settings the page should show a configuration error while the rest of the app remains available.

The shared development deployment configuration references `MICROSOFT_GRAPH_CLIENT_SECRET` in Databricks secret scope `metric-view-hub-dev-graph`, key `client-secret`, using the `default` bundle target. This is a Databricks-backed scope, not an Azure Key Vault-backed scope. On November 5, 2026, the scope/key was provisioned in `hawaii-dev-workspace`, the app service principal's `READ` access was verified, and the app was deployed with the tenant ID, client ID, and secret reference. Read-only checks confirmed that the profile photo returns HTTP 200 while profile text returns HTTP 403 (`permission_denied`), matching the app-only permission limitation above. The Hawaii BA target has no Microsoft Graph binding. A delegated profile connection also needs the registration owner to add an exact Web redirect URI for each environment; that flow is planned, not implemented.

If the page shows **Profile details need permission** while the photo appears, the app-only token and photo access are working but Graph denied `/users/{userPrincipalName}`. The intended next step is the separate delegated `User.Read` connection for `/me`, not an application-wide directory permission grant. Do not treat the photo as proof of a user-delegated connection.

## POC runtime controls

Keep the deployed app stopped outside active development and demos. Start the existing deployment, verify its state, and stop it when the session ends:

```sh
databricks apps start metric-view-hub --profile hawaii-dev-workspace
databricks apps get metric-view-hub --profile hawaii-dev-workspace -o json
databricks apps stop metric-view-hub --profile hawaii-dev-workspace
```

Starting the app restores its last successful deployment; it does not require another deployment. Stopping the app stops its app compute but does not delete the deployment, Lakebase data, or resource bindings. The SQL warehouse and Lakebase endpoint retain their separate idle-suspension settings.

## Bound development resources

| Resource               | Value                                                                        |
| ---------------------- | ---------------------------------------------------------------------------- |
| Databricks CLI profile | `hawaii-dev-workspace`                                                       |
| SQL warehouse          | `metric-view-hub-dev` (`d789a5e994a1ea33`)                                   |
| Metric view            | `hawaii_prod.testing.vw__metrics_test`                                       |
| Lakebase project       | `projects/metric-view-hub`                                                   |
| Lakebase branch        | `projects/metric-view-hub/branches/production`                               |
| Lakebase database      | `projects/metric-view-hub/branches/production/databases/databricks-postgres` |

Workspace-specific identifiers live in `databricks.yml` target variables and resource bindings. Credentials belong only in local ignored environment files or platform-injected values.

Metric-view bindings live in `config/metric-views/definitions.json`; regenerate their metadata/types after changing bindings. Each querying user needs Unity Catalog access to the selected view. Sample Orders has been verified in the development workspace; verify availability and user permissions separately before deploying it elsewhere. The active view persists through navigation and refresh in the current tab. Proposals opens scoped to that view, with an All proposals option. New proposals start with the active view’s available defaults.

## Hawaii BA deployment target

The repository includes a deployed `hawaii-ba` target for `hawaii-ba-workspace`. The target pins only the BA workspace host. Its warehouse and Lakebase identifiers are deliberately required at invocation time so a missing BA value cannot fall back to a development binding.

The first deployment completed on 2026-09-15 after separate execution approval. It uses a dedicated serverless warehouse, a fresh Lakebase project, and no development collaboration-data migration.

| Resource               | Hawaii BA value                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------ |
| Databricks CLI profile | `hawaii-ba-workspace`                                                                            |
| Bundle target          | `hawaii-ba`                                                                                      |
| SQL warehouse          | `metric-view-hub-ba` (`c369b46fb27b9276`), serverless `Small`, 1-2 clusters, 10-minute auto-stop |
| Warehouse user group   | `data-hi-digital` (`CAN_USE`)                                                                    |
| Metric view            | `hawaii_prod.testing.vw__metrics_test`                                                           |
| Lakebase project       | `projects/metric-view-hub`                                                                       |
| Lakebase branch        | `projects/metric-view-hub/branches/production`                                                   |
| Lakebase endpoint      | `projects/metric-view-hub/branches/production/endpoints/primary`                                 |
| Lakebase database      | `projects/metric-view-hub/branches/production/databases/databricks-postgres`                     |
| App service principal  | `ace3089e-83dd-49f6-8f43-fb8d889a5e9a`                                                           |
| App URL                | `https://metric-view-hub-3146664464193453.13.azure.databricksapps.com`                           |

After the approved resources exist, capture the resource names returned by Databricks in the current shell. For PowerShell:

```powershell
$env:BUNDLE_VAR_sql_warehouse_id = "c369b46fb27b9276"
$env:BUNDLE_VAR_postgres_project = "projects/metric-view-hub"
$env:BUNDLE_VAR_postgres_branch = "projects/metric-view-hub/branches/production"
$env:BUNDLE_VAR_postgres_database = "projects/metric-view-hub/branches/production/databases/databricks-postgres"
```

For macOS Terminal or Windows Git Bash:

```sh
export BUNDLE_VAR_sql_warehouse_id="c369b46fb27b9276"
export BUNDLE_VAR_postgres_project="projects/metric-view-hub"
export BUNDLE_VAR_postgres_branch="projects/metric-view-hub/branches/production"
export BUNDLE_VAR_postgres_database="projects/metric-view-hub/branches/production/databases/databricks-postgres"
```

Validate the resolved target before deployment and inspect the JSON for the BA host and BA-only resource values:

```sh
databricks bundle validate --strict --target hawaii-ba --profile hawaii-ba-workspace -o json
```

Deploy from this app directory only under an approved change. The deployed app service principal was the first identity to initialize the production `metric_hub` schema; do not run a local process against that schema with another identity.

```sh
databricks apps deploy --target hawaii-ba --profile hawaii-ba-workspace
databricks apps get metric-view-hub --target hawaii-ba --profile hawaii-ba-workspace -o json
databricks apps logs --target hawaii-ba --profile hawaii-ba-workspace --tail-lines 200
```

Confirm the startup log contains `[lakebase] metric_hub schema is ready`, then verify browser-user OBO metric reads, `/api/me`, reviewer/admin enforcement, and proposal persistence. Generated metric metadata and TypeScript contracts remain committed so the remote builder does not need direct Unity Catalog access; runtime queries continue to execute as the signed-in user.

Stop BA app compute after verification unless continued runtime was explicitly approved:

```sh
databricks apps stop --target hawaii-ba --profile hawaii-ba-workspace
databricks apps get metric-view-hub --target hawaii-ba --profile hawaii-ba-workspace -o json
```

The development and BA apps share a workspace-local name but have independent service principals, URLs, compute, and Lakebase state. Always use the explicit target and profile shown above.

## Proposal workflow

```text
draft -> in_review -> changes_requested -> in_review
                   -> approved -> exported -> published
```

Every status change is enforced on the server and written to the audit log. Only admins can perform the `in_review -> approved` transition. Content revisions use optimistic version checks and create immutable proposal-version records.

## Source documentation

- [`../seed-1.md`](../seed-1.md): product seed
- [`../seed-1-proposal.md`](../seed-1-proposal.md): architecture and delivery proposal
- [`../reference-app-poc-playbook.md`](../reference-app-poc-playbook.md): living build journal
