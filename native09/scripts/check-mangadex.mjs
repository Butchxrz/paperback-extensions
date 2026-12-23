import assert from 'node:assert/strict';
import * as p from '../lib/MangaDex/Catalog.js';
async function req(path){const r=await fetch(p.API+path,{headers:{'User-Agent':p.AGENT,Accept:'application/json'},signal:AbortSignal.timeout(20000)});assert.ok(r.ok,'MangaDex HTTP '+r.status);return r.json();}
const list=await req(p.searchPath('',0,[],'followedCount'));
assert.ok(list.data.length>1);assert.ok(list.data.every(p.safe));
const tags=await req('/manga/tag');assert.ok(tags.data.length>0);
const manga=list.data[0];const details=(await req(p.mangaPath(manga.id))).data;assert.equal(details.id,manga.id);
const feed=await req(p.feedPath(manga.id,0));assert.ok(Array.isArray(feed.data));
console.log('PASS: MangaDex public API, '+list.total+' matching safe catalogue entries, detail, tags and chapter feed. No chapter images downloaded in CI.');
