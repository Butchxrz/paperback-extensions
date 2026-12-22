const assert = require('node:assert/strict');
const p = require('../lib/PepperCarrot/Parser.js');
async function get(url) {
    const response = await fetch(url,{signal:AbortSignal.timeout(20000),headers:{'User-Agent':'Butchxrz-Paperback-Extensions/0.2.0 (API compatibility check)'}});
    assert.ok(response.ok, 'HTTP '+response.status+' for '+url);
    return response;
}
(async()=>{
    const catalog = p.parseEpisodes(await (await get(p.API+'/episodes.json')).json());
    const first = catalog.find(e=>e.number===1);
    assert.ok(first,'First English episode missing');
    for(const url of [p.coverUrl(first),p.pageUrls(first)[1],p.pageUrls(first).at(-1)]) {
        const response=await get(url);
        const bytes=new Uint8Array(await response.arrayBuffer());
        assert.ok(bytes[0]===255 && bytes[1]===216,'Expected JPEG: '+url);
    }
    console.log('PASS: publisher index, '+catalog.length+' English episodes, cover, first story page and credits.');
})().catch(err=>{console.error(err);process.exitCode=1;});
