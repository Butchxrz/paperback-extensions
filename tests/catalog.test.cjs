const { test } = require('node:test');
const assert = require('node:assert/strict');
const catalog = require('../lib/SmokeTest/Catalog.js');
test('search accepts empty and case-insensitive queries', () => {
  assert.equal(catalog.searchMatches(''), true);
  assert.equal(catalog.searchMatches('  SMOKE  '), true);
  assert.equal(catalog.searchMatches('unrelated'), false);
});
test('only known title and chapter identifiers are accepted', () => {
  assert.doesNotThrow(() => catalog.validateManga(catalog.SAMPLE.id));
  assert.doesNotThrow(() => catalog.validateChapter(catalog.SAMPLE.chapterId));
  assert.throws(() => catalog.validateManga('invalid'));
  assert.throws(() => catalog.validateChapter('invalid'));
});
test('two distinct ordered HTTPS test pages', () => {
  assert.deepEqual(catalog.pageUrls(), [catalog.BASE_URL + '/demo/page-1.png', catalog.BASE_URL + '/demo/page-2.png']);
  assert.ok(catalog.pageUrls().every(url => url.startsWith('https://')));
});
