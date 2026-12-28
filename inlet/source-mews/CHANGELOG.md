# Changelog

## 0.1.0 (Dec 27 2026)

- First version: Mews source for Rosetta Inlet, as a config file run by the core's connector engine: reservations and customers (incremental on UpdatedUtc, in three-month windows) and resources (full refresh), from the Mews Connector API with a client token and an access token, paged by cursor. Tested on recorded responses in the API's documented shape, not on a real account yet.
