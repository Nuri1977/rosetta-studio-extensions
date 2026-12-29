# Changelog

## 0.1.0 (Dec 28 2026)

- First version: USGS Water Data source for Rosetta Inlet, as a config file run by the core's connector engine with one hook: chosen monitoring locations, their latest readings, continuous readings and daily values of chosen parameters (incremental on the reading time, paged by the API's next links), from the USGS Water Data OGC API. Tested on recorded responses in the API's documented shape, not on a real account yet.
