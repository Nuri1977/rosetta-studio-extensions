# Inlet source: UK Parliament

Reads open data from the [UK Parliament](https://developer.parliament.uk/) into a warehouse: the Members of the House of Commons and the House of Lords with their party, seat and membership dates, the active parties of each house with their colours, and the bills before Parliament with their current stage.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from UK Parliament's API documentation, in the shape it documents. This source has **not been run against a real UK Parliament account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-uk-parliament-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → UK Parliament**, and fill in the form.

## Signing in

Nothing: the Members and Bills APIs are public and need no key.

**Test source** asks the Members API how many current members there are.

## Settings

| Field | Default | Notes |
|---|---|---|
| House | `Both` | Which house to read members and parties of. |
| Current members only | `true` | Off reads every member since 1801 as well (tens of thousands). |
| Bills since | none | Optional. An incremental sync reads bills changed on or after this day (then the saved time). Empty reads every bill. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `members` | `id` |  | One row per member: names in their usual forms, gender, latest party, seat or peerage, membership start and end, whether active, house and photo address |
| `parties` | `house`, `id` |  | One row per active party in each house: name, abbreviation, colours and whether it is in government or opposition |
| `bills` | `bill_id` | `last_update` | One row per bill: short title, current and originating house, current stage and its sittings, sessions, whether withdrawn, defeated or an act, and when it last changed |

Bills are read newest change first, 20 at a time; an incremental sync stops paging at the saved time. The Bills API gives its times without a time zone and they are kept as given. The members stream reads 20 members a request, so current members of both houses take about 70 requests; all members since 1801 take many more.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
