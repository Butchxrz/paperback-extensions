import {test} from 'node:test';
import assert from 'node:assert/strict';
import { SmokeTestExtension } from '../lib/SmokeTestNative/main.js';
import { PepperCarrotExtension } from '../lib/PepperCarrotNative/main.js';
import { parseEpisodes, pageUrls } from '../lib/PepperCarrotNative/Parser.js';
const query = title => ({title});
test('native smoke search, details, chapter, images', async()=>{
  const s=new SmokeTestExtension();
  await s.initialise();
  assert.equal((await s.getSearchResults(query('wrong'),undefined)).items.length,0);
  const result=(await s.getSearchResults(query('smoke'),undefined)).items[0];
  const manga=await s.getMangaDetails(result.mangaId);
  const chapters=await s.getChapters(manga);
  assert.equal(chapters.length,1);
  assert.equal((await s.getChapterDetails(chapters[0])).pages.length,2);
});
test('native publisher search, details, chapters, request coalescing and cache',async()=>{
  const fixture=[{name:'ep01_Potion-of-Flight',total_pages:4,translated_languages:['en']},{name:'ep24_The-Unity-Tree',total_pages:8,translated_languages:['en']}];
  let calls=0;
  globalThis.Application={
    scheduleRequest:async request=>{calls++;assert.ok(request.url.endsWith('/episodes.json'));return [{status:200},JSON.stringify(fixture)]},
    arrayBufferToUTF8String:data=>data
  };
  const s=new PepperCarrotExtension();
  await s.initialise();
  assert.equal((await s.getSearchResults(query('other'),undefined)).items.length,0);
  const [results,manga]=await Promise.all([s.getSearchResults(query('pepper'),undefined),s.getMangaDetails('pepper-and-carrot')]);
  assert.equal(results.items[0].mangaId,manga.mangaId);
  const chapters=await s.getChapters(manga);
  assert.deepEqual(chapters.map(c=>c.chapNum),[24,1]);
  assert.deepEqual((await s.getChapterDetails(chapters[1])).pages,pageUrls(parseEpisodes(fixture)[1]));
  assert.equal(calls,1);
  await assert.rejects(s.getMangaDetails('unknown'));
  await assert.rejects(s.getChapterDetails({...chapters[0],chapterId:'unknown'}));
});
test('native HTTP failure is surfaced and retried on next request',async()=>{
  let calls=0;
  globalThis.Application={scheduleRequest:async()=>{calls++;return [{status:503},'']},arrayBufferToUTF8String:d=>d};
  const s=new PepperCarrotExtension();
  await assert.rejects(s.getMangaDetails('pepper-and-carrot'),/503/);
  await assert.rejects(s.getMangaDetails('pepper-and-carrot'),/503/);
  assert.equal(calls,2);
});
