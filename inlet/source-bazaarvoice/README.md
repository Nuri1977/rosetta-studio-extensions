# Inlet source: Bazaarvoice

Reads the reviews, questions, answers and products of a [Bazaarvoice](https://www.bazaarvoice.com/) client into a warehouse, through the Conversations API (version 5.4).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Bazaarvoice's API documentation, in the shape it documents. This source has **not been run against a real Bazaarvoice account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bazaarvoice-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Bazaarvoice**, and fill in the form.

## Signing in

**Conversations API key**: get a passkey for the Conversations API from the Bazaarvoice developer portal, and pick **staging** as the environment for a staging key. It is sent as the `passkey` parameter.

**Test source** asks for one product. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Conversations API key | required | Kept in Studio's keystore. A Conversations API passkey from the Bazaarvoice developer portal, for the environment below. Sent as the passkey parameter. |
| Environment | `production` | production, or staging for a staging key. |
| Start date | none | Read reviews, questions and answers changed since this day (YYYY-MM-DD). Empty for one year back. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `reviews` | `id` | `last_modification_time` | Reviews: rating, title, text, moderation status, feedback counts and secondary ratings |
| `questions` | `id` | `last_modification_time` | Questions about products, with answer counts |
| `answers` | `id` | `last_modification_time` | Answers to questions, brand answers marked |
| `products` | `id` |  | Products, with brand, category, page and review statistics |

The Conversations API shows the content a display key may see, usually approved content only. Reviews, questions and answers are read by when they last changed, oldest first; products are read whole each sync. hooks.js turns an error that the API answers with HTTP 200 into an error.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
