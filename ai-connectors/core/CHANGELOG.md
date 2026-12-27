# Changelog

## 0.1.0

- First version: one AI connectors page in Settings and `registerConnector(definition, { baseDir })`, with settings of type `text`, `secret` (Studio's keystore) and `folders`.
- Runs hosted MCP servers (`server.url`) and servers a connector ships (`server.script`, on Studio's own Node) or starts (`server.command`).
- Asks in the chat before a hosted server's tool changes something, except in Autopilot.
