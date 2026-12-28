# Changelog

## 0.1.0 (Dec 27 2026)

- First version: Trakt source for Rosetta Inlet, as a config file run by the core's connector engine: watch history (incremental on watched_at, through start_at), ratings and watchlist (full refresh) of a public profile, from the Trakt API with an app's Client ID, paged by page number. Tested on recorded responses in the API's documented shape, not on a real account yet.
