# Inlet source: Affinity

Reads the lists, list entries, people, organizations, opportunities and notes of an [Affinity](https://www.affinity.co/) relationship CRM account into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Affinity's API documentation, in the shape it documents. This source has **not been run against a real Affinity account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-affinity-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Affinity**, and fill in the form.

## Signing in

**API key**: in Affinity, **Settings → Manage Apps → Generate an API key**. It is sent as HTTP basic sign-in with an empty user name, as Affinity's v1 API asks. It reads what the key's user can see.

**Test source** asks who the key belongs to. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An Affinity API key: Settings → Manage Apps → Generate an API key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `lists` | `id` |  | Every list |
| `list_entries` | `id` |  | The entries of every list, with the person, organization or opportunity they point to |
| `persons` | `id` |  | Every person |
| `organizations` | `id` |  | Every organization |
| `opportunities` | `id` |  | Every opportunity |
| `notes` | `id` |  | Every note |

The streams are read whole on each sync (500 at a time); pick full refresh with overwrite, or append with dedupe on the key.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
