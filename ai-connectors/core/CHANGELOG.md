# Changelog

## 0.7.0

- A connector can start a program on this computer (`"server": { "command": … }`), such as Playwright, and Studio asks before its changes as it does for hosted servers. Programs are also found where Studio, started from the Dock or a menu, does not look by itself, such as Homebrew's folder.
- The browser sign-in also works with servers of the first MCP specification, such as ThoughtSpot's.

## 0.6.1

- Tools with fixed choices that are not text, such as n8n's agent settings, no longer stop the chat with Gemini models.

## 0.6.0

- Where the address is a setting, it can be a server on this computer (`http://localhost:<port>/…`), which needs no sign-in.
- Tools with a list that does not say what is in it, such as Grafana's `update_dashboard`, no longer stop the chat with Gemini models.

## 0.5.0

- The AI connectors page shows each connector's logo.

## 0.4.0

- A sign-in can be optional (`"signInOptional": true`), for services that also work without an account, such as Hugging Face.
- The server can be one of an app on this computer (`http://127.0.0.1:<port>/…`), such as Figma's desktop app.

## 0.3.0

- Browser sign-in also where an app cannot register itself, such as GitHub and Google: with the client ID of the user's own app, by a short code or by coming back from the browser, on a port that is always the same where the service needs that.
- Asks for the permissions the server names, so a sign-in can also write.
- A pasted token can stand next to the sign-in.
- Tools whose settings may be a list or nothing, such as Metabase's, now work with Gemini models too.
- Checks a key also with servers that greet everyone and look at the key only later, as Google's do.

## 0.2.0

- The address of a hosted server can be a setting, for services with one per region or customer. A new address forgets the saved keys and sign-in, so they never go to another server.
- A header whose setting is not filled in is left out, so a key can be optional.
- Browser sign-in for hosted servers (`"signIn": true`): no key to copy. The tokens are kept in Studio's keystore and renewed by themselves.

## 0.1.0

- First version: one AI connectors page in Settings and `registerConnector(definition, { baseDir })`, with settings of type `text`, `secret` (Studio's keystore) and `folders`.
- Runs hosted MCP servers (`server.url`) and servers a connector ships (`server.script`, on Studio's own Node) or starts (`server.command`).
- Asks in the chat before a hosted server's tool changes something, except in Autopilot.
