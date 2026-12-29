# Changelog

## 0.1.0 (Dec 28 2026)

- First version: Open-Meteo source for Rosetta Inlet, as a config file run by the core's connector engine with a small hook that turns Open-Meteo's column blocks into rows: hourly and daily forecasts and hourly air quality (full refresh) and past daily weather (incremental by day, reading the last days again), from the Open-Meteo API. Tested on recorded responses in the API's documented shape, not on a real account yet.
