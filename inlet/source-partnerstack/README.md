# Inlet source: PartnerStack

Reads the partnerships, customers, transactions, rewards, deals and groups of a [PartnerStack](https://partnerstack.com) partner program into a warehouse, through PartnerStack's Vendor API v2. It only reads: it never adds a partner, records a transaction or pays a reward.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from PartnerStack's API documentation, in the shape it documents. This source has **not been run against a real PartnerStack account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-partnerstack-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → PartnerStack**, and fill in the form.

## Signing in

**Public key** and **secret key**: the vendor key pair from **Settings → Integrations → PartnerStack API Keys**, sent as basic sign-in (public key as user, secret key as password). If you have a single API key instead, leave **Public key** empty and put the key in **Secret key**; it is then sent as a bearer token.

**Test source** reads one group. The secret key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Public key | none | Your vendor public key, from Settings → Integrations → PartnerStack API Keys. Leave empty when the secret is a single API key, which is then sent as a bearer token. |
| Secret key | required | Kept in Studio's keystore. The secret key that goes with the public key, or a single API key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `partnerships` | `key` |  | Every partnership, archived ones too, with its group and tags |
| `customers` | `key` |  | Customers referred by partners |
| `transactions` | `key` |  | Customer transactions, with amounts in cents |
| `rewards` | `key` |  | Partner rewards, with their status and the transaction behind them |
| `deals` | `key` |  | Deals registered by partners |
| `groups` | `key` |  | Partner groups |

Every stream is read whole on each sync. PartnerStack gives times as Unix milliseconds; they are written as times with a time zone. Amounts stay in cents, as the API gives them.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
