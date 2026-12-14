// Generates build/icon.png (512x512): a gradient rounded square with a white "i" inside a chat bubble.
// Pure Node (zlib) so it needs no image libraries. Run: npm run icon
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const S = 512;
const px = Buffer.alloc(S * S * 4);

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

// Signed distance helpers (negative = inside)
const sdRoundRect = (x, y, cx, cy, hw, hh, r) => {
  const qx = Math.abs(x - cx) - hw + r, qy = Math.abs(y - cy) - hh + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
};
const sdCircle = (x, y, cx, cy, r) => Math.hypot(x - cx, y - cy) - r;
const cover = (d) => Math.max(0, Math.min(1, 0.5 - d)); // anti-aliased coverage

for (let y = 0; y < S; y++) {
  for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4;
    const bg = cover(sdRoundRect(x + 0.5, y + 0.5, 256, 256, 240, 240, 110));
    if (bg <= 0) continue;
    const t = (x + y) / (2 * S);
    let r = 124 + (91 - 124) * t, g = 108 + (140 - 108) * t, b = 255;
    // chat bubble
    const bubble = Math.max(
      cover(sdRoundRect(x + 0.5, y + 0.5, 256, 236, 150, 120, 70)),
      // tail
      (() => {
        const tx = x - 170, ty = y - 330;
        return tx > 0 && ty > 0 && tx < 70 && ty < 70 && ty < 70 - tx ? 1 : 0;
      })(),
    );
    // "i" cut-out inside the bubble
    const dot = cover(sdCircle(x + 0.5, y + 0.5, 256, 172, 26));
    const stem = cover(sdRoundRect(x + 0.5, y + 0.5, 256, 268, 22, 62, 20));
    const glyph = Math.max(dot, stem);
    const white = bubble * (1 - glyph);
    r = r * (1 - white) + 255 * white;
    g = g * (1 - white) + 255 * white;
    b = b * (1 - white) + 255 * white;
    px[i] = r; px[i + 1] = g; px[i + 2] = b; px[i + 3] = Math.round(255 * bg);
  }
}

const raw = Buffer.alloc(S * (S * 4 + 1));
for (let y = 0; y < S; y++) {
  raw[y * (S * 4 + 1)] = 0;
  px.copy(raw, y * (S * 4 + 1) + 1, y * S * 4, (y + 1) * S * 4);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(S, 0); ihdr.writeUInt32BE(S, 4);
ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr),
  chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);
const out = path.join(__dirname, '..', 'build', 'icon.png');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, png);
console.log('Wrote', out, png.length, 'bytes');
