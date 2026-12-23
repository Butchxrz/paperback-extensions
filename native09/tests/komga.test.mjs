import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as p from '../lib/KomgaDemo/Catalog.js';
test('pagination stops exactly at the last page',()=>{assert.deepEqual(p.nextPage({content:[1],last:false},0),{page:1});assert.equal(p.nextPage({content:[1],last:true},1),undefined);assert.equal(p.nextPage({content:[],last:false},0),undefined);assert.equal(p.pageIndex({page:-1}),0)});
test('genre filters and search are serialized as data',()=>{const genres=p.genreIds([{id:'genres',value:{[p.genreId('Fantasy')]:'included',[p.genreId('Action')]:'excluded'}}]);assert.deepEqual(genres,['Fantasy']);assert.deepEqual(p.searchBody(' witch ',genres),{condition:{allOf:[{deleted:{operator:'isFalse'}},{genre:{operator:'is',value:'Fantasy'}}]},fullTextSearch:'witch'});assert.throws(()=>p.chapterBody('../secret'))});
test('image authentication stays on the demo host and pages are ordered',()=>{assert.equal(p.safeImageRequest(p.cover('abc')),true);for(const url of ['https://demo.komga.org.evil.test/api/v1/books/a/pages/1','https://example.com/api/v1/books/a/pages/1','http://demo.komga.org/api/v1/books/a/pages/1','https://demo.komga.org/api/v1/users/me'])assert.equal(p.safeImageRequest(url),false);assert.deepEqual(p.pageUrls('abc',[{number:2,mediaType:'image/jpeg'},{number:1,mediaType:'application/pdf'}]),[p.API+'/books/abc/pages/1?convert=png',p.API+'/books/abc/pages/2'])});

test('Paperback-safe tag and filter IDs preserve all upstream labels',()=>{
  const names=['science fiction','science-fiction','science%20fiction','sci-fi & fantasy',"children's books!",'A/B (C)*','mystère','冒険','🧪 science'];
  const allowed=/^[A-Za-z0-9._@()\[\]%?#+=/&:\-]+$/;
  const ids=names.map(p.genreId);
  assert.equal(new Set(ids).size,names.length);
  for(const name of names){
    const tag=p.genreTag(name), option=p.genreOption(name);
    assert.match(tag.id,allowed);assert.equal(tag.title,name);
    assert.equal(option.id,tag.id);assert.equal(option.value,name);
    assert.equal(p.genreName(tag.id),name);
    assert.deepEqual(p.genreIds([{id:'genres',value:{[option.id]:'included'}}]),[name]);
  }
  assert.equal(p.genreTag('science fiction').id,'genre:science%20fiction');
  assert.equal(p.searchBody('',p.genreIds([{id:'genres',value:{[p.genreId('science fiction')]:'included'}}])).condition.allOf[1].genre.value,'science fiction');
  assert.equal(p.genreName('genre:%ZZ'),undefined);
  assert.equal(p.genreName('genre:'),undefined);
  assert.equal(p.genreName('science fiction'),undefined);
});
