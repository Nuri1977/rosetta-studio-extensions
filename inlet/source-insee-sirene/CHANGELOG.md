# Changelog

## 0.1.0 (Dec 28 2026)

- First version: INSEE Sirene source for Rosetta Inlet, as a config file run by the core's connector engine with read hooks: companies (unités légales) and establishments matching the queries in the settings (incremental on INSEE's processing time, paging with the API's cursor) and the register's update dates, from the Sirene API 3.11. Tested on recorded responses in the API's documented shape, not on a real account yet.
