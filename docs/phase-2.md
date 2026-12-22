# Phase 2 — live publisher source (v0.2.0)

Pepper & Carrot is an openly licensed single-series webcomic, not a multi-title manga catalogue. The extension supports English only for this milestone. Official API index: https://www.peppercarrot.com/0_sources/episodes.json. See the upstream API documentation and attribution in README.

Acceptance on Paperback 0.8:
1. Refresh the existing repository; install Pepper & Carrot.
2. Search for Pepper or Carrot; exactly one series appears.
3. Open its details and verify cover, author and description.
4. Open the chapters; episode 1 and later episodes are listed.
5. Read episode 1; artwork, order and credits page appear.
6. Verify Paperback Smoke Test still works.

CI checks parser fixtures, the real publisher index, sample JPEGs, bundling and the live registry. Device acceptance remains manual. The chapter list is cached in memory for five minutes and requests are limited to one per second. No ads, accounts, scraping, mirrors or copied artwork.
