# Telemetry: MCP client names

<!-- Local copy: references outside the sample are rendered as text. -->

- Author: repository contributors
- Status: draft
- Issue: #127
- Upstream: [intent](intent.md); [spec](spec.md); [test flows](test-flows.md)

Reuse existing connection, authorization and tool error reporting. A fixed
handshake-name change needs no new event, metric, logger or background probe.

Validation receipts identify the exact source revision, constructor path, observed
initialization name, existing transport/security checks and remaining acceptance.
Use fake endpoint and slug values. Record success/failure categories, never raw
handshakes, endpoint addresses, configured slugs, credentials, OAuth material,
tool content, personal identifiers or provider responses in public evidence.

External audit systems may group new sessions under a new name. Document that
effect without duplicate connections or legacy emission to preserve a dashboard.
