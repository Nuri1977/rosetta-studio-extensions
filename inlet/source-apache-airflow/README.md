# Inlet source: Apache Airflow

Reads the DAGs, DAG runs, task instances, pools and import errors of an [Apache Airflow](https://airflow.apache.org/) deployment into a warehouse, through Airflow 2's stable REST API (`/api/v1`). It never reads connections or variables, which can hold secrets.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Apache Airflow's API documentation, in the shape it documents. This source has **not been run against a real Apache Airflow account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-apache-airflow-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Apache Airflow**, and fill in the form.

## Signing in

**Airflow address**: the address of the webserver, such as `https://airflow.example.com`. Studio must be able to reach it.

**User name** and **password**: an Airflow user, sent as basic sign-in. The deployment must allow it: `[api] auth_backends` must include `airflow.api.auth.backend.basic_auth`. A Viewer role is enough. Airflow 3, whose API moved to `/api/v2` with its own tokens, is not supported yet.

**Test source** counts the DAGs the user can see. The password is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Airflow address | required | The address of the Airflow webserver, such as https://airflow.example.com. |
| User name | required | An Airflow user. The API must allow basic sign-in (auth_backends includes airflow.api.auth.backend.basic_auth). |
| Password | required | Kept in Studio's keystore. That user's password. |
| Runs from | none | The first sync reads DAG runs and task instances that started on or after this day. Leave empty for all. |
| Look back (days) | `2` | Each sync reads runs and task instances that started this many days before the last one saved again, to catch runs that finished since. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `dags` | `dag_id` |  | Every DAG, with its schedule and owners |
| `dag_runs` | `dag_id`, `dag_run_id` | `start_date` | DAG runs of every DAG, read from the last start date saved |
| `task_instances` | `dag_id`, `dag_run_id`, `task_id`, `map_index` | `start_date` | Task instances of every run, read from the last start date saved |
| `pools` | `name` |  | Pools and their slot use |
| `import_errors` | `import_error_id` |  | DAG files that failed to import |

DAG runs and task instances are read again from **Look back** days before the last start date saved, so runs that were still going are updated when they finish. Runs that have not started yet are read once they start.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
