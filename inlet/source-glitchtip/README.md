# Inlet source: GlitchTip

Reads the projects, issues, teams, members, releases and uptime monitors of a [GlitchTip](https://glitchtip.com) organization into a warehouse, through GlitchTip's API (`/api/0`). It works with the hosted service at app.glitchtip.com and with GlitchTip that you run yourself.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from GlitchTip's API documentation, in the shape it documents. This source has **not been run against a real GlitchTip account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-glitchtip-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → GlitchTip**, and fill in the form.

## Signing in

**GlitchTip address**: `https://app.glitchtip.com` for the hosted service, or the address of your own GlitchTip.

**Auth token**: in GlitchTip, **Profile** → **Auth Tokens** → **Create New Token**, with the `org:read`, `project:read`, `team:read`, `member:read` and `event:read` scopes. It is sent as a Bearer token.

**Organization slug**: the part after the address in your organization's links, such as `acme` in `https://app.glitchtip.com/acme/issues`.

**Test source** reads the organization. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| GlitchTip address | `https://app.glitchtip.com` | https://app.glitchtip.com for the hosted service, or the address of your own GlitchTip. |
| Auth token | required | Kept in Studio's keystore. In GlitchTip, Profile → Auth Tokens → Create New Token, with the org:read, project:read, team:read, member:read and event:read scopes. |
| Organization slug | required | The part after the address in your organization's links, such as acme in https://app.glitchtip.com/acme/issues. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Projects, with their team slugs |
| `issues` | `id` |  | Every issue, resolved or not, with its counts and when it was first and last seen |
| `teams` | `id` |  | Teams, with member counts and project slugs |
| `members` | `id` |  | Organization members and their roles |
| `releases` | `version` |  | Releases, keyed by version |
| `monitors` | `id` |  | Uptime monitors and whether they are up |

Every stream is read whole on each sync, following the `Link` header from page to page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
