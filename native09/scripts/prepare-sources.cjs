const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
require(path.join(root, 'scripts/generate-assets.cjs'));
for (const [legacy, native, shared] of [['SmokeTest','SmokeTestNative','Catalog.ts'], ['PepperCarrot','PepperCarrotNative','Parser.ts']]) {
  const src = path.join(root,'src',legacy);
  const dest = path.join(root,'native09','src',native);
  fs.mkdirSync(path.join(dest,'static'),{recursive:true});
  fs.copyFileSync(path.join(src,shared),path.join(dest,shared));
  fs.copyFileSync(path.join(src,'includes','icon.png'),path.join(dest,'static','icon.png'));
}

const demo=path.join(root,'native09','src','KomgaDemo','static');
fs.mkdirSync(demo,{recursive:true});
fs.writeFileSync(path.join(demo,'icon.png'),require(path.join(root,'scripts/generate-assets.cjs')).png(128,128,1));

const md=path.join(root,'native09','src','MangaDex','static');
fs.mkdirSync(md,{recursive:true});
fs.writeFileSync(path.join(md,'icon.png'),require(path.join(root,'scripts/generate-assets.cjs')).png(128,128,2));
