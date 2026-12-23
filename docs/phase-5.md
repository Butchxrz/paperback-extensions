# Phase 5 — Source expansion

## MangaKatana investigation (2026-12-23)
The public homepage and catalogue expose title, genre and chapter links. We found no verified official public integration API or permission for third-party reader access. robots.txt could not be inspected with the available web tool. No MangaKatana reader has been published; technical feasibility is not the same as authorization. Revisit if an official API or permission is available. Reference: https://mangakatana.com/.

## MangaDex
Public API documentation: https://gitlab.com/mangadex-pub/mangadex-api-docs/-/blob/main/index.md. Independent noncommercial source, no ads, no paid access; API access does not establish a copyright licence for each title. The source restricts results to safe-rated titles and English chapters, preserves scanlation group/uploader credits, excludes external chapters, and uses the API-provided image URLs. No content is mirrored. Validated UUIDs and encoded queries prevent malformed IDs. The source checks a published removal list before returning or opening chapters and fails closed if unavailable. Group leaders can submit removal requests via repository issues (include MangaDex group ID and proof of authority); maintainers update static/removals.json and deploy. Content already cached by a reader is outside the extension's control.

Device acceptance: install MangaDex, search multiple titles, scroll to the second page, inspect details and genre filter, browse Discover, verify credited chapter list and read an available chapter. Verify legacy sources unchanged. CI checks public API metadata and fixtures, but does not download comic pages; device reading remains unverified. Check upstream API policy before further expansion; no bypass of access restrictions.
