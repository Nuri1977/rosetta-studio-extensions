# Inlet source: Lichess

Reads public player data from [Lichess](https://lichess.org/) into a warehouse for the players you name: their profiles with game counts and ratings by kind of game, their rating history day by day, and their games with both players, ratings, result, opening, clock and moves.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Lichess's API documentation, in the shape it documents. This source has **not been run against a real Lichess account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-lichess-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Lichess**, and fill in the form.

## Signing in

Nothing is needed: Lichess's public reads work without a token. A personal **API token** (lichess.org/account/oauth/token, no scopes) is optional; with it, games download faster. Studio keeps it in its keystore. Lichess asks for one request at a time and a minute's pause after HTTP 429, and the core waits and tries again when it is told to slow down.

**Test source** reads the profile of the first username in the settings, so a misspelt name shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Usernames | required | Lichess usernames separated by commas, such as DrNykterstein. |
| Start date | none | The first day of games to read, by when the game began. Empty starts on Jan 1 2025. |
| API token | none | Kept in Studio's keystore. Optional: a personal API token from lichess.org/account/oauth/token (no scopes needed). With it, games download faster. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `id` |  | One row per player: title, join and last seen times, flag, location, FIDE rating, game counts and ratings by kind of game in perfs |
| `rating_history` | `username`, `perf`, `date` |  | One row per player, kind of game and day with a rating change |
| `games` | `id` | `created_at` | One row per game: variant, speed, rated, start and last move times, status, winner, both players with rating and change, opening, clock and moves |

Games stream oldest first from the saved game's start time, so a long first sync can stop and go on. A game between two of the players you name is read twice but kept once by its ID; player says whose games it came from. A player added to the settings later starts from the saved game, so run a full refresh after adding one.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
