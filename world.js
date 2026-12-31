// โลกของเกม: แผนที่เกาะ การชน และรูปทรงตัวละคร/อาวุธ
const TAU = Math.PI * 2, R = 0.42, H = 1.85, STEP = 1.05, ISLE = 78;
const rngOf = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

function makeWorld(kind) {
  const vis = [], solid = [], loot = [], taken = [];
  const places = kind ? [
    ['โบสถ์บนเนิน', -52, 8], ['ถนนใหญ่', 0, 0], ['ย่านบ้านแน่น', 33, 1], ['แถวบ้านริมถนน', -21, 20], ['โกดัง', 35, 48], ['ปั๊มน้ำมัน', 11, -53],
    ['สนามเพลาะ', -22, 58], ['ทุ่งข้าวสาลี', -37, 32], ['บ้านไร่', -48, 44], ['หอน้ำ', 54, 6]] : [
    ['โรงเรียน', 0, -44], ['ตลาดนัด', 42, 6], ['ท่าเรือ', 4, 60], ['หมู่บ้าน', -46, 14],
    ['เขาหิน', -42, -42], ['ทุ่งนา', 42, -42], ['ศาลากลาง', 0, 6], ['หอคอย', 42, 44]];
  const rnd = rngOf(77);

  // x,z = กลางกล่อง, y = ฐานกล่อง
  function box(x, y, z, w, h, d, c, o = {}) {
    vis.push({ x, y: y + h / 2, z, w, h, d, c, ry: o.ry || 0, rz: o.rz || 0 });
    if (o.solid !== false) solid.push([x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2]);
  }
  const deco = (x, y, z, w, h, d, c, o = {}) => box(x, y, z, w, h, d, c, { ...o, solid: false });
  const reserve = (x, z, w, d) => taken.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);

  // กำแพงมีช่อง: ax 'x' ยาวตามแกน x
  function wall(ax, x, z, y, len, h, c, gap) {
    const T = .4, put = (o, yy, l, hh) => l > .05 && hh > .05 &&
      (ax === 'x' ? box(x + o, yy, z, l, hh, T, c) : box(x, yy, z + o, T, hh, l, c));
    if (!gap) return put(0, y, len, h);
    const [w, a, b] = gap, s = (len - w) / 2;
    put(-(w + s) / 2, y, s, h); put((w + s) / 2, y, s, h);
    put(0, y, w, a); put(0, y + b, w, h - b);
  }
  function house(x, z, w, d, c, roof, door) {
    const h = 3.3, y = .4, D = [2.2, 0, 2.6], W = [2.2, 1.15, 2.4];
    reserve(x, z, w + 4, d + 4);
    box(x, 0, z, w + .6, y, d + .6, '#b98a57');
    wall('x', x, z - d / 2 + .2, y, w, h, c, door === 'n' ? D : W);
    wall('x', x, z + d / 2 - .2, y, w, h, c, door === 's' ? D : W);
    wall('z', x - w / 2 + .2, z, y, d - .8, h, c, door === 'w' ? D : W);
    wall('z', x + w / 2 - .2, z, y, d - .8, h, c, door === 'e' ? D : W);
    const n = 5;
    for (let i = 0; i < n; i++) box(x, y + h + i * .6, z, w + 1.6, .6, (d + 1.6) * (1 - i / n), i % 2 ? roof[1] : roof[0]);
    box(x - w / 2 + 1.2, y, z - d / 2 + 1.2, 1.2, .9, 1.2, '#d9a05b');
    loot.push([x, y, z], [x + w / 2 - 1.5, y, z + d / 2 - 1.5]);
  }
  const crate = (x, z, s = 1.5, y = 0) => { box(x, y, z, s, s, s, '#d9973f'); deco(x, y + s * .42, z, s + .06, s * .16, s + .06, '#a8692a'); };
  function palm(x, z) {
    const h = 4.5 + rnd() * 2, lx = (rnd() - .5) * .3, lz = (rnd() - .5) * .3;
    for (let i = 0; i < 5; i++) deco(x + lx * i, h / 5 * i, z + lz * i, .55 - i * .04, h / 5 + .05, .55 - i * .04, i % 2 ? '#9c6b3c' : '#b07c48');
    solid.push([x - .3, 0, z - .3, x + .3, h, z + .3]);
    const tx = x + lx * 4, tz = z + lz * 4;
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; deco(tx + Math.cos(a) * 1.3, h - .15, tz - Math.sin(a) * 1.3, 2.7, .22, .75, i % 2 ? '#2f9e44' : '#51b848', { ry: a, rz: -.32 }); }
    deco(tx + .35, h - .5, tz, .45, .45, .45, '#7a4a21'); deco(tx - .3, h - .5, tz + .25, .45, .45, .45, '#7a4a21');
  }
  function tree(x, z) {
    const s = .8 + rnd() * .5;
    box(x, 0, z, .7 * s, 2.4 * s, .7 * s, '#8a5a33');
    box(x, 2.2 * s, z, 3.4 * s, 1.5 * s, 3.4 * s, '#2f9e44'); box(x, 3.7 * s, z, 2.3 * s, 1.2 * s, 2.3 * s, '#46b34a');
    if (rnd() < .5) for (const [a, b] of [[1.72, .4], [-1.72, -.6]]) deco(x + a * s, 2.6 * s, z + b * s, .35, .35, .35, '#ffb02e');
  }
  function tuktuk(x, z, c, ry = 0) {
    const f = ry ? 1 : 0, P = (a, y, b, w, h, d, k, s) => f ? box(x + b, y, z + a, d, h, w, k, { solid: s }) : box(x + a, y, z + b, w, h, d, k, { solid: s });
    reserve(x, z, 5, 5);
    P(0, .45, 0, 3.2, .6, 1.7, c, true); P(-.9, 1.05, 0, 1.2, .8, 1.6, '#23334a', true);
    P(.1, 2.3, 0, 3, .22, 1.8, '#ffd21f', true); P(1.45, 1.05, 0, .15, .9, 1.4, '#bfe9f7', false);
    for (const a of [-1.3, 1.3]) for (const b of [-.8, .8]) { P(a, 1, b, .12, 1.4, .12, '#e9eef2', false); P(a * .8, 0, b, .8, .8, .25, '#222b36', false); }
    P(1.68, .7, 0, .15, .28, .4, '#fff6c2', false);
  }
  function stall(x, z, c) {
    reserve(x, z, 5, 4);
    box(x, 0, z, 3.4, 1.15, 1.4, '#c78b52');
    for (const a of [-1.8, 1.8]) for (const b of [-1.1, 1.1]) box(x + a, 0, z + b, .18, 2.7, .18, '#f3f3f3');
    for (let i = 0; i < 6; i++) box(x - 1.75 + i * .7, 2.7, z, .7, .2, 3, i % 2 ? '#ffffff' : c);
    const fr = ['#ff5a3c', '#ffc72e', '#7bc043', '#ff8fb1'];
    for (let i = 0; i < 6; i++) deco(x - 1.35 + i * .54, 1.15, z + (i % 2 ? .25 : -.25), .4, .35, .4, fr[i % 4]);
  }
  function boat(x, z, c) {
    box(x, -1, z, 2.6, 1.3, 7, c); box(x, -.6, z - 4, 1.6, 1.4, 1.4, c); deco(x, .3, z - 4.8, .5, 1.6, .5, '#ffd21f');
    box(x, .3, z + 1.2, 1.9, 1.5, 2.6, '#fff'); box(x, 1.8, z + 1.2, 2.3, .2, 3.2, '#f0382b');
  }

  if (kind) buildTown({ box, deco, wall, house, crate, reserve, loot, taken, rnd });
  else {
  // พื้นเกาะ
  const road = (x, z) => Math.abs(x) < 3 && Math.abs(z) < 62 || Math.abs(z - 6) < 3 && Math.abs(x) < 62;
  for (let i = -22; i <= 22; i++) for (let j = -22; j <= 22; j++) {
    const x = i * 4, z = j * 4, r = Math.hypot(x, z) + Math.sin(Math.atan2(z, x) * 5) * 2.4;
    if (r > 87) continue;
    const g = ['#62c04a', '#5ab845', '#6ac850'], s = ['#f7dc8a', '#f3d47c', '#fbe29a'], k = rnd() * 3 | 0;
    deco(x, -3, z, 4, 3, 4, r > 72 ? s[k] : road(x, z) ? ['#e8c98f', '#e2c186', '#edd09a'][k] : g[k]);
  }

  // ศาลากลาง
  reserve(0, 6, 18, 18);
  box(0, 0, 6, 13, .5, 13, '#d8cfbb'); box(0, .5, 6, 11, .5, 11, '#cbbfa6');
  for (const a of [-4.6, 4.6]) for (const b of [-4.6, 0, 4.6]) box(a, 1, 6 + b, .7, 3.6, .7, '#f0382b');
  for (let i = 0; i < 6; i++) box(0, 4.6 + i * .6, 6, 12.6 - i * .9, .6, 12.6 * (1 - i / 6), i % 2 ? '#ffb01f' : '#e8542f');
  for (const a of [-5.8, 5.8]) { deco(a, 5.2, 6, .4, 3.6, .5, '#ffd21f'); deco(a, 8.6, 6, .4, .9, .9, '#ffd21f'); }
  loot.push([0, 1, 6], [3, 1, 9], [-3, 1, 3]);
  tuktuk(9, -2, '#1c7ed6'); tuktuk(-9, 14, '#e64980', 1); tuktuk(14, 14, '#2f9e44', 1);

  // โรงเรียน 2 ชั้น มีบันไดด้านข้าง
  reserve(0, -46, 38, 24);
  box(0, 0, -50, 26, .3, 10, '#d8d2c4');
  for (const [ox, wd] of [[-8.6, 8.6], [0, 8.6], [8.6, 8.6]]) {
    wall('x', ox, -45.2, .3, wd, 3.4, '#ffe9b3', [2.4, 0, 2.7]); wall('x', ox, -54.8, .3, wd, 3.4, '#ffe9b3', [3, 1.2, 2.5]);
    loot.push([ox, .3, -51]); box(ox - 2, .3, -52, 1.6, .9, 1, '#b9854e'); box(ox + 2, .3, -52, 1.6, .9, 1, '#b9854e');
  }
  for (const a of [-12.9, -4.3, 4.3, 12.9]) wall('z', a, -50, .3, 9.2, 3.4, '#ffd98a');
  box(0, 3.7, -50, 26.8, .4, 10.8, '#2b7fc4');
  for (const [a, b, w, d] of [[0, -55.2, 26.8, .3], [0, -44.8, 26.8, .3], [-13.2, -50, .3, 10.8]]) box(a, 4.1, b, w, 1.15, d, '#fff');
  for (let i = 0; i < 8; i++) box(14.1 + i * .9, 0, -50, .9, 4.1 - i * .5, 3, '#c9c2b2');
  box(-6, 4.1, -50, 5, 2.6, 4, '#ffe9b3'); box(-6, 6.7, -50, 5.6, .3, 4.6, '#f0382b');
  loot.push([5, 4.1, -50], [9, 4.1, -52], [-11, 4.1, -48]);
  box(0, 0, -38, 2, .4, 2, '#fff'); box(0, .4, -38, .18, 7, .18, '#e9eef2');
  ['#f0382b', '#ffffff', '#23418f', '#23418f', '#ffffff', '#f0382b'].forEach((c, i) => deco(1.3, 7.1 - i * .27, -38, 2.4, .27, .08, c));
  for (const a of [-11, 11]) { box(a, 0, -39, .2, 2.4, .2, '#f0382b'); box(a + (a < 0 ? 3 : -3), 0, -39, .2, 2.4, .2, '#f0382b'); deco(a + (a < 0 ? 1.5 : -1.5), 2.3, -39, 3.2, .2, .2, '#f0382b'); }

  // หมู่บ้าน
  const roofs = [['#e8542f', '#c9421f'], ['#2b7fc4', '#1f659f'], ['#8a5a33', '#a8703f']];
  [[-34, 20, 's', '#ffd6a5'], [-48, 22, 'e', '#a5e3d8'], [-60, 12, 'e', '#ffc2d1'], [-46, -4, 's', '#fff3b0'], [-32, -8, 's', '#cdb4f6'], [-58, -10, 'e', '#ffe0c2'], [-42, 36, 'n', '#b9e4ff']]
    .forEach(([x, z, dr, c], i) => house(x, z, 8, 7, c, roofs[i % 3], dr));
  tuktuk(-46, 8, '#f08c00');

  // ตลาดนัด
  ['#f0382b', '#1c7ed6', '#2f9e44', '#f08c00', '#e64980', '#7048e8', '#0ca5b0', '#f0382b'].forEach((c, i) => stall(30 + i % 4 * 8, i < 4 ? -4 : 15, c));
  loot.push([34, 0, -1], [46, 0, 12], [54, 0, 6], [38, 0, 18]);
  for (const [a, b] of [[32, 6], [40, 4], [48, 7]]) { reserve(a, b, 4, 4); crate(a, b); crate(a + 1.6, b + .5, 1); }

  // ท่าเรือ + ตู้สินค้า
  reserve(4, 60, 44, 22);
  box(0, -1, 78, 5, 1.1, 22, '#b07c48');
  for (let i = 0; i < 6; i++) for (const a of [-2.7, 2.7]) box(a, -3, 69 + i * 4, .4, 4, .4, '#8a5a33');
  boat(6, 82, '#f0382b'); boat(-6.4, 84, '#1c7ed6');
  [[-12, 56, '#f0382b'], [-12, 62, '#1c7ed6'], [14, 58, '#2f9e44'], [22, 62, '#f08c00'], [15, 65, '#7048e8']].forEach(([x, z, c], i) => {
    box(x, 0, z, 6.5, 2.6, 2.6, c); for (let k = 0; k < 6; k++) deco(x - 2.7 + k * 1.08, .15, z, .2, 2.3, 2.72, '#ffffff'); if (i % 2 === 0) box(x + 1, 2.6, z, 6.5, 2.6, 2.6, roofs[i % 3][0]);
  });
  for (const [a, b] of [[4, 57], [-5, 60], [8, 63]]) crate(a, b);
  loot.push([0, .1, 86], [-16, 0, 59], [18, 0, 61], [6, 0, 60]);

  // เขาหิน ขั้นละ 1 เมตร เดินขึ้นได้
  reserve(-42, -42, 34, 34);
  for (let i = 0; i < 7; i++) box(-42 + i * .6, i, -42 - i * .4, 28 - i * 3.6, 1, 28 - i * 3.6, ['#8d99a6', '#9aa6b2', '#a7b3be'][i % 3]);
  box(-46, 7, -46, 1.6, 1.8, 1.6, '#7b8794'); loot.push([-38, 7, -44], [-42, 7, -46], [-32, 2, -34], [-52, 1, -34]);

  // ทุ่งนา + ควาย
  reserve(42, -42, 34, 34);
  for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
    const x = 32 + a * 10, z = -52 + b * 10; deco(x, 0, z, 9, .06, 9, (a + b) % 2 ? '#7ed0c9' : '#a3d65c');
    for (let k = 0; k < 16; k++) deco(x - 3.4 + k % 4 * 2.2, 0, z - 3.4 + (k >> 2) * 2.2, .3, .7 + rnd() * .3, .3, '#c9e265');
  }
  for (let a = 0; a < 4; a++) { box(27 + a * 10, 0, -42, .9, .5, 30.9, '#b98a57'); box(42, 0, -57 + a * 10, 30.9, .5, .9, '#b98a57'); }
  for (const [x, z] of [[34, -48], [50, -36]]) {
    box(x, .9, z, 2.8, 1.4, 1.4, '#4a5260'); box(x + 1.8, 1.4, z, 1, 1, 1, '#565f6e'); for (const s of [-1, 1]) { deco(x + 1.8, 2.3, z + s * .7, .25, .25, .8, '#e6e0d0'); for (const l of [-1, 1]) deco(x + l, 0, z + s * .5, .4, .9, .4, '#3b424e'); }
  }
  for (const a of [-1.8, 1.8]) for (const b of [-1.8, 1.8]) box(42 + a, 0, -42 + b, .3, 2.7, .3, '#8a5a33');
  box(42, .5, -42, 4, .4, 4, '#b07c48'); for (let i = 0; i < 4; i++) box(42, 2.7 + i * .5, -42, 5.4 - i * 1.3, .5, 5.4 - i * 1.3, '#e3b550');
  loot.push([42, .9, -42], [32, .1, -52], [52, .1, -52], [52, .1, -32]);

  // หอคอยบันไดวน
  reserve(42, 44, 16, 16);
  for (const a of [-2.6, 2.6]) for (const b of [-2.6, 2.6]) box(42 + a, 0, 44 + b, .5, 6, .5, '#8a5a33');
  box(42, 6, 44, 7, .4, 7, '#d9973f');
  for (let i = 0; i < 12; i++) box(34.2 - 0 + i * .55 - 1.4 + 0, 0, 41.6 - .0, .55, .5 * (i + 1), 1.8, '#c78b52', { solid: true });
  for (const [a, b, w, d] of [[42, 40.65, 7, .3], [42, 47.35, 7, .3], [45.35, 44, .3, 7]]) box(a, 6.4, b, w, 1.15, d, '#fff');
  for (const a of [-3, 3]) for (const b of [-3, 3]) box(42 + a, 6.4, 44 + b, .25, 2.8, .25, '#8a5a33');
  for (let i = 0; i < 4; i++) box(42, 9.2 + i * .5, 44, 8 - i * 1.9, .5, 8 - i * 1.9, i % 2 ? '#c9421f' : '#e8542f');
  loot.push([43, 6.4, 44], [43, 0, 45]);

  // ต้นไม้และกำบัง
  const free = (x, z, p) => !taken.some(t => x > t[0] - p && x < t[2] + p && z > t[1] - p && z < t[3] + p);
  for (let i = 0, n = 0; i < 900 && n < 95; i++) {
    const a = rnd() * TAU, r = Math.sqrt(rnd()) * 77, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (road(x, z) || !free(x, z, 1.8)) continue;
    reserve(x, z, 4, 4); n++;
    if (r > 64) palm(x, z); else if (n % 5 < 3) tree(x, z);
    else if (n % 5 === 3) { crate(x, z); if (rnd() < .5) crate(x + 1.7, z, 1.1); loot.push([x - 1.6, 0, z + .5]); }
    else { box(x, 0, z, 4, 1.4, .8, '#c9c2b2'); box(x, 1.4, z, 1.6, .7, .8, '#b8b0a0'); loot.push([x, 0, z + 1.4]); }
  }

  }

  // ตารางค้นหาการชน
  const G = new Map(), C = 6;
  solid.forEach((b, i) => { for (let a = Math.floor((b[0] - R) / C); a <= Math.floor((b[3] + R) / C); a++) for (let c = Math.floor((b[2] - R) / C); c <= Math.floor((b[5] + R) / C); c++) { const k = a * 1000 + c; G.has(k) ? G.get(k).push(b) : G.set(k, [b]); } });
  // คืนค่าความสูงสุดของกล่องที่ชน หรือ -Infinity
  function hit(x, y, z) {
    let top = -Infinity; const l = G.get(Math.floor(x / C) * 1000 + Math.floor(z / C)); if (!l) return top;
    for (const b of l) if (x + R > b[0] && x - R < b[3] && z + R > b[2] && z - R < b[5] && y < b[4] - .001 && y + H > b[1] + .001 && b[4] > top) top = b[4];
    return top;
  }
  for (const l of loot) for (let i = 0; i < 6; i++) { const t = hit(l[0], l[1] + .02, l[2]); if (t === -Infinity) break; l[1] = t; } // ของที่จมอยู่ในกล่อง ยกขึ้นมาวางด้านบน
  function slab(b, ox, oy, oz, ix, iy, iz) {
    let a = (b[0] - ox) * ix, c = (b[3] - ox) * ix, lo = Math.min(a, c), hi = Math.max(a, c);
    a = (b[1] - oy) * iy; c = (b[4] - oy) * iy; lo = Math.max(lo, Math.min(a, c)); hi = Math.min(hi, Math.max(a, c));
    a = (b[2] - oz) * iz; c = (b[5] - oz) * iz; lo = Math.max(lo, Math.min(a, c)); hi = Math.min(hi, Math.max(a, c));
    return hi >= Math.max(lo, 0) ? Math.max(lo, 0) : Infinity;
  }
  const inv = v => 1 / (Math.abs(v) < 1e-7 ? 1e-7 : v);
  function ray(o, d, max) {
    const ix = inv(d.x), iy = inv(d.y), iz = inv(d.z); let t = d.y < 0 ? Math.min(max, -o.y / d.y) : max;
    if (t < 0) t = 0;
    for (const b of solid) { const h = slab(b, o.x, o.y, o.z, ix, iy, iz); if (h < t) t = h; }
    return t;
  }
  const rayBox = (b, o, d) => slab(b, o.x, o.y, o.z, inv(d.x), inv(d.y), inv(d.z));

  // ภาพ
  function build(top) {
    const scene = new THREE.Group(); top.add(scene);
    const m = new THREE.MeshLambertMaterial();
    m.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying float vUp;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;vUp=normalize(mat3(instanceMatrix)*normal).y;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying float vUp;')
        .replace('#include <color_fragment>', `#include <color_fragment>
        if(vUp>.98){vec2 g=fract(vW.xz)-.5;float d=length(g),w=fwidth(vW.x)+fwidth(vW.z),f=clamp(1.3-w*2.2,0.,1.);
          float ring=smoothstep(.36,.31,d)-smoothstep(.28,.23,d);
          diffuseColor.rgb*=1.+f*(smoothstep(.31,.28,d)*.07-ring*dot(normalize(g+.0001),vec2(.7,.7))*.24);}`);
    };
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), m, vis.length), o = new THREE.Object3D(), c = new THREE.Color();
    vis.forEach((b, i) => { o.position.set(b.x, b.y, b.z); o.rotation.set(0, b.ry, b.rz, 'YXZ'); o.scale.set(b.w, b.h, b.d); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.set(b.c)); });
    im.castShadow = im.receiveShadow = true; im.frustumCulled = false; scene.add(im);

    if (kind) { const f = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshLambertMaterial({ color: '#8fab49' })); f.rotation.x = -Math.PI / 2; f.position.y = -.06; scene.add(f); }
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.ShaderMaterial({
      uniforms: { t: { value: 0 } },
      vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
      fragmentShader: `varying vec3 w;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
      void main(){float a=atan(w.z,w.x),r=length(w.xz)+sin(a*5.)*2.4;vec3 c=mix(vec3(.36,.86,.86),vec3(.05,.62,.79),smoothstep(84.,125.,r));
      float n=h(floor(w.xz/2.));c+=.07*step(.8,sin(n*6.3+t*.9))*smoothstep(260.,60.,length(w.xz-cameraPosition.xz));
      c=mix(c,vec3(1.),smoothstep(1.6,0.,abs(r-91.-sin(t*.8+a*9.)*1.2))*.7);
      gl_FragColor=vec4(mix(c,vec3(.561,.863,.961),smoothstep(110.,330.,distance(w,cameraPosition))),1.);}` }));
    sea.rotation.x = -Math.PI / 2; sea.position.y = -1; sea.visible = !kind; scene.add(sea);

    const cl = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), 60), r = rngOf(5);
    for (let i = 0; i < 20; i++) { const a = r() * TAU, q = 110 + r() * 110, x = Math.cos(a) * q, z = Math.sin(a) * q, y = 48 + r() * 30; for (let k = 0; k < 3; k++) { o.position.set(x + (k - 1) * 9, y + (k === 1 ? 2 : 0), z + (k - 1) * 3); o.rotation.set(0, 0, 0); o.scale.set(14, k === 1 ? 7 : 4, 10); o.updateMatrix(); cl.setMatrixAt(i * 3 + k, o.matrix); } }
    cl.frustumCulled = false; scene.add(cl);
    return { sea, group: scene };
  }
  // แผนที่ย่อ
  function mapCanvas(S = 360) {
    const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), k = S / 200;
    g.fillStyle = kind ? '#8fab49' : '#19a7cc'; g.fillRect(0, 0, S, S); g.translate(S / 2, S / 2); g.scale(k, k);
    [...vis].filter(b => b.y + b.h / 2 < 40 && b.w * b.d > .9 && Math.hypot(b.x, b.z) < 98).sort((a, b) => a.y + a.h / 2 - b.y - b.h / 2).forEach(b => { g.save(); g.translate(b.x, b.z); g.rotate(-b.ry); g.fillStyle = b.c; g.fillRect(-b.w / 2, -b.d / 2, b.w + .1, b.d + .1); g.restore(); });
    return c;
  }
  return {
    hit, ray, rayBox, build, mapCanvas, loot, places, solid, vis, pier: !kind,
    cars: kind ? [[2, 14, 0], [2, -20, Math.PI], [-24, 0, 1.57], [33, 0, -1.57], [16, -53, 1.57], [-2, 56, 0]] : [[0, 27, 0], [-24, 6, 1.57], [25, 6, -1.57], [0, -24, 3.14], [0, 48, 0], [-50, 6, 1.57]],
  };
}
const MAPS = [{ n: 'เกาะไทย', d: 'ศาลา โรงเรียน ตลาด ท่าเรือ', sky: '#8fdcf5' }, { n: 'โพชินกิบล็อก', d: 'เมืองบ้านแน่น โบสถ์ ทุ่งข้าว', sky: '#a9d8ea' }];
const WORLDS = window.THREE ? [makeWorld(0), makeWorld(1)] : [];
let World = WORLDS[0];

