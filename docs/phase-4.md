# Phase 4: multi-title catalogue (0.9 only)

The official Komga demo is the selected provider: https://komga.org/docs/introduction/. It is a public demonstration library, not a source of all commercial manga. Existing 0.8 and 0.9 extensions remain intact.

Device acceptance: install Komga Demo Library; search and open multiple distinct series; scroll past the first five search results; open advanced search and select a genre; browse Discover and recently added/updated; open a readable book and verify cover and page images. Verify previous sources still work. The recent section refers to changes on the demo server, not newly released manga.

The demo service can reset or change content; this extension never writes data. The public demo authentication header is only sent to the explicit API host and allowed image paths. CI validates fixtures, live demo API, the publisher API and the deployed registry.