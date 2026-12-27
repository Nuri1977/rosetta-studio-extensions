# Inlet source: Fakturownia

Reads the invoices, clients, products and payments of a [Fakturownia](https://fakturownia.pl) account into a warehouse, through Fakturownia's JSON API. It only reads: it never issues, sends or deletes an invoice.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Fakturownia's API documentation, in the shape it documents. This source has **not been run against a real Fakturownia account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-fakturownia-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Fakturownia**, and fill in the form.

## Signing in

**Account**: the first part of your address, such as `mycompany` for mycompany.fakturownia.pl. **API token**: the API authorization code from **Settings → Account settings → Integration**. It is sent as the `api_token` query parameter, as the API asks.

**Test source** reads one client. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Account | required | The first part of your Fakturownia address: for mycompany.fakturownia.pl, enter mycompany. |
| API token | required | Kept in Studio's keystore. The API authorization code from Settings → Account settings → Integration. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `invoices` | `id` |  | Every invoice, receipt and other document, of every period, with its totals |
| `clients` | `id` |  | Every client (buyer) |
| `products` | `id` |  | Every product and service |
| `payments` | `id` |  | Every payment, with the invoice it pays |

Every stream is read whole on each sync, so a paid or changed invoice shows its new state. Amounts come as text from the API and are stored as numbers.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