// หนามแหลม: จากฐานไปปลาย ใช้ทำผมทรงนักสู้
const spike = (bx, by, bz, tx, ty, tz, r, col) => ({ b: [bx, by, bz], t: [tx, ty, tz], r, col });
function spikeGeo({ b, t, r, r2 = 0, n = 4, fx = 1 }) {
  const B = new THREE.Vector3(...b), T = new THREE.Vector3(...t), d = T.clone().sub(B), L = d.length();
  const g = new THREE.CylinderGeometry(r2, r, L, n).toNonIndexed(); g.scale(fx, 1, 1); g.translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.divideScalar(L))); g.translate(...b); g.computeVertexNormals(); return g;
}
// รวมกล่องหลายสีเป็นชิ้นเดียว: [x,y,z,w,h,d,สี] โดย x,y,z คือจุดกลาง
function boxesGeo(list) {
  const P = [], N = [], K = [], c = new THREE.Color();
  for (const e of list) {
    const [x, y, z, w, h, d, col] = e.b ? [0, 0, 0, 0, 0, 0, e.col] : e, g = e.b ? spikeGeo(e) : new THREE.BoxGeometry(w, h, d).toNonIndexed(), p = g.attributes.position.array, n = g.attributes.normal.array; c.set(col.replace('!', ''));
    for (let i = 0; i < p.length; i += 3) { P.push(p[i] + x, p[i + 1] + y, p[i + 2] + z); N.push(n[i], n[i + 1], n[i + 2]); K.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3));
  return g;
}

