# Inlet source: SonarQube

Reads the projects, issues, measures, quality gate status and users of a [SonarQube](https://www.sonarsource.com/products/sonarqube/) server into a warehouse, through its Web API (`/api`). SonarQube Server runs on your own servers, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from SonarQube's API documentation, in the shape it documents. This source has **not been run against a real SonarQube account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-sonarqube-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → SonarQube**, and fill in the form.

## Signing in

**SonarQube address**: your server's address, such as `https://sonar.example.com`. Studio must be able to reach it.

**Token**: a user token from **My Account → Security**, sent as a Bearer token (SonarQube 10 or later; older servers take it only as a basic user name). The user needs **Browse** on the projects you want; the users stream needs **Administer System**.

**Test source** counts the projects the token can see. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| SonarQube address | required | The address of your SonarQube server, such as https://sonar.example.com. |
| Token | required | Kept in Studio's keystore. A user token, made under My Account, Security. The user needs Browse on the projects to read; reading users needs Administer System. |
| Metrics | `ncloc,coverage,bugs,vulnerabilities,code_smells,duplicated_lines_density,sqale_index` | Comma-separated metric keys for the measures stream. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `key` |  | Every project the token can browse |
| `issues` | `key` |  | Issues of each project, read project by project |
| `measures` | `project`, `metric` |  | One row per project and metric, for the metrics in Metrics |
| `quality_gate_status` | `project` |  | Each project's quality gate status and conditions |
| `users` | `login` |  | Users of the server (needs Administer System) |

The Web API pages with `p` and `ps`, 500 at a time, and stops any search at 10,000 results, so issues are read one project at a time. SonarQube has no changed-since filter for issues, so every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
