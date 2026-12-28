# Changelog

## 0.1.0 (Dec 28 2026)

- First version: SMHI Open Data source for Rosetta Inlet, as a config file run by the core's connector engine: observations of one parameter for chosen stations (each sync reads the chosen period and dedupes on station and time, so history builds up), the parameter's stations and the list of parameters, from SMHI's meteorological observations API. Tested on recorded responses in the API's documented shape, not on a real account yet.
