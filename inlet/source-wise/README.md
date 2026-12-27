# Inlet source: Wise

Reads the profiles, balances, transfers and recipients of a [Wise](https://wise.com) account into a warehouse, through the Wise Platform API. It only reads, with a read-only token, and leaves recipients' bank details out.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Wise's API documentation, in the shape it documents. This source has **not been run against a real Wise account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-wise-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Wise**, and fill in the form.

## Signing in

**API token**: in Wise, **Settings** → **Developer tools** → **API tokens** → **Add new token**, with **Read only** access. Personal tokens are offered to business accounts, and to personal accounts in some regions.

**Sandbox**: switch on to read the Wise sandbox instead of the live service.

**Transfers since** (optional): where the first sync starts. **Days read again**: a transfer's status can change after it is made, so each sync reads this many days before the last transfer again.

**Test source** reads the profiles. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. In Wise, Settings → Developer tools → API tokens → Add new token, with Read only access (business accounts; personal accounts in some regions). |
| Sandbox | `false` | Read the Wise sandbox (api.sandbox.transferwise.tech) instead of the live service. |
| Transfers since | none | The first sync reads transfers created from this date (YYYY-MM-DD). Empty means the last 365 days. |
| Days read again | `14` | Each sync reads this many days before the last transfer again, to pick up status changes. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `profiles` | `id` |  | Personal and business profiles of the account |
| `balances` | `id` |  | Balances (standard and jars) of each profile, with amounts in the balance's currency |
| `transfers` | `id` | `created` | Transfers of each profile, with status, amounts and rate; later syncs read only new ones and the days read again |
| `recipients` | `id` |  | Recipients of each profile (name, currency, country; no bank details) |

Profiles, balances and recipients are read whole on each sync. Balance statements are not read, since Wise asks for extra approval (strong customer authentication) for them in some regions.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
