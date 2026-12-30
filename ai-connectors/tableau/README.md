# Tableau for Rosetta Studio

Lets Studio's AI assistant look into Tableau in every chat: find workbooks, views, data sources and flows, and ask questions about their data. It includes [Tableau's official MCP server](https://github.com/tableau/tableau-mcp) 8.2.4, so there is nothing else to install. It works with Tableau Cloud and Tableau Server, and sees what you may see.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core)), then `rosetta-studio.tableau-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. In Tableau, make a [personal access token](https://help.tableau.com/current/pro/desktop/en-us/useracct.htm#create-and-revoke-personal-access-tokens) under **My Account Settings → Personal Access Tokens**.
3. **Settings → AI connectors**: under Tableau, fill in the address, the site, the name of the token and the token, press **Save** and switch it on.
4. **Settings → AI Settings → MCP Servers**, press **Connect** next to Tableau. Studio does not connect MCP servers by itself, so do this again after a restart.
5. Ask in any chat, for example: *Use the Tableau tools to find the workbooks about sales.*

## What it can do

18 tools: search and list workbooks, views, custom views, data sources, projects and flows, look into one, get a view as data or as an image, and query a data source. All of them only read, so nothing is asked first. The server also has tools that change or delete things; they are left out here, because Studio does not ask before the tools of an included server.

## Your data

- The token is kept in the system's keystore. **Remove key** deletes it on this computer. Tableau ends a token that is not used for 15 days.
- The server runs on your computer and talks to your Tableau. Its reports about usage to Tableau are switched off.
- A wrong address or token shows only when you press **Connect**, as a server that does not start.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Tableau may contain text meant to mislead the assistant.

## Tested

- Unit tests: the definition, and the included server starts against a stand-in for Tableau and lists these 18 tools, all marked as only reading.
- In the Rosetta Studio 2.0.0 desktop app on Linux, against the same stand-in: switched on, connected, and its tools listed. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Tableau**: the token and what the tools find.

The licenses of the included server and its parts are in [`server/THIRD_PARTY_LICENSES.txt`](server/THIRD_PARTY_LICENSES.txt); `tools/build.mjs` makes the files again.

## Logo

`assets/logo.svg` is the Tableau logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Salesforce's trademark and is used only to name the connector.
