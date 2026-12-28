# Changelog

## 0.1.0 (Dec 28 2026)

- First version: Socrata source for Rosetta Inlet, as a config file run by the core's connector engine: one dataset's rows (incremental on the row's change time, with the whole row as JSON), its metadata and the portal's catalog, from the SODA API. Tested on recorded responses in the API's documented shape, not on a real account yet.
