// ธีมแต่ละสนาม: พื้น กำแพง สีฐานสองทีม และสิ่งที่อยู่รอบนอก
const ARENAS = [
  { base: '#8d86d6', a: '#e9f1fb', b: '#cfdff5', wall: '#f5a9cd', top: '#ffffff', blue: '#5fb4f2', red: '#ff8a80', surf: 0, ws: 0, out: '#3aa6cf', air: 'bubble' },
  { base: '#6a5a8c', a: '#e6c79a', b: '#d9b684', wall: '#3f8f9c', top: '#ffd25e', blue: '#4a8fe0', red: '#f0705c', surf: 4, ws: 0, out: '#3aa6cf', air: 'bubble' },
  { base: '#7fa6c6', a: '#f2f8fd', b: '#e3eef8', wall: '#8fbfe2', top: '#ffffff', blue: '#6fb2ea', red: '#f39a92', surf: 0, ws: 0, out: '#7db9d8', air: 'snow' },
  { base: '#b98d55', a: '#e5c68d', b: '#dcb97b', wall: '#d2a063', top: '#f2dcae', blue: '#5d9fd6', red: '#dd7358', surf: 2, ws: 12, out: '#dfbd84', land: '#c9a468' },
  { base: '#70757f', a: '#a9adb3', b: '#9a9fa7', wall: '#8b9099', top: '#b9bec6', blue: '#4a7fc4', red: '#c9544a', surf: 8, ws: 12, out: '#6d9c4e', land: '#55803b' }
];
// สนามดวลของ Paopao land ออกแบบเอง ทุกอย่างหมุนครึ่งรอบแล้วเหมือนเดิม สองทีมจึงได้เปรียบเท่ากัน
const ARENA_X = 17, ARENA_Z = 26;
function buildArena(kind, { box, deco, rnd }) {
  const pads = [], bubbles = [], two = f => { f(1); f(-1); };
  const B = (x, y, z, w, h, d, c, o) => two(s => box(x * s, y, z * s, w, h, d, c, { surf: 0, ...o })), D = (x, y, z, w, h, d, c, o) => B(x, y, z, w, h, d, c, { solid: false, ...o });
  const pad = (x, z, v) => two(s => { pads.push([x * s, z * s, v]); deco(x * s, 0, z * s, 2.3, .12, 2.3, '#ffffff', { surf: 0, shape: 'cyl' }); deco(x * s, .1, z * s, 1.8, .1, 1.8, '#ff8fc4', { surf: 0, shape: 'cyl' }); deco(x * s, .18, z * s, 1, .06, 1, '#fff27a', { surf: 0, shape: 'cyl' }); });
  const X = ARENA_X, Z = ARENA_Z, T = ARENAS[kind - 2], candy = kind === 2;
  deco(0, -4, 0, X * 2 + 5, 3.98, Z * 2 + 5, T.base, { surf: 0 });
  for (let i = -4; i <= 4; i++) for (let j = -6; j <= 6; j++) deco(i * 4, -.05, j * 4, 3.96, .05, 3.96, (i + j) % 2 ? T.a : T.b, { surf: T.surf });
  deco(0, 0, 23.6, X * 2, .03, 4.8, T.blue, { surf: 0 }); deco(0, 0, -23.6, X * 2, .03, 4.8, T.red, { surf: 0 }); // ฐานสองทีม
  // กำแพงรอบสนาม
  B(X + .6, 0, 0, 1.2, 5.2, Z * 2 + 2.4, T.wall, { surf: T.ws }); B(0, 0, Z + .6, X * 2, 5.2, 1.2, T.wall, { surf: T.ws }); D(X + .6, 5.2, 0, 1.6, .5, Z * 2 + 2.8, T.top); D(0, 5.2, Z + .6, X * 2, .5, 1.6, T.top);
  for (let i = -3; i <= 3; i++) D(X - .04, 0, i * 7.4, .3, 5.2, .7, T.top);
  box(0, 5, Z + .6, X * 2 + 2, 30, 1.2, '#fff', { hide: true }); box(0, 5, -Z - .6, X * 2 + 2, 30, 1.2, '#fff', { hide: true }); box(X + .6, 5, 0, 1.2, 30, Z * 2 + 2, '#fff', { hide: true }); box(-X - .6, 5, 0, 1.2, 30, Z * 2 + 2, '#fff', { hide: true });
  const cube = (x, z, s, c, y = 0) => { B(x, y, z, s, s, s, c); D(x, y + s * .5 - .12, z, s + .06, .24, s + .06, '#ffffff'); };
  if (candy) {
    // ลานฟองสบู่: น้ำพุกลางลานยกพื้น ทางเดินลอยสองข้าง
    box(0, 0, 0, 9, 1.5, 9, '#b9a4ee', { surf: 0 }); deco(0, 1.5, 0, 9.3, .12, 9.3, '#ffffff', { surf: 0 }); B(0, 0, 5.2, 4.4, .75, 1.4, '#d8cbf8'); B(5.2, 0, 0, 1.4, .75, 4.4, '#d8cbf8');
    box(0, 1.5, 0, 2.6, 1, 2.6, '#8fd6f5', { surf: 0, shape: 'cyl' }); box(0, 2.5, 0, 1, 1.9, 1, '#ffffff', { surf: 0, shape: 'cyl' }); deco(0, 4.3, 0, 2.2, 1.2, 2.2, '#ff9ccb', { surf: 0, shape: 'dome' });
    B(0, 0, 17, 9, 2.6, 1, '#ffb3a6'); D(0, 2.6, 17, 9.3, .2, 1.3, '#ffffff'); B(-11.5, 0, 17.5, 4, 1.5, 1.2, '#a5e3d0');
    B(14.5, 2.5, 0, 5, .4, 15, '#a5e3d0'); for (const z of [-6.5, 0, 6.5]) B(12.4, 0, z, .7, 2.5, .7, '#ffffff', { shape: 'cyl' }); B(12.15, 2.9, 0, .3, .9, 8, '#ffffff'); for (let i = 0; i < 4; i++) B(14.8, 0, 8.2 + (3 - i) * 1.1, 3.2, .7 * (i + 1) + .1 * (i > 2), 1.1, '#7fcdb6');
    cube(8.5, 11.5, 2, '#ffd66b'); cube(8.5, 11.5, 1.2, '#ff9ccb', 2); cube(-8.5, 9, 1.6, '#8fd6f5'); cube(-6.6, 9.4, 1.1, '#ffd66b'); B(9.4, 0, -6.4, 1, 1.5, 4, '#ffb3a6'); pad(-4.6, 12.6, 13.2);
  } else if (kind === 3) {
    // โรงงานของเล่น: สามเลนคั่นด้วยสายพาน ลังของเล่น และหอมุมสนาม
    B(6.2, 0, 7.4, 1.2, 3, 9, '#ef7b5a'); D(6.2, 3, 7.4, 1.5, .25, 9.3, '#ffd25e'); B(6.2, 0, -7.4, 1.2, 1.5, 7, '#4a8fe0');
    box(0, 0, 0, 5, 1.5, 5, '#8a6fd1', { surf: 0 }); box(0, 1.5, 0, 2.4, 2.4, 2.4, '#ffd25e', { surf: 0 }); deco(0, 2.5, 0, 2.46, .4, 2.46, '#ffffff', { surf: 0 }); B(0, 0, 3.2, 2.6, .75, 1.4, '#a78fe0');
    B(0, 0, 18, 7, 2.6, 1, '#4fb286'); D(0, 2.6, 18, 7.3, .2, 1.3, '#ffffff'); B(11.5, 0, 17.6, 3.4, 1.5, 1.2, '#ef7b5a');
    B(-14, 0, 13, 5.6, 2.8, 5, '#7c6bb5'); for (let i = 0; i < 4; i++) B(-10.7 + i * .0, 0, 11.2 + i * 1.1, 1, .7 * (4 - i), 1.1, '#9c8bd0'); D(-14, 2.8, 13, 5.9, .15, 5.3, '#ffffff'); B(-14, 2.8, 10.8, 5.2, .9, .4, '#ffd25e');
    cube(12.5, 2.2, 2.2, '#4fb286'); cube(12.5, 4.1, 1.4, '#ffd25e'); cube(12.2, 10.5, 1.7, '#4a8fe0'); cube(1.8, 11.4, 1.6, '#ef7b5a'); cube(-1.9, 8.2, 1.2, '#ffd25e'); pad(15, -6.4, 13);
    for (let i = -3; i <= 3; i++) D(10 + .001 * i, 0, i * 1.9 - 15, 2.4, .1, 1.5, i % 2 ? '#59607a' : '#727a96');
  } else if (kind === 4) {
    // หุบเขาหิมะ: บ่อน้ำแข็งกลางสนาม กำแพงน้ำแข็งเฉียงสองฝั่ง บ้านหิมะ และเนินหิมะ
    deco(0, 0, 0, 13, .04, 13, '#9fd8f0', { surf: 0, shape: 'cyl' }); deco(0, .03, 0, 10.5, .03, 10.5, '#bfe8f8', { surf: 0, shape: 'cyl' });
    box(0, 0, 0, 2.4, 2.4, 2.4, '#8fd0f0', { surf: 0 }); deco(0, 2.4, 0, 2.7, .7, 2.7, '#ffffff', { surf: 0, shape: 'dome' });
    B(4.4, 0, 4.2, 1.2, 1.5, 4.6, '#a9dcf3'); D(4.4, 1.5, 4.2, 1.5, .2, 4.9, '#ffffff'); B(-3.4, 0, 6.6, 4, 2.6, 1.1, '#8fd0f0'); D(-3.4, 2.6, 6.6, 4.3, .22, 1.4, '#ffffff');
    B(0, 0, 16.6, 6.4, 2.6, 1.2, '#d9ebf7'); D(0, 2.6, 16.6, 6.9, .3, 1.6, '#ffffff');
    // บ้านหิมะเดินทะลุได้
    for (const q of [-1, 1]) B(-11, 0, 11 + q * 2.3, 4.6, 2.6, .7, '#dcecf8'); B(-11, 2.6, 11, 4.6, .4, 5.3, '#eef6fc'); D(-11, 3, 11, 4.4, 1.3, 5, '#ffffff', { shape: 'dome' });
    // เนินหิมะขึ้นได้สองทาง
    B(14, 0, 2.5, 6, 2.1, 6, '#dfeefa'); for (let i = 0; i < 2; i++) { B(14, 0, 6.1 + i * 1.2, 4.4, 1.4 - i * .7, 1.2, '#cfe3f4'); B(10.4 - i * 1.2, 0, 2.5, 1.2, 1.4 - i * .7, 3.6, '#cfe3f4'); } B(14.6, 2.1, -.3, 4.8, .9, .4, '#a9dcf3');
    const pine = (x, z) => { B(x, 0, z, .8, 2.4, .8, '#7a5638', { surf: 4 }); for (let i = 0; i < 3; i++) D(x, 1.4 + i * 1.05, z, 2.5 - i * .6, 1.3, 2.5 - i * .6, i === 2 ? '#ffffff' : '#4d8f78', { shape: 'cone', surf: i === 2 ? 0 : 9 }); };
    pine(7.6, 14); pine(-6.4, 13.2); pine(-14.6, 17.6); pine(15, 15.8);
    B(10.8, 0, 11.2, 2.6, 1.2, 1.3, '#ffffff'); pad(-8.6, 4.2, 12.6);
    for (let i = 0; i < 16; i++) { const a = i * TAU / 16, h = 9 + rnd() * 16; deco(Math.cos(a) * 75, -4, Math.sin(a) * 85, 30 + rnd() * 14, h, 30 + rnd() * 14, i % 2 ? '#e6f1fa' : '#f6fbff', { surf: 0, shape: 'dome' }); }
  } else if (kind === 5) {
    // นครทรายลับ: ลานขั้นบันไดกลางสนาม ซุ้มประตูหิน ตลาดผ้าใบ และต้นกระบองเพชร
    const st = { surf: 12 };
    box(0, 0, 0, 11, .7, 9, '#d9b37a', st); box(0, .7, 0, 8, .7, 6.4, '#e0bd86', st); box(0, 1.4, 0, 5, .7, 3.8, '#e8c995', st); box(0, 2.1, 0, 1.2, 2.6, 1.2, '#3f9f97', { surf: 0 }); deco(0, 4.7, 0, 1.5, .9, 1.5, '#ffd25e', { surf: 0, shape: 'cone' });
    for (const q of [-1, 1]) B(q * 3.1, 0, 12.4, 1.6, 3.2, 1.4, '#cf9f62', st); B(0, 3.2, 12.4, 8.4, .8, 1.7, '#e0bd86', st); D(0, 4, 12.4, 6, .3, 1.4, '#3f9f97');
    B(0, 0, 17.4, 5, 1.5, 1.1, '#cf9f62', st); B(7.6, 0, 16.6, 4, 2.6, 1.1, '#cf9f62', st); B(-8, 0, 16.6, 4, 2.6, 1.1, '#cf9f62', st);
    B(9.2, 0, 7.6, 1.2, 2.8, 6, '#cf9f62', st); B(9.2, 0, 1.2, 1.2, 1.5, 3, '#d9b37a', st);
    // ตลาดผ้าใบ
    for (const [i, c, c2] of [[0, '#d8574a', '#f4e6c8'], [1, '#2f8f8a', '#f4e6c8']]) { const z = 5.2 + i * 7; for (const q of [-1, 1]) for (const e of [-1, 1]) B(-12 + q * 2.2, 0, z + e * 1.7, .3, 2.7, .3, '#8a5f38', { surf: 4 }); for (let k = 0; k < 5; k++) D(-12 + (k - 2) * 1, 2.7, z, 1, .18, 4, k % 2 ? c2 : c); B(-12, 0, z + .2, 2.6, 1.1, 1.1, '#9c6d41', { surf: 4 }); D(-12.5, 1.1, z + .2, .6, .5, .6, '#e0783c', { shape: 'cyl' }); D(-11.6, 1.1, z + .2, .5, .7, .5, '#3f9f97', { shape: 'cyl' }); }
    const cactus = (x, z, h) => { B(x, 0, z, .8, h, .8, '#4f9a5b', { shape: 'cyl' }); D(x + .7, h * .45, z, .8, .4, .4, '#4f9a5b'); D(x + 1, h * .45, z, .4, 1, .4, '#4f9a5b', { shape: 'cyl' }); D(x - .7, h * .6, z, .8, .4, .4, '#4f9a5b'); D(x - 1, h * .6, z, .4, .9, .4, '#4f9a5b', { shape: 'cyl' }); D(x, h, z, .5, .2, .5, '#f27fb0'); };
    cactus(14.6, 13, 2.8); cactus(5.8, 9.4, 2.2); cactus(-15, 17.4, 2.5); pad(14.4, 3.4, 12.8);
    for (let i = 0; i < 14; i++) { const a = i * TAU / 14; deco(Math.cos(a) * (58 + rnd() * 20), -5, Math.sin(a) * (70 + rnd() * 20), 46, 6 + rnd() * 8, 34, i % 2 ? '#e3c48c' : '#d9b679', { surf: 2, shape: 'dome', ry: a }); }
  } else {
    // ป้อมอัศวิน: สะพานหินข้ามกลางลาน เดินได้ทั้งบนและล่าง มีหอคอยและคอกฟาง
    const st = { surf: 12 }, wd = { surf: 4 };
    box(0, 2.8, 0, 21, .5, 4.4, '#a3a8b0', st); for (const x of [3.4, 9.6]) B(x, 0, 0, 1.4, 2.8, 4.4, '#8b9099', st);
    for (let i = -3; i <= 3; i++) D(i * 3, 3.3, 2, 1.2, .55, .4, '#b9bec6', st); B(6, 3.3, 2, 5, .9, .4, '#b9bec6', st); D(0, 3.34, 0, 20.6, .03, 2, '#8e3b57'); // พรมบนสะพาน
    for (let i = 0; i < 4; i++) B(10.9 + i * .9, 0, 0, .9, 2.8 - i * .7, 4.4, '#9a9fa7', st);
    // หอคอย
    B(-7.4, 0, 9.6, 3.6, 5, 3.6, '#949aa4', { ...st, shape: 'cyl' }); D(-7.4, 5, 9.6, 4.2, .5, 4.2, '#b9bec6', { ...st, shape: 'cyl' }); D(-7.4, 6.5, 9.6, 4.6, 3, 4.6, '#3c6fb5', { shape: 'cone' }); D(-7.4, 2.4, 11.42, .7, 1.2, .08, '#ffd98a');
    B(0, 0, 15.8, 8, 2.6, 1.3, '#949aa4', st); for (let i = -2; i <= 2; i++) D(i * 1.8, 2.6, 15.8, .9, .55, 1.3, '#b9bec6', st); D(0, .5, 16.48, 1.8, 2, .06, '#3c6fb5'); D(0, .9, 16.52, .8, .8, .06, '#ffd25e');
    B(8.4, 0, 12.6, 1.2, 1.5, 5, '#949aa4', st); B(-12.6, 0, 15.6, 3.4, 1.5, 1.2, '#949aa4', st);
    const hay = (x, z, y = 0) => { B(x, y, z, 1.9, 1.3, 1.5, '#dcb350', { surf: 2 }); D(x - .5, y, z, .12, 1.34, 1.54, '#a87b35'); D(x + .5, y, z, .12, 1.34, 1.54, '#a87b35'); };
    hay(13.8, 8.6); hay(14.2, 10.2); hay(14, 9.4, 1.3); hay(2.6, 7.4); B(-1.4, 0, 9.8, 1.2, 1.4, 1.2, '#8a5f38', { ...wd, shape: 'cyl' }); B(-2.9, 0, 9.4, 1.1, 1.3, 1.1, '#8a5f38', { ...wd, shape: 'cyl' }); B(-13.4, 0, 6.6, 3, 1.3, 2, '#7d5533', wd); pad(13.6, 16, 12.6);
    for (const q of [-1, 1]) { B(q * 16.1, 0, 25.1, 1.6, 7.4, 1.6, '#949aa4', st); D(q * 16.1, 8.9, 25.1, 2.8, 3, 2.8, '#b5484f', { shape: 'cone' }); }
    for (const x of [-10, -5, 5, 10]) { D(x, 1.6, 25.94, 1.8, 3, .1, '#3c6fb5'); D(x, 2.6, 25.9, .8, .8, .1, '#ffd25e'); }
    for (let i = 0; i < 14; i++) { const a = i * TAU / 14; deco(Math.cos(a) * (62 + rnd() * 16), -5, Math.sin(a) * (74 + rnd() * 16), 50, 7 + rnd() * 9, 40, i % 2 ? '#6d9c4e' : '#7dab59', { surf: 1, shape: 'dome', ry: a }); }
  }
  if (T.air === 'snow') for (let i = 0; i < 420; i++) bubbles.push([(rnd() - .5) * 70, rnd() * 24, (rnd() - .5) * 86, .05 + rnd() * .07]);
  // ฟองสบู่ลอยรอบสนาม ใช้ตกแต่ง
  if (T.air === 'bubble') for (let i = 0; i < 46; i++) { const a = rnd() * TAU, r = 26 + rnd() * 42; bubbles.push([Math.cos(a) * r, -1 + rnd() * 26, Math.sin(a) * (r + 8), .6 + rnd() * rnd() * 4]); }
  if (T.air === 'bubble') for (let i = 0; i < 12; i++) bubbles.push([(rnd() - .5) * 30, 7 + rnd() * 7, (rnd() - .5) * 46, .3 + rnd() * .7]);
  // จุดเกิด: ทีมฝั่ง +z และฝั่ง -z
  const xs = [0, -4.2, 4.2, -8.4, 8.4], spawns = [1, -1].map(s => xs.flatMap(x => [[x * s, 20.8 * s]]).concat(xs.map(x => [(x + 2) * s, 23.6 * s])));
  return { pads, bubbles, spawns, T };
}
function bubbleMesh(list, snow) {
  if (!list.length) return new THREE.Object3D();
  const m = new THREE.InstancedMesh(snow ? new THREE.SphereGeometry(1, 5, 4) : new THREE.SphereGeometry(1, 20, 14), snow ? new THREE.MeshBasicMaterial({ color: '#ffffff' }) : new THREE.MeshPhongMaterial({ color: '#dff1ff', specular: '#ffffff', shininess: 140, transparent: true, opacity: .3, depthWrite: false }), list.length), o = new THREE.Object3D();
  list.forEach(([x, y, z, r], i) => { o.position.set(x, y, z); o.scale.setScalar(r); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (!snow) m.setColorAt(i, new THREE.Color(['#ffd3ec', '#cfe9ff', '#e2d5ff', '#d3fff0'][i % 4])); }); m.frustumCulled = false; return m;
}
