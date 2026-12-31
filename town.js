// แมพที่สอง: เมืองแบบโพชินกิ ถนนยาวผ่ากลาง ฝั่งตะวันตกบ้านหลังคาฟ้าเรียงแถว ฝั่งตะวันออกบ้านหลังคาแดงอัดแน่น
// ซากกำแพงสี่เหลี่ยมกับโบสถ์หินยอดแหลมบนเนินหินอยู่ทางตะวันตก คืนฟังก์ชันบอกว่าจุดไหนเป็นดินแห้ง
function buildTown({ roofing, box, deco, wall, house, crate, reserve, loot, taken, rnd }) {
  const red = [['#c4452a', '#ad3a22'], ['#cf5530', '#b34526']], blue = [['#2f6fc0', '#2560a8'], ['#3a7cc9', '#2c66ad']], gray = ['#6b7076', '#5c6167'], maroon = '#8a4640', uppers = ['#8fb2cc', '#e2d3ae', '#a9c2d2', '#d8c7a4'];
  const main = x => Math.abs(x) < 4.4, tracks = [[28, 9, 58, 4.5], [56, -4, 4.5, 62], [22, -44, 44, 4], [-26, -6, 3.5, 74], [-34, 24, 40, 4], [-30, -30, 26, 4], [28, 60, 50, 4]], yards = [];
  const D = [2.2, 0, 2.6], W = [2, 1.05, 2.35];
  const frame = (ax, x, z, y, s) => { for (const [h, t] of [[.95, .12], [2.35, .16]]) ax === 'x' ? deco(x, y + h, z + s * .23, 2.4, t, .14, '#f3ede0') : deco(x + s * .23, y + h, z, .14, t, 2.4, '#f3ede0'); };
  // บ้าน 2 ชั้น ชั้นล่างอิฐแดงเลือดหมู ชั้นบนทาสี บันไดในบ้านชิดผนังตะวันตก
  function tall(x, z, up, roof, door, style, w = 9.4, d = 8.6) {
    const y = .4, h = 3.4, y2 = y + h + .3; reserve(x, z, w + 3, d + 3); yards.push([x, z, w + 2, d + 2]); box(x, 0, z, w + .6, y, d + .6, '#9a8f7e');
    for (const [b, hh, dr, c] of [[y, h, door, maroon], [y2, 2.9, '', up]]) {
      wall('x', x, z - d / 2 + .2, b, w, hh, c, dr === 'n' ? D : W); wall('x', x, z + d / 2 - .2, b, w, hh, c, dr === 's' ? D : W);
      wall('z', x - w / 2 + .2, z, b, d - .8, hh, c, null); wall('z', x + w / 2 - .2, z, b, d - .8, hh, c, dr === 'e' ? D : W);
      if (dr !== 'n') frame('x', x, z - d / 2 + .2, b, -1); if (dr !== 's') frame('x', x, z + d / 2 - .2, b, 1); if (dr !== 'e') frame('z', x + w / 2 - .2, z, b, 1);
    }
    const L = x - w / 2 + .4, N = z - d / 2 + .4, S = 1.5; // ช่องบันได
    for (let i = 0; i < 8; i++) box(L + S / 2, y, N + .775 + i * .55, S, .4625 * (i + 1), .55, '#a8764a');
    box(x + S / 2, y + h, z, w - .8 - S, .3, d - .8, '#b98a57'); box(L + S / 2, y + h, N + 4.9 + (d - .8 - 4.9) / 2, S, .3, d - .8 - 4.9, '#b98a57');
    for (const s of [-1, 1]) deco(x, y + h, z + s * (d / 2 + .02), w + .1, .3, .3, '#f3ede0');
    roofing(x, y2 + 2.9, z, w + 1.4, d + 1.4, 5, style === 'hip' ? .5 : .58, roof[0], roof[1], 0, style); box(x + 2.4, y2 + 3, z + 1.7, .8, 2.7, .8, '#8c4a38');
    loot.push([x + 1.5, y, z - 1], [x + 2.5, y2, z + 1.5], [x + 1, y2, z - 2]);
  }
  const small = (x, z, c, roof, door, style) => { house(x, z, 8, 7, c, roof, door, style); yards.push([x, z, 10, 9]); };
  // บ้านหลังคาเรียบสีเทา
  function flat(x, z, c, door) {
    reserve(x, z, 12, 11); yards.push([x, z, 11, 10]); box(x, 0, z, 8.6, .4, 7.6, '#9a8f7e'); for (const [s, n] of [[-1, 'n'], [1, 's']]) { wall('x', x, z + s * 3.3, .4, 8, 3.4, c, door === n ? D : W); if (door !== n) frame('x', x, z + s * 3.3, .4, s); }
    wall('z', x - 3.8, z, .4, 6.2, 3.4, c, door === 'w' ? D : W); wall('z', x + 3.8, z, .4, 6.2, 3.4, c, door === 'e' ? D : W); box(x, 3.8, z, 9, .35, 8, '#a7b3be');
    for (const s of [-1, 1]) { box(x, 4.15, z + s * 3.9, 9, .5, .2, '#8fb2cc'); box(x + s * 4.4, 4.15, z, .2, .5, 7.6, '#8fb2cc'); } box(x + 2, 4.15, z - 1, 2.2, 1.5, 2.2, '#9aa6b2'); for (let i = 0; i < 9; i++) box(x + (door === 'w' ? 1 : -1) * 5.1, 0, z - 3.6 + i * .75, 1.3, .47 * (i + 1), .75, '#a7abb0'); loot.push([x, .4, z], [x - 2, 4.15, z + 2]);
  }

  // ฝั่งตะวันตก: แถวหลังคาฟ้าชิดถนน
  [[-42, 0], [-30, 1], [-18, 1], [-6, 0], [6, 1], [32, 1], [45, 1]].forEach(([z, t], i) => t ? tall(-11.5, z, uppers[i % 4], blue[i % 2], 'e', 'gz', 9.4, 9) : small(-11.5, z, uppers[i % 4], blue[i % 2], 'e', 'gz'));
  flat(-29, 36, '#8a4640', 'e'); flat(-58, -26, '#8fb2cc', 'e'); small(-30, 12, '#c9563c', blue[0], 'n'); small(-27, -20, '#d8c7a4', gray, 's');
  // ฝั่งตะวันออก: กลุ่มหลังคาแดงอัดแน่น สองกลุ่ม
  [[14, -35], [28, -35], [42, -35], [14, -21], [28, -21], [42, -21], [28, -7], [42, -7]].forEach(([x, z], i) => tall(x, z, uppers[(i * 3 + 1) % 4], red[i % 2], i % 3 ? 's' : 'n', 'hip', 10, 9));
  tall(13.5, -7, uppers[0], blue[0], 's', 'gz', 9, 8.4);
  [[15, 36], [29.5, 34], [15, 50], [29.5, 49], [44, 45]].forEach(([x, z], i) => tall(x, z, uppers[i % 4], red[(i + 1) % 2], i % 2 ? 'n' : 'e', 'hip', 10.4, 9.4));
  flat(28, 18, '#8fb2cc', 's'); small(43, 18, maroon, blue[1], 'w'); flat(65, -14, '#8fb2cc', 'w'); small(65, 6, '#a9c2d2', blue[0], 'w', 'gz'); small(64, 24, '#e2d3ae', red[0], 'w'); small(50, -52, maroon, blue[1], 'w');
  // โรงเก็บของหลังคาเทาทางเหนือ
  { const x = 22, z = -56; reserve(x, z, 19, 13); yards.push([x, z, 18, 12]); box(x, 0, z, 15, .15, 10, '#a3a8ae'); const G = [4, 0, 3.8], c = '#a58d6d'; wall('x', x, z - 4.8, .15, 15, 5, c, G); wall('x', x, z + 4.8, .15, 15, 5, c, G); wall('z', x - 7.3, z, .15, 9.2, 5, c, [2, 1.4, 2.6]); wall('z', x + 7.3, z, .15, 9.2, 5, c, [2, 1.4, 2.6]); roofing(x, 5.15, z, 15.8, 11, 4, .45, gray[0], gray[1]); crate(x - 5, z - 2, 1.5, .15); crate(x + 5, z + 2.4, 1.6, .15); loot.push([x - 3, .15, z + 2.5], [x + 3, .15, z - 2]); }
  // ถังน้ำแปดเหลี่ยมสีขาว
  reserve(14, 19, 8, 8); yards.push([14, 19, 8, 8]); box(14, 0, 19, 5, 3.6, 5, '#e4e8ea', { shape: 'cyl', surf: 7 }); deco(14, 3.6, 19, 5.6, .3, 5.6, '#b3b8bd', { shape: 'cyl', surf: 8 }); deco(14, 3.9, 19, 5, .8, 5, '#c3cdd1', { shape: 'dome', surf: 8 });

  // ซากอาคารสี่เหลี่ยมมีลานกลาง
  { const x = -44, z = -48, c = '#c9c2b2', o = { surf: 8 }; reserve(x, z, 26, 24); yards.push([x, z, 24, 24]);
    box(x, 0, z - 7, 18, 2.8, 4, c, o); box(x - 7, 0, z, 4, 2.8, 10, c, o); box(x - 5.5, 0, z + 7, 7, 2.8, 4, c, o); box(x + 5.5, 0, z + 7, 7, 2.8, 4, c, o); box(x + 7, 0, z - 3.2, 4, 2.8, 3.6, c, o); box(x + 7, 0, z + 3.7, 4, 2.8, 2.6, c, o);
    for (let i = 0; i < 5; i++) box(x - 3.6 + i * .8, 0, z - 4.2, .8, 2.8 - i * .55, 1.6, '#b8b0a0', o); for (const [a, b, w, d] of [[0, -8.8, 18, .4], [-8.8, 0, .4, 18], [-5.5, 8.8, 7, .4], [5.5, 8.8, 7, .4], [8.8, -5, .4, 7]]) box(x + a, 2.8, z + b, w, 1, d, '#d8cfbb', o);
    box(x - 7, 2.8, z - 7, 2, 3.4, 2, '#d8cfbb', o); box(x - 7, 6.2, z - 7, 1, 1.6, 1, '#b8b0a0', o); loot.push([x, 0, z], [x + 3, 2.8, z - 7], [x - 7, 2.8, z + 2], [x + 6, 0, z + 10]); crate(x + 3, z + 2); }

  // เนินหินกับโบสถ์หินยอดแหลม
  const X = -53, Z = 0, top = 5; reserve(X, Z, 38, 34);
  for (let i = 0; i < 5; i++) box(X, i, Z, 34 - i * 3.5, 1, 30 - i * 3.6, ['#8aa746', '#93b04c'][i % 2], { surf: 11 });
  for (let i = 0; i < 5; i++) for (let k = 0; k < 40 - i * 4; k++) { const w = 34 - i * 3.5, d = 30 - i * 3.6, t = rnd() * 2 * (w + d), s = 1.5 + rnd() * 2.1; const [a, b] = t < w ? [t - w / 2, -d / 2] : t < 2 * w ? [t - 1.5 * w, d / 2] : t < 2 * w + d ? [-w / 2, t - 2 * w - d / 2] : [w / 2, t - 2 * w - 1.5 * d]; if (i > 3 && Math.abs(b) < 2.4 && a > 0) continue; deco(X + a, i - .15, Z + b, s * 1.3, .9 + rnd() * .4, s, ['#8d8a80', '#a39a88', '#7f7b74'][k % 3], { shape: 'blob', surf: 8, ry: rnd() * 3 }); }
  { const st = '#b4b1b8', s2 = '#9d9aa3', o = { surf: 12 }, tx = X + 5.6; box(X - .5, top, Z, 18.4, .25, 10, '#a3a8ae'); const y = top + .25;
    const sw = (ax, x, z, yy, len, h, gap) => wall(ax, x, z, yy, len, h, st, gap, .7);
    for (const s of [-1, 1]) { for (const [a, l, h, g] of [[-7.3, 3.4, 5.2, null], [-3.9, 3.4, 5.6, [1.1, 1.3, 4.2]], [-.5, 3.4, 4.7, [1.1, 1.3, 4.2]], [2.3, 2.2, 5.4, null]]) sw('x', X + a, Z + s * 4, y, l, h, g); for (const a of [-8.6, -5.6, -2.2, 1.2]) box(X + a, y, Z + s * 4.5, .8, 3.6, .7, s2, o); }
    sw('z', X - 8.7, Z, y, 7.3, 6, [1.6, 1.4, 4.4]); box(X - 6.8, y, Z, 1.2, 1.1, 2.6, '#c9c2b2', { surf: 8 }); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) box(X - 4 + i * 3, y, Z + s * 2, .7, .7, 2, '#9b6b40');
    // หอระฆัง
    const H = [6.2, 5, 5.4]; let yy = y, w = 5.4; const tier = (h, gx, gz) => { const l = w - 1.4; for (const s of [-1, 1]) { sw('x', tx, Z + s * (w / 2 - .35), yy, l, h, gz); sw('z', tx + s * (w / 2 - .35), Z, yy, l, h, gx); for (const r of [-1, 1]) box(tx + s * (w / 2 - .35), yy, Z + r * (w / 2 - .35), .95, h, .95, s2, o); } yy += h; deco(tx, yy - .15, Z, w + .7, .45, w + .7, s2, o); if (h > 5.1 && yy > 14) box(tx, yy, Z, w - .2, .3, w - .2, s2, o); w -= .35; };
    for (const s of [-1, 1]) for (const r of [-1, 1]) { deco(tx + s * 2.35, y + 3.6, Z + r * 1.0, .7, .7, .5, st, o); }
    tier(H[0], [2.6, 0, 4.4], null); box(tx, yy, Z, w - 1, .3, w - 1, s2, o); tier(H[1], [.9, 1.4, 3.6], [.9, 1.4, 3.6]); tier(H[2], [1.7, .8, 4.5], [1.7, .8, 4.5]);
    for (const s of [-1, 1]) for (const r of [-1, 1]) deco(tx + s * 2.1, yy, Z + r * 2.1, .8, 2.6, .8, s2, { shape: 'spire', surf: 12 });
    deco(tx, yy, Z, 4.3, 11.5, 4.3, '#5b5a6c', { shape: 'spire', surf: 5 }); deco(tx, yy + 11.3, Z, .12, 1.5, .12, '#c9a545'); deco(tx, yy + 12.1, Z, .7, .12, .12, '#c9a545');
    loot.push([X - 5, y, Z], [X, y, Z + 1], [X + 1, y, Z - 2], [tx, y, Z], [X, top - 1, Z + 8.6], [X + 12, 1, Z + 3]); }

  // กำแพงหินเตี้ยแบ่งที่ มีช่องให้เดินผ่าน
  const low = (x, z, x2, z2) => { const ax = z === z2, a = ax ? x : z, b = ax ? x2 : z2; for (let q = a; q < b - .1; q += 3) { if (rnd() < .13) continue; const l = Math.min(3, b - q), h = .85 + rnd() * .3; ax ? box(q + l / 2, 0, z, l, h, .5, '#b8b0a0') : box(x, 0, q + l / 2, .5, h, l, '#b8b0a0'); } };
  low(-24, 21, -8, 21); low(-24, 21, -24, 30); low(-24, -12, -18, -12); low(-22, 0, -22, 12); low(-24, 53, -6, 53); low(7, 1.5, 24, 1.5); low(21, 12, 21, 26); low(7, 27, 22, 27); low(51, -30, 51, -12); low(51, 12, 51, 38); low(8, 58, 24, 58); low(-60, 22, -40, 22);

  // พื้นดินแห้งสลับหญ้า และถนนลูกรัง
  const near = (x, z, [a, b, w, d], f) => clamp(1 - Math.max(0, Math.hypot(Math.max(0, Math.abs(x - a) - w / 2), Math.max(0, Math.abs(z - b) - d / 2))) / f, 0, 1);
  const fields = [[-50, 45, 22, 20], [38, -62, 10, 6]], inField = (x, z) => fields.some(f => Math.abs(x - f[0]) <= f[2] / 2 && Math.abs(z - f[1]) <= f[3] / 2);
  const dirt = (x, z) => { const n = Math.sin(x * .11 + Math.sin(z * .083) * 2.1) * .5 + Math.sin(z * .147 + Math.sin(x * .061) * 2.4) * .5 + Math.sin(x * .37 + z * .29) * .22; let v = .3 + n * .42; for (const t of tracks) v = Math.max(v, near(x, z, t, 3.2) * 1.05); for (const t of yards) v = Math.max(v, near(x, z, t, 4) * .82); v = Math.max(v, near(x, z, [0, 0, 8, 160], 3)); for (const t of fields) v = Math.max(v, near(x, z, t, 1)); return clamp(v, 0, 1); };
  deco(0, -3, 0, 440, 3, 440, '#8c9150', { surf: 10 }); // พื้นจริงแผ่นเดียว ส่วนแผ่นย่อยใช้วาดแผนที่ย่อ
  for (let i = -22; i <= 22; i++) for (let j = -22; j <= 22; j++) { const x = i * 4, z = j * 4; if (Math.hypot(x, z) > 90) continue; const k = rnd() * 3 | 0, v = dirt(x, z); deco(x, -3, z, 4, 3, 4, inField(x, z) ? ['#b0905c', '#a88854', '#b89864'][k] : v > .55 ? ['#b39c78', '#ac9470', '#baa480'][k] : ['#8c9150', '#858b4b', '#949956'][k], { hide: true }); }
  deco(0, 0, 0, 7.6, .05, 172, '#9b958c', { surf: 3 }); for (const s of [-1, 1]) deco(s * 1.7, .05, 0, .9, .012, 172, '#87817a', { surf: 3 }); // ถนนเก่ามีรอยล้อ
  for (const [x, z, w, d] of tracks) deco(x, 0, z, w, .022, d, '#b39668', { surf: 10 });
  for (let i = 0; i < 9; i++) { const z = -70 + i * 17.5, x = 5.6; box(x, 0, z, .28, 7.2, .28, '#7a4f2d'); deco(x, 6.4, z, 2.2, .16, .16, '#7a4f2d'); for (const s of [-.9, .9]) deco(x + s, 6.56, z, .12, .22, .12, '#e4e8ea'); if (i < 8) for (const s of [-.9, .9]) deco(x + s, 6.55, z + 8.75, .035, .035, 17.5, '#23272d'); }

  // ทุ่งข้าวกับฟางก้อน รถไถ
  for (const [fx, fz, w, d] of fields) {
    for (let a = -w / 2 + .8; a < w / 2; a += 1.7) for (let b = -d / 2 + .8; b < d / 2; b += 1.7) { const x = fx + a + (rnd() - .5) * .8, z = fz + b + (rnd() - .5) * .8; deco(x, 0, z, .5, .75 + rnd() * .4, .5, '#d9b44a'); }
    for (let i = 0; i < 3; i++) { const x = fx + (rnd() - .5) * w * .7, z = fz + (rnd() - .5) * d * .7; box(x, 0, z, 2.2, 1.4, 1.5, '#e3bd55'); } loot.push([fx + w * .3, 0, fz - d * .3]);
  }
  reserve(-24, 47, 6, 5); box(-24, .5, 47, 2.8, .9, 1.3, '#c4452a'); box(-24.9, 1.4, 47, 1.1, 1.3, 1.2, '#c4452a'); for (const s of [-1, 1]) { deco(-24.9, 0, 47 + s * .85, 1.5, 1.5, .4, '#23272d', { surf: 0 }); deco(-23, 0, 47 + s * .7, .8, .8, .3, '#23272d'); } deco(-23.2, 1.4, 47, .12, .9, .12, '#23272d');
  reserve(8, 24, 4, 4); for (const s of [0, 1.4]) box(8.4, 0, 24 + s, 1, 1.2, 1, '#8c4a38', { shape: 'cyl', surf: 0 });

  // รั้วรอบเมืองและเขาไกล ๆ
  for (let i = 0; i < 120; i++) { const a = i / 120 * TAU, x = Math.cos(a) * 80, z = Math.sin(a) * 80; if (main(x)) continue; deco(x, 0, z, .3, 1.5, .3, '#8a5a33'); if (!main(Math.cos(a + TAU / 240) * 80)) for (const y of [.5, 1.05]) deco(Math.cos(a + TAU / 240) * 80, y, Math.sin(a + TAU / 240) * 80, .12, .2, 4.2, '#a8764a', { ry: -(a + TAU / 240) }); }
  for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) box(i * 2.6, 0, s * 79.6, 2.4, 1.2, .8, i ? '#f0382b' : '#ffffff');
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + rnd() * .1, r = 125 + rnd() * 45, w = 34 + rnd() * 26; if (Math.abs(Math.cos(a) * r) < 24) continue; deco(Math.cos(a) * r, -1, Math.sin(a) * r, w, 5, w, ['#86a243', '#7d993e', '#8fac49'][i % 3]); }

  // ต้นไม้ใหญ่ทรงพุ่ม เบิร์ช และที่กำบัง
  const near2 = (x, z, p) => taken.some(t => x > t[0] - p && x < t[2] + p && z > t[1] - p && z < t[3] + p), onTrack = (x, z) => tracks.some(t => Math.abs(x - t[0]) < t[2] / 2 + 1 && Math.abs(z - t[1]) < t[3] / 2 + 1), free = (x, z, p) => !near2(x, z, p) && !inField(x, z) && !onTrack(x, z);
  const oak = (x, z, s = 1) => { box(x, 0, z, .75 * s, 3.1 * s, .75 * s, '#7a4f2d'); box(x, 2.8 * s, z, 4 * s, 2.3 * s, 4 * s, '#46b34a'); for (const [a, b, c] of [[1.3, .5, 3.4], [-1.2, -.8, 3.8], [.1, 1.2, 4.6], [-.4, .3, 5]]) deco(x + a * s, c * s, z + b * s, 2.5 * s, 1.6 * s, 2.5 * s, '#2f9e44'); };
  const birch = (x, z) => { box(x, 0, z, .45, 3, .45, '#f1efe8'); for (const y of [.8, 1.6, 2.3]) deco(x, y, z, .48, .16, .48, '#3a3a3a'); box(x, 2.7, z, 2.6, 1.7, 2.6, '#c3b13c'); box(x, 4.4, z, 1.6, .9, 1.6, '#d1c04a'); };
  const pine = (x, z, s = 1) => { box(x, 0, z, .6 * s, 1.6 * s, .6 * s, '#7a4f2d'); for (let i = 0; i < 4; i++) box(x, (1.4 + i * 1.15) * s, z, (3.2 - i * .75) * s, 1.15 * s, (3.2 - i * .75) * s, i % 2 ? '#3f7d47' : '#356e3e'); };
  for (const [x, z, s] of [[-8, 17.5, 1.5], [-20, 26, 1.1], [-19.5, 41, 1.3], [-20, -36, 1.1], [7.8, 12, 1], [21, -48, 1], [35.6, 25, 1.1], [51.5, 5, 1.2], [36, -49, 1.1], [-33, 2, 1.1], [-34, 48, 1.2], [21.8, 42, 1]]) { reserve(x, z, 4, 4); oak(x, z, s); }
  for (let i = 0, n = 0; i < 1400 && n < 52; i++) {
    const a = rnd() * TAU, r = Math.sqrt(rnd()) * 75, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(x) < 7 || !free(x, z, 1.4)) continue; reserve(x, z, 4, 4); n++;
    if (n % 6 < 2) oak(x, z, .8 + rnd() * .35); else if (n % 6 === 2) birch(x, z); else if (n % 6 === 3) { crate(x, z); if (rnd() < .5) crate(x + 1.6, z, 1.1); loot.push([x - 1.6, 0, z]); }
    else if (n % 6 === 4) deco(x, -.1, z, 2, 1.1, 1.7, '#8d8a80', { shape: 'blob', surf: 8 }); else { box(x, 0, z, 4.4, 1.2, .6, '#b8b0a0'); box(x + .8, 1.2, z, 1.6, .4, .6, '#a39a88', { surf: 8 }); }
  }
  for (let i = 0; i < 40; i++) { const a = rnd() * TAU, r = 87 + rnd() * 24, x = Math.cos(a) * r; if (Math.abs(x) > 8) (i % 3 ? oak : pine)(x, Math.sin(a) * r, 1 + rnd() * .5); }
  return dirt;
}
