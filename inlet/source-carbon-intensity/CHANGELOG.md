# Changelog

## 0.1.0 (Dec 28 2026)

- First version: Carbon Intensity (GB) source for Rosetta Inlet, as a config file run by the core's connector engine with small hooks for the time format and the fuel factors: national intensity, generation mix and regional intensity (incremental by half hour, reading the last hours again) and intensity factors (full refresh), from the Carbon Intensity API. Tested on recorded responses in the API's documented shape, not on a real account yet.
