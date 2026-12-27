# Inlet source: Strava

Reads one [Strava](https://www.strava.com/) athlete's training into a warehouse: every activity with distance, time, elevation, speed and heart rate, the athlete's recent, year-to-date and all-time totals, and the clubs they belong to.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Strava's API documentation, in the shape it documents. This source has **not been run against a real Strava account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-strava-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Strava**, and fill in the form.

## Signing in

**OAuth with a refresh token.** Make an API application at strava.com/settings/api, authorize it once for the athlete with the scopes read and activity:read_all, and paste the client ID, client secret and the refresh token you got back. The source trades the refresh token for a short-lived access token at www.strava.com/oauth/token and renews it when it runs out.

**Test source** reads the athlete's profile.

## Settings

| Field | Default | Notes |
|---|---|---|
| Client ID | required | The Client ID of your Strava API application: strava.com/settings/api. |
| Client secret | required | Kept in Studio's keystore. The Client Secret of the same application. |
| Refresh token | required | Kept in Studio's keystore. A refresh token for the athlete, from authorizing the application with the scopes read and activity:read_all (activity:read leaves out private activities). |
| Start date | none | Activities that started before this day are not read. Empty reads them all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `athlete` | `id` |  | The signed-in athlete's profile |
| `activities` | `id` | `start_date` | One row per activity: sport, distance (meters), moving and elapsed time (seconds), elevation, speeds (meters per second), heart rate and the summary route line |
| `athlete_stats` | `athlete_id` |  | The athlete's recent (4 weeks), year-to-date and all-time ride, run and swim totals |
| `clubs` | `id` |  | Clubs the athlete is a member of |

Activities are read 200 a page with after set to the newest start time saved, so a sync reads only activities started since the last one. An edit to an older activity (a new title, say) is read only on a full refresh. Strava allows 100 requests per 15 minutes and 1,000 a day per application by default; the source waits when it is told to.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
