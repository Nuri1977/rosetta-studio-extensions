# Inlet source: Affise

Reads the offers, the partners (affiliates) and the conversions of an [Affise](https://affise.com/) performance marketing network into a warehouse, through its admin API (3.0).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Affise's API documentation, in the shape it documents. This source has **not been run against a real Affise account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-affise-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Affise**, and fill in the form.

## Signing in

**API domain**: your network's API address, such as `api-acme.affise.com`. **API key**: in Affise, open your profile and copy the API key (an admin user's key reads partners). It is sent in the `API-Key` header.

**Test source** asks for one offer. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API domain | required | The API address of your network, as shown in Affise (Settings, Tracking domains or the API page): api-acme.affise.com. |
| API key | required | Kept in Studio's keystore. An admin API key from Affise (your profile, API key). Sent in the API-Key header. |
| Start date | none | Read conversions from this day (YYYY-MM-DD). Empty for 30 days back. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `offers` | `id` |  | Offers, with status, privacy, payouts and caps |
| `partners` | `id` |  | Partners (affiliates), with status, manager and balance |
| `conversions` | `id` | `created_at` | Conversions: status, offer, partner, goal, payout, revenue and sub ids |

Affise gives times in the network's time zone without a zone mark, so `created_at` and `updated_at` are kept as text as given. Conversions are read by day from the start date; each sync reads the day before the newest conversion again, so status changes made within a day are picked up.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
