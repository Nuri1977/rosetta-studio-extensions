# Changelog

## 0.1.0 (Dec 27 2026)

- First version: Temporal source for Rosetta Inlet, as a config file run by the core's connector engine: namespaces, workflow executions (incremental on start time, through a visibility query, with a look-back) and schedules from Temporal's HTTP API, with an optional API key, paged with nextPageToken. Tested on recorded responses in the API's documented shape, not on a real account yet.
