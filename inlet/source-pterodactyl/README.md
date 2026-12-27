# Inlet source: Pterodactyl

Reads the users, servers, nodes, allocations, locations and nests of a [Pterodactyl](https://pterodactyl.io) game server panel into a warehouse, through its Application API (`/api/application`). The panel runs on your own servers, so the address is yours to give. Panels built on the same API, such as Pelican, may work too, but this source was written against Pterodactyl's.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Pterodactyl's API documentation, in the shape it documents. This source has **not been run against a real Pterodactyl account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-pterodactyl-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Pterodactyl**, and fill in the form.

## Signing in

**Panel address**: your panel's address, such as `https://panel.example.com`. Studio must be able to reach it.

**Application API key**: as an admin, open **Admin → Application API → Create New**, give the key **Read** on Users, Servers, Nodes, Allocations, Locations and Nests, and paste it (it starts `ptla_`). It is sent as a Bearer token. A client key (`ptlc_`) will not work.

**Test source** counts the locations. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Panel address | required | The address of your Pterodactyl panel, such as https://panel.example.com. |
| Application API key | required | Kept in Studio's keystore. An Application API key (starts ptla_), made under Admin, Application API, with Read on users, servers, nodes, allocations, locations and nests. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `id` |  | Panel users |
| `servers` | `id` |  | Servers with their limits, owner, node and egg |
| `nodes` | `id` |  | Nodes with their capacity and the resources already allocated |
| `allocations` | `id` |  | The IP and port allocations of each node |
| `locations` | `id` |  | Locations |
| `nests` | `id` |  | Nests (groups of eggs) |

The Application API pages with `page` and `per_page`, 100 at a time, and answers each item under `attributes`. It has no changed-since filter, so each stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
