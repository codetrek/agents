# Intent: MCP client names

<!-- Local copy: references outside the sample are rendered as text. -->

- Author: repository contributors
- Status: draft
- Issue: #127
- Upstream: Retained names in the earlier internal naming migration (summarized below)

New MCP connections still identify this application as `rakazo`. Use Societas
names in the application's initialization handshake, including connector,
discovery, authorization-probe and computer-gateway paths.

The earlier migration retained these names because external servers may admit or
audit clients by name. This proposal explicitly covers that protocol boundary.
It does not authorize edits to another server's policy or a deployment.

Keep existing connections, tools and OAuth grants usable wherever the endpoint
admits the new name. An endpoint restricted to the old name needs an operator
policy update before reconnecting. Leave OAuth registration metadata, persisted
catalog markers, package directories and the Codex originator to separate work.
