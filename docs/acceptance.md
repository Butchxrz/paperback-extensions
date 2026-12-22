# Phase 1: repository acceptance

1. GitHub Actions installs pinned dependencies, type-checks, runs catalog tests and bundles the source.
2. The output contains a valid versioning.json including SmokeTest.
3. Pages deploys the 0.8 directory and both synthetic PNGs return HTTP 200.
4. On Paperback 0.8, add the registry URL; install Paperback Smoke Test.
5. Search for "smoke", open the result and the single chapter.
6. Confirm that page 1 shows a white diamond on blue, page 2 a white circle on teal.

Steps 4–6 require an actual iOS device. Record the app version and any error. No live third-party source is included in this phase.

## Phase 2

Choose an authorized source, document its API and terms, implement search/details/chapters/pages with fixture-based parser tests and rate limiting. Do not mix 0.9 APIs into the 0.8 code.
