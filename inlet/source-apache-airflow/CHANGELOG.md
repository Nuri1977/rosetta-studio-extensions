# Changelog

## 0.1.0 (Dec 27 2026)

- First version: Apache Airflow source for Rosetta Inlet, as a config file run by the core's connector engine: DAGs, DAG runs and task instances (incremental on start_date, with a look-back), pools and import errors from Airflow 2's stable REST API, signed in with basic sign-in, paged with limit and offset. Tested on recorded responses in the API's documented shape, not on a real account yet.
