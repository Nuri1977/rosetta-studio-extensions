# Changelog

## 0.1.0 (Dec 28 2026)

- First version: CityBikes source for Rosetta Inlet, as a config file run by the core's connector engine: every bike sharing network (full refresh) and the stations of the networks in the settings (incremental on each station's update time, so each sync adds the readings that changed), from the CityBikes API. Tested on recorded responses in the API's documented shape, not on a real account yet.
