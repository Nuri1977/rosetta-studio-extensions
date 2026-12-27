# Inlet source: Easy!Appointments

Reads the appointments, unavailabilities, customers, services, service categories and providers of an [Easy!Appointments](https://easyappointments.org) installation into a warehouse, through its REST API (`/index.php/api/v1`). Easy!Appointments runs on your own server, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Easy!Appointments's API documentation, in the shape it documents. This source has **not been run against a real Easy!Appointments account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-easyappointments-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Easy!Appointments**, and fill in the form.

## Signing in

**Easy!Appointments address**: the address of your installation, such as `https://book.example.com`. The source adds `/index.php/api/v1`.

**API token**: in the backend, **Settings** → **Integrations** → **API**, set a token. It is sent as a Bearer token.

Without a token, give an **Admin username** and **Admin password**; they are sent with basic auth. The token and password are kept in Studio's keystore.

**Test source** reads one service.

## Settings

| Field | Default | Notes |
|---|---|---|
| Easy!Appointments address | required | The address of your Easy!Appointments installation, such as https://book.example.com. |
| API token | none | Kept in Studio's keystore. The API token from Settings → Integrations → API. Leave empty to sign in with an admin username and password instead. |
| Admin username | none | An admin user, when you do not use an API token. |
| Admin password | none | Kept in Studio's keystore. That admin's password. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `appointments` | `id` |  | Every appointment, with its service, provider and customer IDs |
| `unavailabilities` | `id` |  | Times when providers are not available |
| `customers` | `id` |  | Every customer |
| `services` | `id` |  | Every service, with duration and price |
| `service_categories` | `id` |  | Service categories |
| `providers` | `id` |  | Every provider, with the services they offer and their working plan |

Easy!Appointments gives times as text without a time zone, in the installation's own time zone, so the time columns are kept as that text (`YYYY-MM-DD HH:MM:SS`). The API has no change filter, so every stream is read whole on each sync. Service categories need Easy!Appointments 1.5 or later; older versions answer 404 for them.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
