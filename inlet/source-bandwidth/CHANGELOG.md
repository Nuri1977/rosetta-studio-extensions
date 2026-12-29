# Changelog

## 0.1.0 (Dec 28 2026)

- First version: Bandwidth source for Rosetta Inlet, as a config file run by the core's connector engine: messages (incremental in 7-day windows, following nextPageToken), calls (incremental on the start time, following the Link header), call recordings and conferences, from the Bandwidth Messaging and Voice APIs with an API user. Tested on recorded responses in the API's documented shape, not on a real account yet.
