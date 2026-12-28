# Changelog

## 0.1.0 (Dec 28 2026)

- First version: Internet Archive source for Rosetta Inlet, as a config file run by the core's connector engine with small hooks for fields that are text or lists: items (incremental by the day they were added, reading the last days again) and item files (full refresh, optional), from the scrape and metadata APIs. Tested on recorded responses in the API's documented shape, not on a real account yet.
