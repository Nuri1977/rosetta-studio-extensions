# Inlet source: pretix

Reads the events, orders and order positions (one row a ticket or add-on) of a [pretix](https://pretix.eu) organizer into a warehouse, through the pretix REST API (`<server>/api/v1`). It works with pretix Hosted and with your own pretix.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from pretix's API documentation, in the shape it documents. This source has **not been run against a real pretix account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-pretix-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → pretix**, and fill in the form.

## Signing in

1. **Organizer**: the organizer short form, as it appears in `pretix.eu/control/organizer/<organizer>/`.
2. **API token**: in pretix, **Organizer → Teams**, pick a team that can see the events and orders, then **API tokens → Add**. It is sent as `Authorization: Token …`.
3. **Server**: `https://pretix.eu` for pretix Hosted, or your own pretix's address.

**Test source** reads the organizer. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Organizer | required | The organizer short form, as in pretix.eu/control/organizer/<organizer>/. |
| API token | required | Kept in Studio's keystore. In pretix, Organizer → Teams → a team with access to the events → API tokens → Add. |
| Server | `https://pretix.eu` | https://pretix.eu for pretix Hosted, or the address of your own pretix. |
| Start date | none | The first sync reads orders changed on or after this day. Leave empty to read them all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `events` | `slug` |  | Every event of the organizer, 50 a page |
| `orders` | `event`, `code` | `last_modified` | Orders across all events, changed since the last sync (`modified_since`), with fees, payments and refunds as JSON |
| `order_positions` | `id` | `order_last_modified` | The positions inside those orders, keyed by position ID |

Orders and positions are read with `modified_since` and `ordering=last_modified`, so a later sync reads only orders that changed. Test mode orders are read too; `testmode` says which. Ticket secrets are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
