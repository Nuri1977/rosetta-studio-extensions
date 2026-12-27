# Inlet source: Bugzilla

Reads the bugs, products and components of a [Bugzilla](https://www.bugzilla.org) server (5.0 or later) into a warehouse, through its REST API (`<your Bugzilla>/rest`). Comments, history and attachments are not read.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Bugzilla's API documentation, in the shape it documents. This source has **not been run against a real Bugzilla account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bugzilla-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Bugzilla**, and fill in the form.

## Signing in

1. **Bugzilla address**: the address you open Bugzilla at, such as `https://bugzilla.example.com`.
2. **API key** (optional): in Bugzilla, **Preferences → API Keys**. It is sent in the `X-BUGZILLA-API-KEY` header. Without one, only public bugs are read.

**Test source** reads your own user, or the server version without a key. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Bugzilla address | required | The address you open Bugzilla at, such as https://bugzilla.example.com. Needs Bugzilla 5.0 or later with the REST API. |
| API key | none | Kept in Studio's keystore. In Bugzilla, Preferences → API Keys → Generate a new API key. Leave empty to read only public bugs. |
| Products | none | Read only the bugs of these products, separated by commas. Leave empty for every product you can see. |
| Start date | none | The first sync reads bugs changed on or after this day. Leave empty to read them all (a large public Bugzilla holds many). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `bugs` | `id` | `last_change_time` | 500 a page, ordered by bug number |
| `products` | `id` |  | Products you can see, with versions and milestones |
| `components` | `id` |  | Components of each product |

Bugs are read with `last_change_time`, so a later sync reads only bugs changed since the last one (the newest one comes again, since the filter includes it). A large public Bugzilla holds hundreds of thousands of bugs, so set a start date or name products. Products and components are read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
