# Inlet source: Feefo

Reads the public service (merchant) and product reviews of a [Feefo](https://www.feefo.com/) merchant into a warehouse, through Feefo's Reviews API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Feefo's API documentation, in the shape it documents. This source has **not been run against a real Feefo account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-feefo-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Feefo**, and fill in the form.

## Signing in

**No sign-in.** The Reviews API gives the public part of each review (title, text, rating, the customer's display name) for a merchant identifier. Fields Feefo keeps private, such as customer emails and order references, are not read.

**Test source** reads one review of the merchant.

## Settings

| Field | Default | Notes |
|---|---|---|
| Merchant identifier | required | The merchant identifier Feefo gave the account, as in your Feefo review page address (feefo.com/en-GB/reviews/<identifier>). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `service_reviews` | `id` |  | One row per merchant (service) review, with its rating (1 to 5), the customer's display name and the reply thread |
| `product_reviews` | `id` |  | One row per product review, with the product's SKU and title, its rating and attribute ratings, and the service review it came with |

Each answer holds reviews that can have a service part, product parts, or both; the source splits them into two tables. Both are read whole on every sync (since_period all), 100 reviews a page, newest change first.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
