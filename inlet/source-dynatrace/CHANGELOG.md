# Changelog

## 0.1.0 (Dec 27 2026)

- First version: Dynatrace source for Rosetta Inlet, as a config file run by the core's connector engine: problems and events (incremental on start time, with a look-back), audit logs (incremental on their time), hosts and services (monitored entities) and SLOs from the Dynatrace Environment API v2, with an access token, paged with nextPageKey. Tested on recorded responses in the API's documented shape, not on a real account yet.
