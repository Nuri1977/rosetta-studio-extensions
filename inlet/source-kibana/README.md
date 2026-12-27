# Inlet source: Kibana

Reads the spaces, dashboards, visualizations, data views, alerting rules and connectors of a [Kibana](https://www.elastic.co/kibana) instance into a warehouse, through Kibana's REST API. It is an inventory of what is set up in Kibana; it never reads connector secrets.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Elastic's API documentation, in the shape it documents. This source has **not been run against a real Elastic account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-kibana-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Kibana**, and fill in the form.

## Signing in

**Kibana address**: the address of Kibana or of Elastic Cloud's Kibana endpoint, such as `https://my-deployment.kb.eu-west-1.aws.elastic.cloud`. Studio must be able to reach it.

**API key**: an encoded API key (sent as `Authorization: ApiKey …`) with read access to the Kibana features you want. Without a key, a **user name** and **password** are sent as basic sign-in.

**Space**: the space ID to read, such as `marketing`; leave it empty for the default space. Spaces themselves are always listed whole.

**Test source** names the Kibana version. The key and password are kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Kibana address | required | The address of Kibana, such as https://my-deployment.kb.eu-west-1.aws.elastic.cloud or http://localhost:5601. |
| API key | none | Kept in Studio's keystore. An encoded API key. Leave empty to sign in with a user name and password instead. |
| User name | none | Used only when API key is empty. |
| Password | none | Kept in Studio's keystore. Used only when API key is empty. |
| Space | none | The ID of the space to read dashboards, visualizations, data views, rules and connectors from, such as marketing. Leave empty for the default space. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `spaces` | `id` |  | Every space the user can see |
| `dashboards` | `id` |  | Dashboards of the space, 100 at a time |
| `visualizations` | `id` |  | Saved visualizations of the space, with their type |
| `data_views` | `id` |  | Data views (index patterns) of the space |
| `alerting_rules` | `id` |  | Alerting rules of the space, with their last run |
| `connectors` | `id` |  | Connectors of the space and how many rules use them |

Every stream is read whole on each sync; none has a cursor.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
