# Inlet source: Zettle

Reads the purchases, products, product categories and account transactions of a [Zettle by PayPal](https://www.zettle.com/) account into a warehouse, through its Purchase, Product Library and Finance APIs.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Zettle's API documentation, in the shape it documents. This source has **not been run against a real Zettle account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-zettle-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Zettle**, and fill in the form.

## Signing in

**Client ID and API key**: in Zettle, open **Integrations**, then **API keys**, and make a key with the READ:PURCHASE, READ:PRODUCT and READ:FINANCE scopes. Zettle shows the client ID with it. The key is traded at oauth.zettle.com for an access token, which is renewed when it runs out.

**Test source** reads the product categories. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Client ID | required | The client ID shown when the API key was made (Zettle, Integrations, API keys). |
| API key | required | Kept in Studio's keystore. A self-generated API key with the READ:PURCHASE, READ:PRODUCT and READ:FINANCE scopes. Traded for an access token at oauth.zettle.com. |
| Start date | none | Read purchases and transactions from this time on (ISO, like 2025-01-01T00:00:00Z). Empty reads the last 90 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `purchases` | `purchase_uuid` | `timestamp` | Purchases with amounts in minor units, VAT, seller, refunds, products and payments |
| `products` | `uuid` |  | Products in the library with category and variants |
| `categories` | `uuid` |  | Product categories |
| `account_transactions` | `originating_transaction_uuid`, `originator_transaction_type`, `timestamp` | `timestamp` | Money in and out of the liquid account (card payments, payouts, fees), amounts in minor units |

Without a start date the first sync reads the last 90 days. `purchases` then reads only new purchases, going back an hour, and `account_transactions` going back a day; products and categories are read whole.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
