# Changelog

## 0.1.0 (Dec 28 2026)

- First version: World Air Quality Index source for Rosetta Inlet, as a config file run by the core's connector engine with hooks: the current values of chosen stations or cities (keyed on station and time, so each sync adds the new hour) and their daily forecasts, from the aqicn.org JSON API. Tested on recorded responses in the API's documented shape, not on a real account yet.
