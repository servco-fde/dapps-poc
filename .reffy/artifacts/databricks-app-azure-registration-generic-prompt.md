# Connect a Databricks App to the shared Azure registration: FDE photo test

Share this prompt with participating FDEs. Supply the existing registration's tenant ID, application/client ID, and **client-secret value** separately through the team's approved private credential-sharing channel. The secret value is different from its secret ID. Recipients reuse the same registration and credential; each stores its own copy in its selected Databricks workspace.

## Before running the prompt

Place the supplied values in an existing ignored environment file or another approved private credential source that the coding agent can read locally. Preserve any existing `.env` entries. Use the app's existing server variable names, or these suggested names if it has no Graph configuration yet:

```dotenv
MICROSOFT_GRAPH_TENANT_ID=<shared-directory-tenant-id>
MICROSOFT_GRAPH_CLIENT_ID=<shared-application-client-id>
MICROSOFT_GRAPH_CLIENT_SECRET=<privately-supplied-secret-value>
```

These are placeholders. Keep actual secrets out of this document, the agent conversation, tracked files, browser code, command arguments, and logs.

Replace the prompt's placeholders with the existing deployed app, explicitly selected Databricks profile and deployment target, private credential-source path, and app-specific scope/key/resource names. For example, use scope `<app-name>-graph-test`, key `client-secret`, and resource `microsoft-graph-client-secret`. Databricks secret permissions apply to the whole scope, so use a dedicated scope containing only this app's required secrets.

The FDE's Databricks email must resolve to their Microsoft user in the shared registration's tenant, and that user must have an accessible photo. A credential alone does not enable lookup of users in unrelated tenants. The registration owner must already have granted suitable Graph **application** permissions and admin consent; Microsoft's documented least privileged application permission for user photos is `ProfilePhoto.Read.All`.

## Copyable prompt

> Connect my existing deployed Databricks App `<APP_NAME>` in profile `<DATABRICKS_PROFILE>`, deployment target `<DEPLOYMENT_TARGET>`, to the existing shared Microsoft Entra (Azure) app registration. This request authorizes provisioning the missing app-specific Databricks secret scope/key, attaching the secret resource, updating the app's configuration and photo integration as needed, and deploying this app to that selected environment for the test. Use the Databricks core, Apps, and secret-management skills. Pass the selected profile explicitly on workspace commands; do not infer another profile or target.
>
> Work in my app's repository and selected workspace. Discover its framework, source, deployment configuration, current resources, routes, and secret metadata first. This prompt is self-contained; it does not require access to the prompt author's app or repository. Read the supplied tenant ID, client ID, and client-secret value from `<CREDENTIAL_SOURCE>` without printing credentials or changing that source. Reuse this registration and its existing permissions.
>
> Reuse or create the dedicated Databricks-backed scope `<SECRET_SCOPE>` and key `<SECRET_KEY>` in my selected workspace. Upload a missing client secret privately through standard input or an approved equivalent. Preserve an existing key; if it cannot be verified as the intended credential, report the conflict before replacing it. Do not retrieve or display stored secret values as a verification step.
>
> Bind it as app resource `<APP_SECRET_RESOURCE>` with `READ` permission for the app service principal and verify the resulting scope access. Set tenant/client IDs as server configuration and inject the client secret through the resource reference. Reuse the app's actual server variable names, or introduce `MICROSOFT_GRAPH_TENANT_ID`, `MICROSOFT_GRAPH_CLIENT_ID`, and `MICROSOFT_GRAPH_CLIENT_SECRET` if none exist. In `app.yaml`, reference the resource with `valueFrom`; use the corresponding syntax in the maintained deployment configuration. Preserve all existing resource bindings and other environments. When updating resources through the Apps API, merge the current resource list before submitting it because the list is replaced wholesale.
>
> Reuse the existing photo feature if present. Otherwise add a minimal server-side photo endpoint and display it in the app. Acquire a Graph application token using client credentials and `https://graph.microsoft.com/.default`, then request `/v1.0/users/{id-or-userPrincipalName}/photo/$value`. Derive the target from the authenticated Databricks user's trusted forwarded identity; keep tokens and the secret on the server. Do not accept an arbitrary browser-supplied target or hardcode the credential owner's email. If the Databricks email does not resolve in the Microsoft tenant, report the identity-mapping issue.
>
> Run the applicable project and deployment validation, deploy the selected app, and wait for successful startup. Choose an existing read-only API or page from this app to check for regressions. Make an authenticated request to the photo endpoint you discovered or added, then provide the deployed page URL where I can confirm my own photo in my authenticated browser. Use routes verified in this app's source; do not assume any particular API or page paths already exist. Report browser confirmation as pending until observed or confirmed by me.
>
> Report secret storage/binding, token acquisition, photo API response, and visible photo confirmation separately. A successful photo check requires image bytes with an image content type, not a login page, placeholder, or initials. Distinguish credential failures, Graph permission denial, identity mismatch, and unavailable photos where diagnostics allow. Do not claim success from a missing-photo fallback. Record the selected workspace, app URL, scope/key/resource references, checks, and outstanding limitations without secret values.

## What this test proves

A photo displayed from Graph verifies that the deployed app can use the shared registration credential and access that user's photo. This is an **app-only connection test**. Microsoft delegated sign-in, `/me`, and redirect URI registration belong to the separate delegated-connection work.

Profile text access is a separate permission check and is not required for this photo test. If the app maps multiple upstream errors to a missing-photo response, that fallback alone cannot distinguish a missing photo from denied access.

Keep a private record of participating workspace copies so the registration owner can coordinate credential expiry, rotation, and test cleanup. Changing the shared credential affects every recipient; each workspace copy must be updated when it is rotated.

## References

- [Databricks Apps secret resources](https://docs.databricks.com/aws/en/dev-tools/databricks-apps/secrets) — resource injection and scope-level permissions.
- [Microsoft Graph: get profilePhoto](https://learn.microsoft.com/en-us/graph/api/profilephoto-get?view=graph-rest-1.0) — application permissions and photo endpoint.
