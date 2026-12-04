# Spec: MCP client names

<!-- Local copy: references outside the sample are rendered as text. -->

- Author: repository contributors
- Status: draft
- Issue: #127
- Upstream: [intent](intent.md); [test flows](test-flows.md); [side effects](side-effects.md); [telemetry](telem.md)

## Contract

Change only application-owned `clientInfo.name` values in MCP initialization:

| Path | Previous name | New name |
| --- | --- | --- |
| Shared session default | `rakazo` | `societas` |
| Configured connector session | `rakazo-<server slug>` | `societas-<server slug>` |
| Remote MCP discovery/execution client | `rakazo` | `societas` |
| Serenity client | `rakazo` | `societas` |
| Remote OAuth endpoint probe | `rakazo-oauth` | `societas-oauth` |
| Wuying gateway session | `rakazo-wuying` | `societas-wuying` |

1. Keep the existing client versions, capabilities and protocol negotiation.
   Preserve an explicit caller-supplied shared-session name/version verbatim.
   The configured connector retains its existing slug without another suffix,
   identifier, lookup or stored-name migration.
2. Every fresh client, including a replacement client used by existing transport
   fallback or reconnect, uses its path's new name. An already connected session
   continues normally; the change does not force a reconnect or terminate work.
3. Keep endpoints, headers, credentials, OAuth client IDs/secrets, registration
   metadata, scopes, redirects, authorization correlation and persisted material
   unchanged. An MCP handshake name is not an OAuth registration or permission.
4. Preserve transport selection, fallback eligibility, retry budgets, cancellation,
   response limits, destination checks, redaction and cleanup. Add no old-name
   retry, dual initialization, name setting, SDK, preset or permission bypass.
5. Tools retain their IDs, schemas, routing, argument/result handling and approval
   bindings. Existing saved connector and computer records need no rewrite.
   Web, Electron and mobile use these backend paths without a client API change.

## Compatibility and delivery

This replaces only the MCP client-name part of the earlier retained-name rule.
Servers accepting ordinary MCP initialization can use the new names. A policy or
audit query keyed to the old client name must be updated by its operator. Do not
claim that the rename alone preserves such an external policy.

Document every mapping and this prerequisite in the existing integrations guide
with the first implementation. Operators admit both names while application
versions coexist and retain old-name admission for any supported rollback.
Each application sends only its own name. Existing fallback remains available
for its original transport conditions; it never tries another name to gain access.

Merge this design before implementing small path-specific PRs. During staged
delivery, unchanged paths keep their old names. A rollback restores the old
handshake without changing saved credentials or connector records. No release,
remote policy edit or live acceptance is implied by a merged implementation.
