import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MangaDexExtension} from '../lib/MangaDex/main.js';
import * as p from '../lib/MangaDex/Catalog.js';
test('real extension methods use live removal decisions and data saver setting',async()=>{
 const mid='11111111-1111-4111-8111-111111111111',cid='22222222-2222-4222-8222-222222222222',gid='33333333-3333-4333-8333-333333333333';
 const manga={id:mid,type:'manga',attributes:{title:{en:'Fixture'},contentRating:'safe'},relationships:[]};
 const chapter={id:cid,type:'chapter',attributes:{translatedLanguage:'en',pages:1,chapter:'1'},relationships:[{id:mid,type:'manga'},{id:gid,type:'scanlation_group',attributes:{name:'Fixture Group'}}]};
 let blocked=false,save=false,policyCalls=0;
 globalThis.Application={sleep:async()=>{},getState:()=>save,arrayBufferToUTF8String:d=>d,scheduleRequest:async({url})=>{
 let data;
 if(url===p.POLICY){policyCalls++;data={groups:[],manga:blocked?[mid]:[],chapters:[]};}
 else if(url.startsWith(p.API+'/manga/'+mid+'/feed'))data={data:[chapter],offset:0,limit:100,total:1};
 else if(url.startsWith(p.API+'/manga/'+mid))data={data:manga};
 else if(url.startsWith(p.API+'/chapter/'))data={data:chapter};
 else if(url.startsWith(p.API+'/at-home/'))data={result:'ok',baseUrl:'https://example.net',chapter:{hash:'abc',data:['1.jpg'],dataSaver:['s.jpg']}};
 else if(url.startsWith(p.API+'/manga?'))data={data:[manga],offset:0,limit:20,total:1};
 else throw Error('Unexpected '+url);
 return [{status:200,headers:{}},JSON.stringify(data)];
 }};
 const s=new MangaDexExtension();await s.initialise();
 const query={title:'Fixture'};
 assert.equal((await s.getSearchResults(query,undefined)).items.length,1);
 const info=await s.getMangaDetails(mid);const chapters=await s.getChapters(info);
 assert.equal(chapters[0].version,'Fixture Group');
 assert.equal((await s.getChapterDetails(chapters[0])).pages[0],'https://example.net/data/abc/1.jpg');
 save=true;assert.equal((await s.getChapterDetails(chapters[0])).pages[0],'https://example.net/data-saver/abc/s.jpg');
 blocked=true;assert.equal((await s.getSearchResults(query,undefined)).items.length,0);
 await assert.rejects(s.getChapterDetails(chapters[0]));assert.ok(policyCalls>=7);
});
