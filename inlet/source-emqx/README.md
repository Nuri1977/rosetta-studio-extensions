# Inlet source: EMQX

Reads the nodes, connected clients, subscriptions, topics, rules and alarms of an [EMQX](https://www.emqx.com/) MQTT broker into a warehouse, through EMQX 5's REST API (`/api/v5`). It reads the broker's state, never the messages that pass through it.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from EMQX's API documentation, in the shape it documents. This source has **not been run against a real EMQX account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-emqx-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → EMQX**, and fill in the form.

## Signing in

**Dashboard address**: the address of the dashboard and REST API, port 18083 by default, such as `https://emqx.example.com:18083`; on EMQX Cloud, the deployment's REST API address. Studio must be able to reach it.

**API key** and **secret key**: made under **System → API Keys** in the dashboard, sent as basic sign-in. A key with the Viewer role is enough on EMQX Enterprise.

**Test source** names the EMQX version and counts the nodes. The secret key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Dashboard address | required | The address of the EMQX dashboard and REST API (port 18083 by default), such as https://emqx.example.com:18083. On EMQX Cloud, the deployment's REST API address. |
| API key | required | An API key made under System, API Keys in the dashboard. |
| Secret key | required | Kept in Studio's keystore. The secret key shown once when the API key is made. |
| Read alarms | `true` | Reads the alarms that are active now. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `nodes` | `node` |  | One row per cluster node, with its connections and memory |
| `clients` | `clientid` |  | Clients known to the broker now, 100 at a time |
| `subscriptions` | `clientid`, `topic` |  | Each client's topic subscriptions |
| `topics` | `topic`, `node` |  | Topics with routes, per node |
| `rules` | `id` |  | Rule engine rules, with their SQL and actions |
| `alarms` | `node`, `name`, `activate_at` |  | Alarms that are active now (with Read alarms on) |

Every stream is read whole on each sync; none has a cursor. Clients, subscriptions and topics are what the broker holds at the moment of the sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
