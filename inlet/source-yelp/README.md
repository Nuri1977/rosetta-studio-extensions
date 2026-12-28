# Inlet source: Yelp Places

Reads local business data from the [Yelp Places API](https://docs.developer.yelp.com/) (Yelp Fusion) into a warehouse: the businesses that match a search near a location (rating, review count, price, categories, address, coordinates), the newest review excerpts of each, and Yelp's business categories.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Yelp's API documentation, in the shape it documents. This source has **not been run against a real Yelp account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-yelp-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Yelp Places**, and fill in the form.

## Signing in

The **API key** of an app on the Yelp developer site, sent as a bearer token. Yelp's API plans decide how many calls a day the key gets and whether review excerpts are included.

**Test source** runs the search once.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. The API key of an app on the Yelp developer site (Manage App). |
| Location | required | Where to search: a city, address or postal code, such as "Skopje" or "10001". |
| Search term | none | Words the businesses must match, such as coffee or plumbers. Empty matches every business. |
| Categories | none | Only these category aliases, separated by commas, such as restaurants,bars (see the categories stream). |
| Locale | `en_US` | The language and country of the answers, such as en_US or de_DE. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `businesses` | `id` |  | One row per business that matches, best match first, with category aliases as JSON |
| `reviews` | `id` |  | One row per review excerpt (up to the newest few per business, as Yelp allows) |
| `categories` | `alias` |  | One row per business category |

Every stream is a full refresh. Yelp gives at most 240 businesses per search, so narrow it with a term or categories; the reviews stream sends one request per business. Yelp's terms limit how long you may keep its data, so check them before keeping a history.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
