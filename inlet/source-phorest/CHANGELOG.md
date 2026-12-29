# Changelog

## 0.1.0 (Dec 27 2026)

- First version: Phorest source for Rosetta Inlet, as a config file run by the core's connector engine: branches, staff and services (full refresh), clients (incremental on updated_at, through updated_after) and appointments (30-day windows by date), from the Phorest third-party API with basic auth, paged by page number from 0. Tested on recorded responses in the API's documented shape, not on a real account yet.
