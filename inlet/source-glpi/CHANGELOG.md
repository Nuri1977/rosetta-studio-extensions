# Changelog

## 0.1.0 (Dec 27 2026)

- First version: GLPI source for Rosetta Inlet, as a config file run by the core's connector engine with hooks: tickets, computers, software, users, groups and entities (full refresh) from the GLPI REST API (apirest.php), signed in with a user API token (and an app token when the API client has one), paged with ranges. Tested on recorded responses in the API's documented shape, not on a real account yet.