// อาวุธ: ส่วนที่สีขึ้นต้นด้วย ! ใช้วัสดุเรืองแสง
const glowing = e => (e.b ? e.col : e[6])[0] === '!';
function gunGeo(list) { const a = list.filter(e => !glowing(e)), b = list.filter(glowing), g = boxesGeo([...a, ...b]), n = a.length ? boxesGeo(a).attributes.position.count : 0; g.addGroup(0, n, 0); g.addGroup(n, g.attributes.position.count - n, 1); return g; }
const gunMat = () => gunMat.m ||= [partMat(), new THREE.MeshBasicMaterial({ vertexColors: true })];
const WEAPONS = [
  { n: 'ดาบโฟม', melee: 1, dmg: 60, cd: .45, range: 3, geo: [[0, -.02, .02, .1, .1, .3, '#8a5a33'], [0, 0, -.16, .4, .12, .08, '#ffd21f'], [0, 0, -.72, .13, .08, 1.05, '#28c3e8']] },
  { n: 'ปืนพก', dmg: 20, cd: .26, mag: 12, rel: 1.1, sp: .012, range: 70, geo: [[0, .06, -.2, .13, .16, .5, '#1c7ed6'], [0, -.12, 0, .12, .26, .16, '#23334a'], [0, .06, -.49, .15, .18, .08, '#ff7a1a']] },
  { n: 'ปืนกล', dmg: 20, cd: .14, mag: 30, rel: 1.7, sp: .022, range: 90, auto: 1, geo: [[0, .06, -.3, .15, .2, .95, '#2f9e44'], [0, -.14, .02, .12, .28, .16, '#23334a'], [0, -.18, -.38, .11, .34, .18, '#ffd21f'], [0, .04, .3, .12, .2, .3, '#23334a'], [0, .06, -.86, .13, .14, .2, '#ff7a1a'], [0, .2, -.2, .06, .08, .2, '#23334a']] },
  { n: 'ลูกซอง', dmg: 18, cd: .85, mag: 6, rel: 1.9, sp: .075, pel: 8, range: 32, geo: [[0, .06, -.35, .2, .16, .9, '#f0382b'], [0, -.07, -.42, .16, .1, .4, '#8a5a33'], [0, -.05, .15, .14, .22, .45, '#8a5a33'], [0, .06, -.85, .23, .2, .14, '#ff7a1a']] },
  { n: 'ปืนส่อง', dmg: 120, cd: 1.3, mag: 5, rel: 2.1, sp: .001, range: 170, zoom: 1, geo: [[0, .04, -.45, .12, .14, 1.35, '#7048e8'], [0, .2, -.2, .13, .13, .45, '#23334a'], [0, -.05, .25, .13, .24, .4, '#23334a'], [0, -.14, -.02, .11, .24, .14, '#23334a'], [0, .04, -1.15, .15, .17, .14, '#ff7a1a']] },
  { n: 'ปืนรัวจิ๋ว', dmg: 20, cd: .1, mag: 25, rel: 1.3, sp: .05, range: 42, auto: 1, geo: [[0, .06, -.2, .16, .2, .6, '#ff5a8a'], [0, -.14, .02, .12, .26, .15, '#23334a'], [0, -.2, -.2, .1, .36, .12, '#ffffff'], [0, .06, -.55, .13, .14, .14, '#ff7a1a']] },
  { n: 'จรวดโฟม', dmg: 130, cd: 1.2, mag: 1, rel: 2.2, sp: .004, range: 85, boom: 4.5, geo: [[0, .1, -.3, .26, .26, 1.3, '#0ca5b0'], [0, -.14, 0, .12, .26, .16, '#23334a'], [0, .1, -1.0, .34, .34, .16, '#ff7a1a'], [0, .1, .4, .32, .32, .14, '#23334a'], [0, .3, -.2, .06, .14, .2, '#ffd21f']] },
];
const COLORS = ['#f0382b', '#1c7ed6', '#2f9e44', '#f08c00', '#e64980', '#7048e8', '#0ca5b0', '#5c4033'];
const HATS = ['งอบ', 'แก๊ป', 'มงกุฎ', 'ผมตั้ง', 'นักสู้', 'เจ้าหญิงแมว', 'เจ้าหญิงหูฟัง', 'เจ้าหญิงราตรี'], FIGHTER = 4, OUTFITS = {};
const HATGEO = [
  c => [[0, .3, 0, 1, .1, 1, '#e3b550'], [0, .4, 0, .72, .12, .72, '#d9a53f'], [0, .51, 0, .42, .12, .42, '#e3b550']],
  c => [[0, .33, 0, .6, .2, .6, c], [0, .27, -.42, .5, .07, .3, '#fff']],
  c => [[0, .32, 0, .58, .14, .58, '#ffd21f'], ...[[-.22, -.22], [.22, -.22], [-.22, .22], [.22, .22]].map(([a, b]) => [a, .47, b, .13, .2, .13, '#ffd21f']), [0, .33, -.3, .12, .1, .05, '#f0382b']],
  c => [[0, .32, .03, .58, .14, .56, '#2a1c14'], [-.15, .46, 0, .15, .18, .4, '#2a1c14'], [.1, .5, 0, .17, .26, .44, '#2a1c14']],
];
// ชุดนักสู้ผมแหลม: สีผมและแขนตามสีที่เลือก
function fighterGeo(color) {
  const mix = (k, to) => '#' + new THREE.Color(color === '#f0382b' ? '#cf1f4c' : color).lerp(new THREE.Color(to), k).getHexString();
  const c = mix(0, '#000'), dk = mix(.32, '#1a0510'), lt = mix(.22, '#ffffff'), skin = '#f2bd94', sk2 = '#d99a72', blue = '#2f55c8', navy = '#1d2f6e', gold = '#b8982c', gd = '#8f741c', ink = '#1b1420';
  const S = spike, m = (l) => l.flatMap(a => [a, S(-a.b[0], a.b[1], a.b[2], -a.t[0], a.t[1], a.t[2], a.r, a.col)]);
  return {
    head: boxesGeo([[0, 0, 0, .54, .54, .54, skin],
      [-.13, .04, -.276, .13, .09, .02, '#ffffff'], [.13, .04, -.276, .13, .09, .02, '#ffffff'], [-.1, .04, -.285, .06, .09, .02, '#d98a12'], [.1, .04, -.285, .06, .09, .02, '#d98a12'],
      [-.17, .12, -.285, .12, .05, .03, ink], [-.08, .09, -.285, .1, .05, .03, ink], [.17, .12, -.285, .12, .05, .03, ink], [.08, .09, -.285, .1, .05, .03, ink], [0, -.05, -.285, .06, .08, .03, sk2], [0, -.16, -.276, .16, .03, .02, '#7a3b2a'],
      [0, .26, .04, .64, .2, .6, c], [0, .02, .3, .62, .56, .14, dk], [-.3, .08, .1, .08, .4, .42, dk], [.3, .08, .1, .08, .4, .42, dk],
      S(0, .3, 0, .06, 1.08, .06, .27, c), S(-.04, .3, .16, -.2, .98, .34, .24, dk), S(.1, .3, .16, .3, .9, .3, .23, lt),
      ...m([S(.2, .3, -.04, .52, .86, -.02, .21, c), S(.26, .24, .06, .78, .6, .08, .2, lt), S(.28, .1, .12, .8, .26, .2, .19, c), S(.28, -.06, .16, .7, -.1, .3, .18, dk), S(.18, -.12, .28, .5, -.52, .42, .18, c), S(.26, .2, -.24, .33, -.46, -.34, .1, c)]),
      S(0, .12, .3, 0, .3, .86, .24, c), S(0, -.12, .3, .04, -.62, .56, .24, lt),
      S(.12, .34, -.24, .02, -.02, -.4, .11, lt), S(-.1, .34, -.24, -.2, .04, -.39, .12, c), S(.22, .34, -.22, .25, .06, -.38, .09, c)]),
    torso: boxesGeo([[0, 0, 0, .9, .74, .46, c], [-.165, .16, -.24, .3, .26, .05, skin], [.165, .16, -.24, .3, .26, .05, skin], [0, .33, -.235, .34, .1, .03, skin], [0, .16, -.236, .04, .24, .03, sk2],
      ...[-.02, -.13].flatMap(y => [[-.08, y, -.235, .14, .09, .03, skin], [.08, y, -.235, .14, .09, .03, skin]]), ...[[-.36, .24], [.36, .1], [-.3, -.1], [.32, -.16]].map(([x, y]) => [x, y, -.235, .13, .05, .02, dk]), ...[[-.25, .2], [.2, .24], [0, .02], [-.28, -.12], [.26, -.1]].map(([x, y]) => [x, y, .235, .2, .06, .02, dk]),
      [0, -.31, 0, .94, .16, .5, blue], [0, -.25, 0, .95, .03, .51, navy], [-.22, -.46, -.27, .14, .26, .05, blue], [-.33, -.42, -.27, .1, .2, .05, navy]]),
    arm: boxesGeo([[0, -.16, 0, .34, .5, .4, c], [0, -.04, -.205, .22, .05, .02, dk], [.03, -.2, -.205, .2, .05, .02, dk], [0, -.1, .205, .22, .05, .02, dk], [-.175, -.12, 0, .02, .05, .24, dk], [.175, -.12, 0, .02, .05, .24, dk], [0, -.46, 0, .36, .14, .42, navy], [0, -.42, 0, .37, .04, .43, blue], [0, -.59, 0, .3, .13, .34, skin]]),
    leg: boxesGeo([[0, -.2, 0, .4, .44, .42, gold], [.06, -.12, -.215, .2, .04, .02, gd], [-.05, -.26, -.215, .22, .04, .02, gd], [0, -.18, .215, .24, .04, .02, gd], [0, -.5, 0, .42, .18, .44, blue], [0, -.44, 0, .43, .04, .45, navy], [0, -.63, -.03, .42, .1, .5, ink]]),
  };
}
const partMat = () => partMat.m ||= new THREE.MeshLambertMaterial({ vertexColors: true });
let weaponGeos, chuteGeo, limbCache = {};
function makeAvatar(color, hat) {
  weaponGeos ||= WEAPONS.map(w => gunGeo(w.geo));
  chuteGeo ||= (() => { const l = []; for (let i = -3; i <= 3; i++) l.push([i * .75, 3.9 - i * i * .13, 0, .76, .3, 2.6, i % 2 ? '#fff' : '#f0382b']); for (const a of [-1, 1]) for (const b of [-.6, .6]) l.push([a * .8, 2.7, b * .6, .04, 2.1, .04, '#fff']); return boxesGeo(l); })();
  const skin = '#ffcf9e', pants = '#23334a', M = partMat();
  const g = limbCache[color + hat] ||= hat === FIGHTER ? fighterGeo(color) : OUTFITS[hat] ? OUTFITS[hat](color) : {
    torso: boxesGeo([[0, 0, 0, .84, .72, .44, color], [0, .05, -.23, .3, .26, .02, '#ffffff'], [0, .05, .3, .56, .5, .2, '#ffd21f']]),
    head: boxesGeo([[0, 0, 0, .54, .54, .54, skin], [-.12, .05, -.275, .08, .13, .02, '#10243a'], [.12, .05, -.275, .08, .13, .02, '#10243a'], [0, -.13, -.275, .2, .05, .02, '#b5432f'], ...HATGEO[hat](color)]),
    arm: boxesGeo([[0, -.2, 0, .26, .44, .32, color], [0, -.52, 0, .25, .22, .3, skin]]),
    leg: boxesGeo([[0, -.28, 0, .36, .56, .38, pants], [0, -.61, -.03, .38, .14, .46, '#ffffff']]),
  };
  const root = new THREE.Group(), add = (geo, x, y, z, p = root) => { const m = new THREE.Mesh(geo, M); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; };
  const a = { root, torso: add(g.torso, 0, 1.05, 0), head: add(g.head, 0, 1.68, 0), lL: add(g.leg, -.21, .68, 0), lR: add(g.leg, .21, .68, 0), aL: add(g.arm, -.55, 1.34, 0), aR: add(g.arm, .55, 1.34, 0) };
  a.gun = add(weaponGeos[1], .5, 1.24, -.6); a.gun.material = gunMat(); a.jab = 1; a.lsw = 0; a.chute = add(chuteGeo, 0, 0, 0); a.w = 1;
  a.pose = (yaw, pitch, w, speed, t, chute, swing, air) => {
    root.rotation.y = yaw; a.head.rotation.x = pitch * .7;
    if (a.w !== w) { a.w = w; a.gun.geometry = weaponGeos[w]; }
    const s = Math.sin(t * 11) * Math.min(speed / 7, 1) * .9;
    a.lL.rotation.x = air ? .5 : s; a.lR.rotation.x = air ? -.3 : -s; a.chute.visible = chute;
    if (chute) { a.aL.rotation.set(2.9, 0, .25); a.aR.rotation.set(2.9, 0, -.25); a.gun.visible = false; return; }
    a.gun.visible = true;
    const W = WEAPONS[w], st = W.style, k = Math.max(0, swing) / .4; if (swing > a.lsw) a.jab *= -1; a.lsw = swing;
    if (st === 'fist') { const j = Math.sin(k * Math.PI) * a.jab; a.aR.rotation.set(1.5 + pitch, .3 * j, 0); a.aL.rotation.set(1.5 + pitch, .3 * j, 0); a.aR.position.z = -.24 * Math.max(0, j); a.aL.position.z = -.24 * Math.max(0, -j); a.gun.position.set(0, 1.32 + Math.sin(pitch) * .6, -.6); a.gun.rotation.set(pitch, .55 * j, 0); return; }
    a.aR.position.z = a.aL.position.z = 0;
    if (st === 'slam') { const q = swing > 0 ? .55 + k * k * 2.3 : 1.15; a.aR.rotation.set(q, 0, 0); a.aL.rotation.set(q, -.55, 0); a.gun.position.set(.42, 1.34 - Math.cos(q) * .55, -Math.sin(q) * .6); a.gun.rotation.set(q - (swing > 0 ? 1.2 : .45), 0, 0); }
    else if (W.melee) { const q = swing > 0 ? 2.4 - swing * 2.6 : .9; a.aR.rotation.set(q, 0, 0); a.aL.rotation.set(-s, 0, 0); a.gun.position.set(.55, 1.34 - Math.cos(q) * .55, -Math.sin(q) * .6); a.gun.rotation.set(q - .7, 0, 0); }
    else { a.aR.rotation.set(1.45 + pitch, 0, 0); a.aL.rotation.set(1.4 + pitch, st === 'dual' ? 0 : -.75, 0); a.gun.rotation.set(pitch, 0, 0); a.gun.position.set(.42, 1.3 + Math.sin(pitch) * .6, -.62 * Math.cos(pitch) + (swing > 0 ? .1 : 0)); }
  };
  return a;
}
