# Inlet source: KnowBe4

Reads the users, groups, phishing campaigns and security tests, training campaigns, training enrollments and store purchases of a [KnowBe4](https://www.knowbe4.com) security awareness account into a warehouse, through the KnowBe4 Reporting API (`https://<region>.api.knowbe4.com/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from KnowBe4's API documentation, in the shape it documents. This source has **not been run against a real KnowBe4 account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-knowbe4-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → KnowBe4**, and fill in the form.

## Signing in

**Reporting API key**: in the KnowBe4 console, **Account Settings → Account Integrations → API**. An admin ticks **Enable Reporting API Access** and copies the secure token. It is sent as `Authorization: Bearer <key>`. The Reporting API comes with the Platinum and Diamond levels.

**Region**: the start of your console address: `us` (training.knowbe4.com), `eu`, `ca`, `uk` or `de`.

**Test source** reads the account. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Reporting API key | required | Kept in Studio's keystore. In the KnowBe4 console, Account Settings → Account Integrations → API → Reporting API. An admin turns the Reporting API on and copies the secure token. |
| Region | required | Where your account is hosted: the start of your console address (us, eu, ca, uk or de). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `id` |  | Users with risk score and phish-prone percentage |
| `groups` | `id` |  | Groups, smart groups and their member counts |
| `phishing_campaigns` | `campaign_id` |  | Phishing campaigns |
| `phishing_security_tests` | `pst_id` |  | Each run of a phishing campaign, with delivered, clicked and reported counts |
| `training_campaigns` | `campaign_id` |  | Training campaigns and their completion |
| `training_enrollments` | `enrollment_id` |  | Each user's enrollment in a training module, with its status and time spent |
| `store_purchases` | `store_purchase_id` |  | Training content bought from the ModStore |

Every stream is read whole on each sync, 500 at a time with `page` and `per_page`. The Reporting API allows few calls (4 a second, and a daily limit tied to your seats), and the core waits when it says to.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
