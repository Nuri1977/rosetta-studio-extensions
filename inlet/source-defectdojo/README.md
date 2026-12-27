# Inlet source: DefectDojo

Reads the product types, products, engagements, tests, findings, endpoints and users of a [DefectDojo](https://defectdojo.com) vulnerability management server into a warehouse, through its API v2 (`/api/v2`). DefectDojo runs on your own server (or DefectDojo's cloud), so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from DefectDojo's API documentation, in the shape it documents. This source has **not been run against a real DefectDojo account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-defectdojo-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → DefectDojo**, and fill in the form.

## Signing in

**DefectDojo address**: the address of your server, such as `https://defectdojo.example.com`.

**API key**: in DefectDojo, open the menu under your name → **API v2 Key**. It is sent as `Authorization: Token …` and kept in Studio's keystore. The key sees what its user sees.

**Test source** reads the first product.

## Settings

| Field | Default | Notes |
|---|---|---|
| DefectDojo address | required | The address of your DefectDojo server, such as https://defectdojo.example.com. |
| API key | required | Kept in Studio's keystore. Your API v2 key, from the menu under your name → API v2 Key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `product_types` | `id` |  | Product types |
| `products` | `id` |  | Products, with their owners and finding counts |
| `engagements` | `id` |  | Engagements (a round of testing on a product) |
| `tests` | `id` |  | Tests inside engagements |
| `findings` | `id` |  | Every finding, with its severity, status flags and tool IDs |
| `endpoints` | `id` |  | Hosts and URLs that findings were found on |
| `users` | `id` |  | Users the key may see |

DefectDojo's API v2 has no change filter on every list, so every stream is read whole on each sync. On a big server the findings stream takes the longest.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
