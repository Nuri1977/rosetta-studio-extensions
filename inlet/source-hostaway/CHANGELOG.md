# Changelog

## 0.1.0 (Dec 27 2026)

- First version: Hostaway source for Rosetta Inlet, as a config file run by the core's connector engine: listings and conversations (full refresh) and reservations (incremental on latestActivityOn, through latestActivityStart), from the Hostaway public API with an OAuth client credentials token, paged by offset. Tested on recorded responses in the API's documented shape, not on a real account yet.
