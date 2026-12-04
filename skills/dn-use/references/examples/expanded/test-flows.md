# Test flows: MCP client names

<!-- Local copy: references outside the sample are rendered as text. -->

- Author: repository contributors
- Status: draft
- Issue: #127
- Upstream: [intent](intent.md); [spec](spec.md)

Use the existing deterministic transport/adapter fixtures and official SDK. No
live provider, OAuth sign-in, new runner or product UI is required for these tests.
Capture actual initialization requests, rather than only constructor arguments.

1. **Shared and configured sessions.** Connect the default session and a configured
   connector with a fake slug. Observe the specified names, unchanged version and
   capabilities, then list/call a fixture tool. An explicit custom session name
   and version remain exact. Exercise both supported remote transports and the
   existing stdio route; configured connection records and tool routes agree.
2. **Replacement client.** Trigger the existing eligible HTTP-to-SSE fallback and
   a supported reconnect. Inspect each initialization: replacements retain the
   new name and existing options. Original failure classification, attempt budget,
   cancellation and cleanup assertions still pass. No fallback is added for a
   name-policy rejection.
3. **Direct clients.** Through remote discovery/execution and Serenity public,
   private-network and loopback paths, observe `societas` at initialization and
   unchanged tool results. Retain the existing destination, redirect, token
   redaction, response-bound and session-termination cases.
4. **OAuth probe.** Begin the existing remote authorization flow against its fake
   endpoint. Observe `societas-oauth` in the MCP request. Verify the same browser
   authorization handoff and stored OAuth registration/tokens, scopes and
   correlation; no extra registration or grant results from the rename. Include
   the existing already-authorized, discovery-failure and cleanup paths.
5. **Computer gateway.** Exercise the Wuying adapter's real MCP gateway client
   through the existing fake gateway. Observe `societas-wuying`, the same tools,
   results, credential destination and reconnect/close behavior. Computer IDs,
   user-profile paths and files remain unchanged. A provider fake that bypasses
   initialization cannot qualify this handshake.
6. **Named policy and rollback.** A fake endpoint admitting the new name accepts
   the candidate. An old-name-only endpoint rejects it through the existing
   failure path, without an old-name retry or usable partially installed record.
   Existing transport retries may run only under their original conditions.
   Exercise old and candidate clients against a fixture admitting both names;
   both retain the same saved connection/credential contract. Compare source and
   requests to show that only the names and documented operator note changed.

Record which path each PR proves; partial delivery cannot qualify other paths.
If an operator later claims real endpoint-policy readiness, inspect the actual
admitted names and connection result under that operator's authority. Fixture
tests do not establish remote policy readiness or a real Windows session.
