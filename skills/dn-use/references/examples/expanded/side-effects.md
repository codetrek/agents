# Side effects: MCP client names

<!-- Local copy: references outside the sample are rendered as text. -->

- Author: repository contributors
- Status: draft
- Issue: #127
- Upstream: [intent](intent.md); [spec](spec.md); [test flows](test-flows.md)

- External services: MCP servers see the new initialization names. Name-based
  admission policies and audit queries may need an operator update. This work
  does not alter those policies or authorize a live connection.
- Database and storage: none. Keep OAuth registration material, grants, connector
  IDs, tool approvals, computer identities and files. No schema or data migration.
- Configuration, dependencies and host software: none. Preserve caller-provided
  names and existing SDK/runtime choices; add no name override or installation.
- Security: the handshake name grants no authority. Existing destination,
  credential, tenant, transport and approval boundaries continue to apply.
- Interface: no new product controls or copy. Existing errors handle a rejected
  connection; the integrations guide explains the operator prerequisite.
- Scope: OAuth registration names, the Codex originator, package/cache paths and
  persisted approval markers remain separate migrations.
