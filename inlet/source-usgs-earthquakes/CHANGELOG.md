# Changelog

## 0.1.0 (Dec 28 2026)

- First version: USGS Earthquakes source for Rosetta Inlet, as a config file run by the core's connector engine: earthquakes from the catalog (incremental by day on the event time, reading the last days again) and the significant and tsunami-flagged earthquakes of the summary feeds (full refresh), from the USGS earthquake API. Tested on recorded responses in the API's documented shape, not on a real account yet.
