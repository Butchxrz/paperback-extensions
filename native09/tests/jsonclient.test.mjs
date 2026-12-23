import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JsonClient} from '../lib/shared/JsonClient.js';
test('concurrent metadata requests coalesce, cache expires and uncached requests stay fresh',async()=>{
 let time=0,calls=0;const headers=[];
 const c=new JsonClient(async(url,h)=>{headers.push(h);return {status:200,body:JSON.stringify({calls:++calls})}},'test',()=>time,async ms=>{time+=ms},350,2);
 const [a,b]=await Promise.all([c.get('a',1000),c.get('a',1000)]);assert.deepEqual(a,b);assert.equal(calls,1);
 assert.equal((await c.get('a',1000)).calls,1);
 time+=1001;assert.equal((await c.get('a',1000)).calls,2);
 await c.get('policy');await c.get('policy');assert.equal(calls,4);assert.equal(headers.at(-1)['Cache-Control'],'no-cache');
});
test('429 cooldown honors Retry-After without network retries',async()=>{
 let time=0,calls=0;const c=new JsonClient(async()=>{calls++;return calls===1?{status:429,body:'',headers:{'Retry-After':'5'}}:{status:200,body:'{}'}},'test',()=>time,async ms=>{time+=ms});
 await assert.rejects(c.get('x'),/rate limit/);await assert.rejects(c.get('x'),/rate limit/);assert.equal(calls,1);time+=5000;assert.deepEqual(await c.get('x'),{});assert.equal(calls,2);
});
test('failure is not cached and queue recovers',async()=>{
 let time=0,calls=0;const c=new JsonClient(async()=>({status:++calls===1?503:200,body:'{}'}),'test',()=>time,async ms=>{time+=ms});
 await assert.rejects(c.get('x',1000),/503/);assert.deepEqual(await c.get('x',1000),{});assert.equal(calls,2);
});
