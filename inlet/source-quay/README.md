# Inlet source: Quay

Reads the repositories, active tags, members, teams, robot accounts and usage logs of one [Quay](https://quay.io) organization into a warehouse, through the Quay API (`/api/v1`). It works with quay.io and with your own Red Hat Quay registry.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Quay's API documentation, in the shape it documents. This source has **not been run against a real Quay account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-quay-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Quay**, and fill in the form.

## Signing in

**Quay address**: `https://quay.io`, or the address of your own registry.

**Organization**: the organization's name as it shows in its address.

**OAuth access token**: in the organization, **Applications** → **Create New Application**, open it → **Generate Token**, and tick **Administer Organization**, **View all visible repositories** and **Read User Information**.

**Logs since** (optional): where the first sync starts reading usage logs.

**Test source** reads the organization. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Quay address | `https://quay.io` | https://quay.io, or the address of your own Red Hat Quay registry. |
| Organization | required | The organization to read, as it shows in its address (quay.io/organization/<name>). |
| OAuth access token | required | Kept in Studio's keystore. In the organization, Applications → Create New Application → Generate Token, with the scopes Administer Organization, View all visible repositories and Read User Information. |
| Logs since | none | The first sync reads usage logs from this date (YYYY-MM-DD); later syncs read only new ones. Empty means the last 30 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `repositories` | `name` |  | Repositories of the organization, with popularity and last change |
| `tags` | `repository`, `name` |  | Active tags of each repository, with digest, size and when they were pushed |
| `members` | `name` |  | Members of the organization and their teams |
| `teams` | `name` |  | Teams with their role and member and repository counts |
| `robots` | `name` |  | Robot accounts with when they were made and last used |
| `logs` | `` | `datetime` | Usage logs (pushes, pulls, permission changes); later syncs read only new ones |

Except for the usage logs, the API has no changed-since filter, so the other streams are read whole on each sync. Usage logs have no id of their own, so they are appended, and the entries at the time of the last one read are read again on the next sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
