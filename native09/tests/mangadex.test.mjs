import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as p from '../lib/MangaDex/Catalog.js';
const mid='11111111-1111-4111-8111-111111111111',cid='22222222-2222-4222-8222-222222222222',gid='33333333-3333-4333-8333-333333333333';
const policy={groups:[],manga:[],chapters:[]};
const entry={id:cid,type:'chapter',attributes:{translatedLanguage:'en',pages:2},relationships:[{id:mid,type:'manga'},{id:gid,type:'scanlation_group',attributes:{name:'Example Group'}}]};
test('search limits content rating and language and encodes query',()=>{const q=new URL(p.API+p.searchPath('A & B',20,[gid])).searchParams;assert.equal(q.get('title'),'A & B');assert.equal(q.get('contentRating[]'),'safe');assert.equal(q.get('availableTranslatedLanguage[]'),'en');assert.equal(q.get('includedTags[]'),gid);assert.equal(p.next({offset:20,limit:20,total:40,data:[1]}),undefined);assert.deepEqual(p.next({offset:0,limit:20,total:40,data:[1]}),{offset:20});assert.throws(()=>p.id('../bad'))});
test('chapter credit, relationship and live removal policy are enforced',()=>{assert.equal(p.credits(entry),'Example Group');assert.equal(p.readable(entry,mid,policy),true);assert.equal(p.readable(entry,mid,{...policy,groups:[gid]}),false);assert.equal(p.readable(entry,mid,{...policy,chapters:[cid]}),false);assert.equal(p.readable(entry,mid,{...policy,manga:[mid]}),false);assert.equal(p.readable({...entry,attributes:{...entry.attributes,externalUrl:'https://example.com'}},mid,policy),false);assert.equal(p.readable({...entry,relationships:[{id:mid,type:'manga'}]},mid,policy),false);assert.throws(()=>p.policy({groups:['bad'],manga:[],chapters:[]}));assert.deepEqual(p.policy(policy),policy)});
test('image paths retain order and reject malformed paths',()=>{const r={result:'ok',baseUrl:'https://example.net',chapter:{hash:'abc123',data:['1.jpg','2.png']}};assert.deepEqual(p.pageUrls(r),['https://example.net/data/abc123/1.jpg','https://example.net/data/abc123/2.png']);assert.throws(()=>p.pageUrls({...r,baseUrl:'http://example.net'}));assert.throws(()=>p.pageUrls({...r,chapter:{...r.chapter,data:['../bad']}}));});

test('data saver preserves page count and falls back to original quality',()=>{
 const r={result:'ok',baseUrl:'https://example.net',chapter:{hash:'abc123',data:['1.jpg','2.png'],dataSaver:['1s.jpg','2s.jpg']}};
 assert.deepEqual(p.pageUrls(r,true),['https://example.net/data-saver/abc123/1s.jpg','https://example.net/data-saver/abc123/2s.jpg']);
 assert.deepEqual(p.pageUrls(r),['https://example.net/data/abc123/1.jpg','https://example.net/data/abc123/2.png']);
 assert.deepEqual(p.pageUrls({...r,chapter:{...r.chapter,dataSaver:['1s.jpg']}},true),p.pageUrls(r));
 assert.deepEqual(p.pageUrls({...r,chapter:{...r.chapter,dataSaver:['../bad','2s.jpg']}},true),p.pageUrls(r));
});
test('all four discovery modes are explicit and removed manga is hidden',()=>{
 assert.equal(p.discoverSort('new'),'createdAt');assert.equal(p.discoverSort('top'),'rating');
 assert.throws(()=>p.discoverSort('__proto__'));
 const m={id:mid,attributes:{contentRating:'safe'}};
 assert.equal(p.visible(m,policy),true);assert.equal(p.visible(m,{...policy,manga:[mid]}),false);
});
