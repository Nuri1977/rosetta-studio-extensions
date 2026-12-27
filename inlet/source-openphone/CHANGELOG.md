# Changelog

## 0.1.0 (Dec 27 2026)

- First version: OpenPhone (Quo) source for Rosetta Inlet, as a config file run by the core's connector engine: phone numbers and contacts (full refresh) and conversations (incremental on updated_at, through updatedAfter), from the OpenPhone public API v1 with an API key, paged by nextPageToken. Tested on recorded responses in the API's documented shape, not on a real account yet.
