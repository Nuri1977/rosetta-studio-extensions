# Changelog

## 0.1.0 (Dec 28 2026)

- First version: OpenSky Network source for Rosetta Inlet, as a config file with hooks run by the core's connector engine: snapshots of aircraft positions (incremental on the snapshot time) and the arrivals and departures of the airports in the settings (incremental on when the aircraft was last seen, read a day at a time), from the OpenSky REST API. Tested on recorded responses in the API's documented shape, not on a real account yet.
