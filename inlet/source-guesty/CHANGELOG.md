# Changelog

## 0.1.0 (Dec 27 2026)

- First version: Guesty source for Rosetta Inlet, as a config file run by the core's connector engine: listings and guests (full refresh) and reservations (incremental on lastUpdatedAt, through a filters list), from the Guesty Open API with an OAuth client credentials token, paged by skip. Tested on recorded responses in the API's documented shape, not on a real account yet.
