# Changelog

## 0.1.0 (Dec 28 2026)

- First version: Frankfurter source for Rosetta Inlet, as a config file run by the core's connector engine with a small hook that turns Frankfurter's rate maps into rows: daily rates (incremental by day, reading the last days again) and the latest rates and currencies (full refresh), from the Frankfurter API v1. Tested on recorded responses in the API's documented shape, not on a real account yet.
