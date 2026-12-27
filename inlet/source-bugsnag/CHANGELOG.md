# Changelog

## 0.1.1 (Dec 27 2026)

- Fix: events now get `error_class` and `message` from their first exception; they were always empty.

## 0.1.0 (Dec 24 2026)

- First version: BugSnag source for Rosetta Inlet, as a config file run by the core's connector engine. Reads organizations, collaborators, projects, errors, events and releases of the BugSnag organizations a personal auth token can read. Through the BugSnag Data Access API (`https://api.bugsnag.com`). Tested on recorded responses in the API's documented shape, not on a real account yet.
