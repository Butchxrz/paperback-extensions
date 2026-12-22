const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

function crc32(buf) {
  let crc = 0xffffffff;
  for (const byte of buf) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const name = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([length, name, data, crc]);
}
function png(width, height, variant) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 2;
  const raw = Buffer.alloc(height * (width * 3 + 1));
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const px = x / width, py = y / height;
      const frame = px < .06 || px > .94 || py < .06 || py > .94;
      const mark = variant === 1 ? Math.abs(px - .5) + Math.abs(py - .5) < .31 :
        Math.hypot(px - .5, py - .5) < .27;
      const color = frame ? [15, 23, 42] : mark ? [255, 255, 255] :
        variant === 1 ? [37, 99, 235] : [13, 148, 136];
      const offset = y * (width * 3 + 1) + 1 + x * 3;
      raw.set(color, offset);
    }
  }
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),
    chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
const dir = path.join(__dirname, '..', 'src', 'SmokeTest', 'includes');
fs.mkdirSync(dir, {recursive: true});
fs.writeFileSync(path.join(dir, 'icon.png'), png(128, 128, 1));
const pepperDir = path.join(__dirname, '..', 'src', 'PepperCarrot', 'includes');
fs.mkdirSync(pepperDir, {recursive: true});
fs.writeFileSync(path.join(pepperDir, 'icon.png'), png(128, 128, 2));
module.exports = { png };
