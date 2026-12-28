# Changelog

## 0.1.0 (Dec 28 2026)

- First version: openFDA source for Rosetta Inlet, as a config file run by the core's connector engine with read hooks: drug, food and device recall reports (incremental by report day, 90-day windows) and drug adverse event reports (incremental by receive day, one day at a time), from the openFDA API. Tested on recorded responses in the API's documented shape, not on a real account yet.
