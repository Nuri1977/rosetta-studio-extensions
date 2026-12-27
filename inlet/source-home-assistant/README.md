# Inlet source: Home Assistant

Reads the entity states, logbook, services, event types and configuration of a [Home Assistant](https://www.home-assistant.io) instance into a warehouse, through its REST API (`/api`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Home Assistant's API documentation, in the shape it documents. This source has **not been run against a real Home Assistant account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-home-assistant-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Home Assistant**, and fill in the form.

## Signing in

**Home Assistant address**: an address Studio can reach, such as your local address, your own domain or your Home Assistant Cloud (Nabu Casa) remote address.

**Long-lived access token**: in Home Assistant, your profile (bottom left) → **Security** → **Long-lived access tokens** → **Create token**. It acts as your user, so a non-administrator user's token is enough.

**Test source** reads the configuration. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Home Assistant address | required | The address you open Home Assistant at from where Studio runs, such as https://home.example.com or https://abc.ui.nabu.casa. |
| Long-lived access token | required | Kept in Studio's keystore. In Home Assistant, your profile (bottom left) → Security → Long-lived access tokens → Create token. |
| Logbook since | none | The first sync reads the logbook from this date (YYYY-MM-DD); later syncs read only new entries. Empty means the last 10 days (Home Assistant keeps 10 days by default). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `states` | `entity_id` |  | The current state of every entity, with its attributes |
| `logbook` | `when`, `entity_id`, `name`, `message` | `when` | Logbook entries, a day at a time, only since the last sync |
| `services` | `domain` |  | Services by domain |
| `event_types` | `event` |  | Event types with their listener counts |
| `config` | `location_name` |  | The instance's configuration (one row) |

States, services, event types and configuration have no changed-since filter, so they are read whole on each sync. Home Assistant keeps 10 days of logbook by default, so an older start date reads nothing more. The state history of each entity is not read yet.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
