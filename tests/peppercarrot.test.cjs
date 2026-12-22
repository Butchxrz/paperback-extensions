const {test} = require('node:test');
const assert = require('node:assert/strict');
const p = require('../lib/PepperCarrot/Parser.js');
const fixture = [
    {name:'ep01_Potion-of-Flight',total_pages:4,translated_languages:['en','nl']},
    {name:'ep24_The-Unity-Tree',total_pages:8,translated_languages:['en']},
    {name:'ep25_No-English',total_pages:3,translated_languages:['fr']},
    {name:'../../bad',total_pages:3,translated_languages:['en']},
    {name:'ep24_The-Unity-Tree',total_pages:8,translated_languages:['en']},
    {name:'ep26_Bad-count',total_pages:-1,translated_languages:['en']}
];
test('parse, validate, deduplicate and sort only complete English episodes',()=>{
    const list=p.parseEpisodes(fixture);
    assert.deepEqual(list.map(e=>e.number),[24,1]);
    assert.equal(list[0].title,'The Unity Tree');
    assert.throws(()=>p.parseEpisodes({}));
    assert.throws(()=>p.parseEpisodes([]));
});
test('official page pattern includes header and credits in order',()=>{
    const ep=p.parseEpisodes(fixture)[1];
    const pages=p.pageUrls(ep);
    assert.equal(pages.length,5);
    assert.equal(pages[0],p.API+'/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P00.jpg');
    assert.ok(pages[4].endsWith('E01P04.jpg'));
    assert.ok(p.coverUrl(ep).endsWith('E01.jpg'));
});
test('search and stable series identity',()=>{
    for(const q of ['', 'Pepper', 'pepper and carrot', 'CARROT']) assert.ok(p.matchesTitle(q));
    assert.equal(p.matchesTitle('Naruto'),false);
    assert.throws(()=>p.requireSeries('other'));
    assert.doesNotThrow(()=>p.requireSeries(p.SERIES_ID));
});
