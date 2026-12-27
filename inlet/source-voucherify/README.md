# Inlet source: Voucherify

Reads the campaigns, vouchers, customers, redemptions, orders and products of a [Voucherify](https://www.voucherify.io) promotions and loyalty project into a warehouse, through the Voucherify API (`https://api.voucherify.io/v1`, or the `us1` and `as1` clusters).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Voucherify's API documentation, in the shape it documents. This source has **not been run against a real Voucherify account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-voucherify-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Voucherify**, and fill in the form.

## Signing in

**Application ID** and **Secret key**: in Voucherify, **Project settings → Application keys**. They are sent in the `X-App-Id` and `X-App-Token` headers. A read-only key is enough.

**Region**: `eu` (`api.voucherify.io`), `us` (`us1.api.voucherify.io`) or `asia` (`as1.api.voucherify.io`), as **Project settings → General → API endpoint** shows.

**Test source** reads the first campaign. The secret key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Application ID | required | In Voucherify, Project settings → Application keys → Application ID. |
| Secret key | required | Kept in Studio's keystore. The secret key beside the Application ID. A read-only key is enough. |
| Region | required | Where your project is hosted, as Project settings → General → API endpoint shows: eu (api.voucherify.io), us (us1) or asia (as1). |
| Start date | none | Read redemptions made on or after this day. Leave empty to read them all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `campaigns` | `id` |  | Discount, gift, loyalty, referral and promotion campaigns |
| `vouchers` | `id` |  | Vouchers and codes, with how often each was redeemed |
| `customers` | `id` |  | Customers, with their redemption and loyalty summary as JSON |
| `redemptions` | `id` | `date` | Redemptions and rollbacks, with result, voucher and order |
| `orders` | `id` |  | Orders sent to Voucherify, with amounts in the smallest currency unit |
| `products` | `id` |  | Products |

Every stream is read 100 at a time with `limit` and `page`. Redemptions are read from **Start date** the first time, then from the last one seen, with `created_at[after]`; the other streams are read whole on each sync. Amounts are in the smallest currency unit (cents), as the API gives them.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
