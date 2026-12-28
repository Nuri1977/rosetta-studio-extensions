# Changelog

## 0.1.0 (Dec 28 2026)

- First version: MET Norway Frost source for Rosetta Inlet, as a config file run by the core's connector engine with a read hook: observations for chosen stations and elements (incremental on the observation time, read again from two days back), the stations of a country and the list of elements, from the Frost API. Tested on recorded responses in the API's documented shape, not on a real account yet.
