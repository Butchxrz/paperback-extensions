import assert from 'node:assert/strict';
import * as p from '../lib/KomgaDemo/Catalog.js';
async function req(path,body){const r=await fetch(p.API+path,{method:body?'POST':'GET',headers:{Authorization:p.DEMO_AUTH,Accept:'application/json',...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(20000)});assert.ok(r.ok,'HTTP '+r.status+' '+path);return r;}
const first=await (await req('/series/list?page=0&size=5&sort=titleSort,asc',p.searchBody(''))).json();
assert.ok(first.content.length>=2,'Expected a multi-title catalogue');
if(!first.last){const second=await (await req('/series/list?page=1&size=5&sort=titleSort,asc',p.searchBody(''))).json();assert.ok(second.content.length);assert.ok(second.content.every(s=>!first.content.some(a=>a.id===s.id)));}
const genres=await (await req('/genres')).json();assert.ok(Array.isArray(genres));
for(const g of genres){const tag=p.genreTag(g);assert.match(tag.id,/^[A-Za-z0-9._@()\[\]%?#+=/&:\-]+$/);assert.equal(p.genreName(tag.id),g);}
const spaceGenre=genres.find(g=>g.includes(' '));
if(spaceGenre){
  const decoded=p.genreIds([{id:'genres',value:{[p.genreId(spaceGenre)]:'included'}}]);
  assert.deepEqual(decoded,[spaceGenre]);
  const filtered=await (await req('/series/list?page=0&size=5',p.searchBody('',decoded))).json();
  assert.ok(Array.isArray(filtered.content));
  console.log('PASS: live multiword genre round-trip: '+spaceGenre);
}
const latest=await (await req('/series/latest?page=0&size=5')).json();assert.ok(Array.isArray(latest.content));
let readable=false;
for(const s of first.content){const details=await (await req('/series/'+p.idPart(s.id))).json();assert.equal(details.id,s.id);for(const g of details.metadata.genres??[]){const tag=p.genreTag(g);assert.match(tag.id,/^[A-Za-z0-9._@()\[\]%?#+=/&:\-]+$/);assert.equal(p.genreName(tag.id),g);}const books=await (await req('/books/list?unpaged=true',p.chapterBody(s.id))).json();if(!books.content.length)continue;const book=books.content[0];const pages=await (await req('/books/'+p.idPart(book.id)+'/pages')).json();if(!pages.length)continue;const img=await req(p.pageUrls(book.id,pages)[0].slice(p.API.length));assert.match(img.headers.get('content-type')??'',/^image\//);await img.body?.cancel();readable=true;break;}
assert.ok(readable,'No readable demo book in sample');
console.log('PASS: '+first.totalElements+' catalogue titles, search pagination, '+genres.length+' genres, latest feed and authenticated sample image.');
