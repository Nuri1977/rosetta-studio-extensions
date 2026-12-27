# Changelog

## 0.1.0 (Dec 27 2026)

- First version: Lodgify source for Rosetta Inlet, as a config file run by the core's connector engine: properties and their room types (full refresh) and bookings (incremental on updated_at, through updatedSince), from the Lodgify public API v2 with an API key, paged by page number. Tested on recorded responses in the API's documented shape, not on a real account yet.
