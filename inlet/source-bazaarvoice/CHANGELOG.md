# Changelog

## 0.1.0 (Dec 27 2026)

- First version: Bazaarvoice source for Rosetta Inlet, as a config file run by the core's connector engine with one hook: reviews, questions and answers (incremental on when they last changed) and products with review statistics (full refresh), from the Conversations API 5.4 with a passkey, paged with Limit and Offset. Tested on recorded responses in the API's documented shape, not on a real account yet.
