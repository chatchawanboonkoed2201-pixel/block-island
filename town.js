// แมพที่สอง: เมืองกลางทุ่งข้าวสาลี ถนนตัดผ่านกลางเมือง โบสถ์บนเนินทางตะวันตก สนามเพลาะทางใต้
function buildTown({ box, deco, wall, house, crate, reserve, loot, taken, rnd }) {
  const roofs = [['#a5452f', '#8c3826'], ['#50759a', '#456686'], ['#6b7076', '#5c6167'], ['#46806f', '#3b6e5f']], walls = ['#e4d6b8', '#c3cdd1', '#d19a76', '#b3c2a2', '#e6bf8f', '#d8d3c8'];
  const main = x => Math.abs(x) < 4, cross = (x, z) => Math.abs(z) < 3 && x > -36 && x < 56, onRoad = (x, z) => main(x) || cross(x, z);
  const fields = [[-37, 32, 22, 24], [-34, -50, 26, 18], [60, -14, 12, 30], [44, -56, 16, 10]], inField = (x, z) => fields.some(f => Math.abs(x - f[0]) <= f[2] / 2 && Math.abs(z - f[1]) <= f[3] / 2);
  for (let i = -22; i <= 22; i++) for (let j = -22; j <= 22; j++) {
    const x = i * 4, z = j * 4; if (Math.hypot(x, z) > 90) continue; const k = rnd() * 3 | 0;
    deco(x, -3, z, 4, 3, 4, inField(x, z) ? ['#c9a545', '#c19d3e', '#d1ae4d'][k] : ['#93b04c', '#8aa746', '#9cb955'][k]);
  }
  // ถนนกับเส้นประ
  deco(0, 0, 0, 8, .05, 156, '#858b93'); deco(10, 0, 0, 92, .045, 6, '#b39668');
  for (let z = -74; z < 76; z += 6) deco(0, .05, z, .25, .02, 2.6, '#f4efe0');
  for (const s of [-1, 1]) deco(s * 4.4, 0, 0, .8, .12, 156, '#c9c2b2');

  // บ้าน 2 ชั้น มีบันไดในบ้านชิดผนังตะวันตก
  function tall(x, z, c, roof, door) {
    const w = 9, d = 8, y = .4, h = 3.5, D = [2.2, 0, 2.6], W = [2.2, 1.15, 2.4], y2 = y + h + .3;
    reserve(x, z, w + 4, d + 4); box(x, 0, z, w + .6, y, d + .6, '#9a8f7e');
    for (const [b, hh, dr] of [[y, h, door], [y2, 2.9, '']]) {
      wall('x', x, z - d / 2 + .2, b, w, hh, c, dr === 'n' ? D : W); wall('x', x, z + d / 2 - .2, b, w, hh, c, dr === 's' ? D : W);
      wall('z', x - w / 2 + .2, z, b, d - .8, hh, c, dr === 'w' ? D : null); wall('z', x + w / 2 - .2, z, b, d - .8, hh, c, dr === 'e' ? D : W);
    }
    const L = x - w / 2 + .4, N = z - d / 2 + .4, S = 1.5; // ช่องบันได
    for (let i = 0; i < 7; i++) box(L + S / 2, y, N + .3 + i * .6, S, .54 * (i + 1), .6, '#a8764a');
    box(x + S / 2, y + h, z, w - .8 - S, .3, d - .8, '#b98a57'); box(L + S / 2, y + h, N + 4.2 + (d - .8 - 4.2) / 2, S, .3, d - .8 - 4.2, '#b98a57');
    deco(x, y + h, z - d / 2 - .02, w + .1, .3, .3, '#f3ede0'); deco(x, y + h, z + d / 2 + .02, w + .1, .3, .3, '#f3ede0');
    for (let i = 0; i < 5; i++) box(x, y2 + 2.9 + i * .55, z, w + 1.2, .55, (d + 1.4) * (1 - i / 5), i % 2 ? roof[1] : roof[0]);
    box(x + 2.6, y2 + 3.2, z + 1.6, .9, 2.6, .9, '#8c4a38');
    loot.push([x + 1.5, y, z - 1], [x + 2.5, y2, z + 1.5], [x + 1, y2, z - 2]);
  }
  const put = (x, z, t, i, door) => t ? tall(x, z, walls[i % 6], roofs[i % 4], door) : house(x, z, 9, 8, walls[i % 6], roofs[i % 4], door);
  // ตะวันออก: ย่านบ้านแน่น
  [[12, -39, 1, 'w'], [26, -39, 0, 's'], [12, -25, 0, 'w'], [26, -25, 1, 's'], [40, -27, 0, 's'], [12, -11, 1, 's'], [26, -11, 0, 's'], [40, -12, 1, 's'],
    [12, 12, 0, 'n'], [26, 12, 1, 'n'], [40, 12, 0, 'n'], [12, 26, 1, 'n'], [26, 26, 0, 'e'], [40, 26, 1, 'n'], [12, 40, 0, 'w'], [27, 40, 0, 'n']].forEach(([x, z, t, d], i) => put(x, z, t, i, d));
  // ตะวันตก: แถวบ้านริมถนน
  [[-13, -44, 0, 'e'], [-13, -30, 1, 'e'], [-13, -12, 0, 'e'], [-13, 12, 1, 'e'], [-13, 27, 0, 'e'], [-13, 42, 1, 'e']].forEach(([x, z, t, d], i) => put(x, z, t, i + 2, d));

  // โบสถ์บนเนิน
  const X = -52, Z = -8; reserve(X, Z, 36, 36);
  for (let i = 0; i < 4; i++) box(X, i, Z, 32 - i * 4, 1, 32 - i * 4, ['#8aa746', '#93b04c'][i % 2]);
  box(X, 4, Z, 17, .3, 10, '#b8b0a0');
  const cy = 4.3, cw = '#f3ede0';
  wall('x', X - 1, Z - 4, cy, 13, 5.5, cw, [2, 1.6, 4]); wall('x', X - 1, Z + 4, cy, 13, 5.5, cw, [2, 1.6, 4]); wall('z', X - 7.3, Z, cy, 7.6, 5.5, cw, null); wall('z', X + 5.3, Z, cy, 7.6, 5.5, cw, [2.6, 0, 3]);
  for (let i = 0; i < 6; i++) box(X - 1, cy + 5.5 + i * .6, Z, 14, .6, 9.4 * (1 - i / 6), i % 2 ? '#3b6e5f' : '#46806f');
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) box(X - 5 + i * 3, cy, Z + s * 2.2, .7, .7, 2, '#9b6b40');
  box(X - 6.4, cy, Z, 1, 1.1, 2.4, '#c9a545');
  for (const a of [-1.6, 1.6]) for (const b of [-1.6, 1.6]) box(X + 7.2 + a, cy, Z + b, .8, 8, .8, cw);
  box(X + 7.2, cy + 3.4, Z, 4, 4.6, 4, cw); box(X + 7.2, cy + 8, Z, 4.6, .4, 4.6, '#c9a545');
  [[3.2, .9], [3.8, 1], [3, .8], [1.8, .8], [.8, .8], [.25, 1.6]].reduce((y, [w, h], i) => { box(X + 7.2, y, Z, w, h, w, i > 3 ? '#e8b52c' : '#3f8f86'); return y + h; }, cy + 8.4);
  loot.push([X - 3, cy, Z], [X + 2, cy, Z + 1], [X + 3.5, cy, Z - 2.8], [X, 4, Z + 8], [X + 11, 3, Z + 9]);
  for (let i = 0; i < 6; i++) box(X - 9 + i * 2.4, 3, Z + 11.2, .7, 1, .25, '#a7abb0');

  // ปั๊มน้ำมันทางเหนือ
  reserve(18, -58, 28, 18); deco(16, 0, -58, 22, .06, 14, '#a3a8ae');
  for (const a of [-4, 4]) for (const b of [-2.6, 2.6]) box(11 + a, 0, -58 + b, .4, 4.2, .4, '#ffffff');
  box(11, 4.2, -58, 11, .8, 8, '#f0382b'); box(11, 4.4, -58, 11.1, .25, 8.1, '#ffffff');
  for (const a of [-2, 2]) { box(11 + a, 0, -58, 2, .25, 1.2, '#c9c2b2'); box(11 + a, .25, -58, .8, 1.5, .6, '#ffd21f'); deco(11 + a, 1.1, -58.31, .5, .35, .03, '#23334a'); }
  house(24, -58, 8, 7, '#e4e8ea', roofs[2], 'w'); loot.push([11, 0, -61], [17, 0, -54]);

  // โกดังทางตะวันออกเฉียงใต้
  function shed(x, z, c) {
    reserve(x, z, 19, 14); box(x, 0, z, 15, .15, 10, '#a3a8ae'); const D = [4, 0, 3.8];
    wall('x', x, z - 4.8, .15, 15, 5, c, D); wall('x', x, z + 4.8, .15, 15, 5, c, D); wall('z', x - 7.3, z, .15, 9.2, 5, c, [2, 1.4, 2.6]); wall('z', x + 7.3, z, .15, 9.2, 5, c, [2, 1.4, 2.6]);
    for (let i = 0; i < 4; i++) box(x, 5.15 + i * .45, z, 15.8, .45, 11 * (1 - i / 4), i % 2 ? '#5c6167' : '#6b7076');
    for (let i = 0; i < 8; i++) { deco(x - 6.6 + i * 1.88, .15, z - 5.02, .12, 5, .06, '#ffffff'); }
    crate(x - 5, z - 2, 1.5, .15); crate(x - 5, z - 2, 1.2, 1.65); crate(x + 5, z + 2.4, 1.6, .15); crate(x + 5.4, z - 2.6, 1.3, .15); loot.push([x - 3, .15, z + 2.5], [x + 3, .15, z - 2], [x, .15, z]);
  }
  shed(35, 56, '#7f9db3'); shed(56, 34, '#b9805c');

  // สนามเพลาะ: แนวกระสอบทรายซ้อนกันทางใต้
  reserve(-22, 62, 32, 16);
  for (const [z, a, b] of [[56, -36, -24], [56, -21, -9], [61, -34, -10], [66, -30, -20], [66, -17, -10]]) for (let x = a; x < b; x += 1.5) { box(x + .7, 0, z, 1.4, .65, .9, '#b7a06e'); box(x + .7 + (z % 2) * .3, .65, z, 1.4, .6, .8, '#c6af7c'); }
  for (const [x, z] of [[-28, 58.5], [-16, 58.5], [-24, 63.5], [-13, 63.5]]) loot.push([x, 0, z]); crate(-20, 63.5, 1.3);

  // บ้านไร่กลางทุ่ง
  house(-54, 38, 8, 7, '#c9563c', roofs[2], 'e'); reserve(-54, 26, 6, 6); box(-54, 0, 26, 3.4, 5, 3.4, '#b3b8bd'); box(-54, 5, 26, 2.6, .8, 2.6, '#f0382b'); box(-54, 5.8, 26, 1.4, .7, 1.4, '#d42f23');
  // หอน้ำ
  reserve(54, 12, 9, 9); for (const a of [-2, 2]) for (const b of [-2, 2]) box(54 + a, 0, 12 + b, .4, 8, .4, '#8c4a38'); box(54, 8, 12, 5.4, .4, 5.4, '#6b7076'); box(54, 8.4, 12, 4.4, 3.4, 4.4, '#a5452f'); box(54, 11.8, 12, 3, .7, 3, '#8c3826'); loot.push([54, 0, 12]);

  // ข้าวสาลีสูงระดับเอว ซ่อนตัวตอนคลานได้ และฟางก้อน
  for (const [fx, fz, w, d] of fields) {
    for (let a = -w / 2 + .8; a < w / 2; a += 1.7) for (let b = -d / 2 + .8; b < d / 2; b += 1.7) { const x = fx + a + (rnd() - .5) * .8, z = fz + b + (rnd() - .5) * .8, h = .75 + rnd() * .4; deco(x, 0, z, .5, h, .5, '#d9b44a'); deco(x, h, z, .34, .22, .34, '#f0d070'); }
    for (let i = 0; i < 3; i++) { const x = fx + (rnd() - .5) * w * .7, z = fz + (rnd() - .5) * d * .7; box(x, 0, z, 2.2, 1.4, 1.5, '#e3bd55'); deco(x, .4, z, 2.25, .12, 1.55, '#b98a2e'); }
    loot.push([fx + w * .3, 0, fz - d * .3]);
  }
  // รั้วรอบเมือง
  for (let i = 0; i < 120; i++) { const a = i / 120 * TAU, x = Math.cos(a) * 80, z = Math.sin(a) * 80; if (main(x)) continue; deco(x, 0, z, .3, 1.5, .3, '#8a5a33'); if (!main(Math.cos(a + TAU / 240) * 80)) for (const y of [.5, 1.05]) deco(Math.cos(a + TAU / 240) * 80, y, Math.sin(a + TAU / 240) * 80, .12, .2, 4.2, '#a8764a', { ry: -(a + TAU / 240) }); }
  for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) box(i * 2.6, 0, s * 79.6, 2.4, 1.2, .8, i ? '#f0382b' : '#ffffff');
  // เนินเขาไกล ๆ รอบเมือง
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + rnd() * .1, r = 125 + rnd() * 45, w = 34 + rnd() * 26, n = 2 + (rnd() * 3 | 0); for (let k = 0; k < n; k++) deco(Math.cos(a) * r, k * 5 - 1, Math.sin(a) * r, w - k * 9, 5, w - k * 9, ['#86a243', '#7d993e', '#8fac49'][k % 3]); }

  // ต้นสน เบิร์ช กำบัง
  const free = (x, z, p) => !taken.some(t => x > t[0] - p && x < t[2] + p && z > t[1] - p && z < t[3] + p) && !inField(x, z);
  const pine = (x, z, s = 1) => { box(x, 0, z, .6 * s, 1.6 * s, .6 * s, '#7a4f2d'); for (let i = 0; i < 4; i++) box(x, (1.4 + i * 1.15) * s, z, (3.2 - i * .75) * s, 1.15 * s, (3.2 - i * .75) * s, i % 2 ? '#3f7d47' : '#356e3e'); };
  const birch = (x, z) => { box(x, 0, z, .45, 3, .45, '#f1efe8'); for (const y of [.8, 1.6, 2.3]) deco(x, y, z, .48, .16, .48, '#3a3a3a'); box(x, 2.7, z, 2.6, 1.7, 2.6, '#c3b13c'); box(x, 4.4, z, 1.6, .9, 1.6, '#d1c04a'); };
  for (let i = 0, n = 0; i < 1200 && n < 62; i++) {
    const a = rnd() * TAU, r = Math.sqrt(rnd()) * 76, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(x) < 7 || cross(x, z) || Math.abs(z) < 5 && x > -36 || !free(x, z, 1.6)) continue;
    reserve(x, z, 4, 4); n++;
    if (n % 6 < 2) pine(x, z, .9 + rnd() * .4); else if (n % 6 < 4) birch(x, z);
    else if (n % 6 === 4) { crate(x, z); if (rnd() < .5) crate(x + 1.6, z, 1.1); loot.push([x - 1.6, 0, z]); }
    else { box(x, 0, z, 4.4, 1.3, .7, '#a7abb0'); box(x + .8, 1.3, z, 1.6, .5, .7, '#969ba1'); }
  }
  for (let i = 0; i < 40; i++) { const a = rnd() * TAU, r = 86 + rnd() * 24; pine(Math.cos(a) * r, Math.sin(a) * r, 1 + rnd() * .6); }
}
