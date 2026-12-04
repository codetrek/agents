# Plan: MCP client names

<!-- Local copy: references outside the sample are rendered as text. -->

- Author: repository contributors
- Status: draft
- Issue: #127
- Upstream: [spec](spec.md); [test flows](test-flows.md); [side effects](side-effects.md); [telemetry](telem.md)

Implement only after this proposal merges. Use small PRs with `Refs #127`,
`Issue: #127` and `Delivery: partial`, each with an exact-head independent review.
Record implementation decisions and qualified versus outstanding evidence in
`impl.md`. None of these slices completes repository-wide acceptance.

## Shared session and configured connectors

1. Re-audit every MCP SDK client constructor and `McpSession` caller at the
   implementation base. Record source identities privately. Confirm the six
   paths in the spec still cover application-owned old names; revise the design
   if another protocol or persisted identity is involved.
2. Change the default in `packages/adapters/src/mcp-transport.ts` and the prefix
   in `mcp-connector.ts` together. Preserve explicit session options, slug content
   and replacement-client construction. Do not introduce a new configuration or
   a general identity abstraction for these literals.
3. Extend `mcp-transport.test.ts` and `mcp-connector.test.ts` using their existing
   remote and stdio fixtures. Capture initialize requests, including fallback and
   reconnect, and exercise unchanged catalog routing and saved credentials.
4. Add the full mapping, staged-path qualification, old-name-only admission risk
   and coexistence/rollback prerequisite to `docs/integrations.md`. State that
   implementation does not update external server policy. Include the negative
   named-policy case; a constructor assertion alone is insufficient.

## Direct remote clients

In a second small PR, update only the MCP names in `remote-mcp.ts` and
`serenity-client.ts`. Extend `remote-mcp.test.ts` and `serenity-client.test.ts`
through their actual initialization routes. Cover discovery, tool execution,
public/private/loopback transport decisions and existing cleanup/security cases.
Retain an honest per-path account in the integration migration note.

## Authorization probe and computer gateway

Use separate small PRs for the `mcp-oauth.ts` probe and `wuying-sandbox.ts` gateway
name. Extend their existing suites with the corresponding test flows. The OAuth
case must distinguish the MCP name from registration metadata and preserve the
existing token/registration and authorization-correlation assertions. For Wuying,
exercise the actual gateway client with a deterministic fake MCP endpoint; the
existing provider fake alone does not prove initialization. Keep profile paths,
computer lifecycle and caller ownership untouched. Update the migration note's
per-path qualification with each slice.

For each PR, run the affected existing suites, adapter typecheck and scoped lint,
reader guard, document-link and whitespace checks. Run any existing PostgreSQL
contracts directly affected by a changed persistence or authorization call path;
do not infer those paths changed from a name literal alone. Compare the candidate
with the base and verify that no SDK, shared test runner, schema, lock file or
other identity changed. Bind evidence to the exact head and check current main
before publication. Keep live endpoint-policy and actual Windows acceptance
unqualified when absent; they are separate from deterministic handshake evidence.
