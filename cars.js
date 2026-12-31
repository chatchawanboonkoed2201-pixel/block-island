// รถขับได้: คนขับ 1 คน ผู้โดยสารอีก 3 คน เครื่องของคนขับล่าสุดเป็นผู้คำนวณรถคันนั้น
const cars = [], SEATS = [[.45, -.05], [-.45, -.05], [.45, .95], [-.45, .95]];
// รถสปอร์ตเตี้ย ประตูปีกนกเปิดขึ้น หลังคาพับเก็บเมื่อมีคนนั่ง ออกแบบเองไม่มียี่ห้อ
const HINGE = [.93, .84, -.66];
function carGeo(c, d) { // c = สีตัวถัง d = สีรอง
  const T = (b, t, r, r2, col, n = 14) => ({ b, t, r, r2, col, n }), two = f => [...f(1), ...f(-1)], blk = '#17181d', gl = '#2a3440', red = '#c81224', sil = '#d5dae2', at = (p, s) => [p[0] * s, p[1], p[2]];
  // หน้าตัดครึ่งคันไล่จากหน้าไปหลัง: กลางคัน, ในสันล้อ, สันล้อ, ไหล่, เอว, ชายล่าง
  const S = [[-2.28, [0, .4], [.4, .39], [.62, .37], [.8, .35], [.84, .3], [.8, .22]], [-2.1, [0, .5], [.42, .5], [.68, .56], [.92, .5], [.96, .4], [.92, .18]], [-1.75, [0, .6], [.44, .63], [.74, .79], [.98, .68], [1.02, .5], [.97, .18]], [-1.3, [0, .69], [.45, .72], [.77, .96], [1, .87], [1.04, .62], [.98, .18]], [-.95, [0, .77], [.46, .8], [.79, .91], [.99, .8], [1.02, .56], [.97, .18]], [-.64, [0, .86], [.47, .87], [.8, .89], [.95, .8], [.95, .52], [.94, .18]],
    [.72, [0, .9], [.47, .9], [.82, .92], [.95, .82], [.95, .52], [.94, .18]], [1.0, [0, 1.0], [.47, 1.0], [.8, 1.0], [1.01, .88], [1.05, .62], [.98, .18]], [1.4, [0, 1.0], [.47, 1.0], [.79, 1.05], [1.04, .97], [1.08, .66], [1, .18]], [1.85, [0, .95], [.47, .96], [.78, .99], [1.02, .9], [1.06, .68], [.99, .24]], [2.16, [0, .92], [.47, .93], [.77, .95], [.99, .88], [1.02, .72], [.96, .4]]];
  const P = (i, k, s) => [S[i][k][0] * s, S[i][k][1], S[i][0]], body = [], side = [];
  for (const s of [1, -1]) { const q = (l, a, b, c2, e) => l.push(...(s > 0 ? quad3(a, b, c2, e) : quad3(e, c2, b, a))); for (let i = 0; i < S.length - 1; i++) for (let k = 1; k < 6; k++) { const cab = i === 5; if (cab || i > 5 && i < 7 && k < 2) continue; q(k === 5 ? side : body, P(i, k + 1, s), P(i, k, s), P(i + 1, k, s), P(i + 1, k + 1, s)); } }
  const L = S.length - 1, back = []; for (const s of [1, -1]) for (let k = 1; k < 5; k++) { const a = P(L, k, s), b = P(L, k + 1, s); back.push(s > 0 ? [[0, .6, 2.1], b, a] : [[0, .6, 2.1], a, b]); }
  const front = []; for (const s of [1, -1]) for (let k = 1; k < 5; k++) { const a = P(0, k, s), b = P(0, k + 1, s); front.push(s > 0 ? [[0, .3, -2.27], a, b] : [[0, .3, -2.27], b, a]); }
  const cx = i => quad3([S[i][1][0], S[i][1][1], S[i][0]], [-S[i][1][0], S[i][1][1], S[i][0]], [-S[i + 1][1][0], S[i + 1][1][1], S[i + 1][0]], [S[i + 1][1][0], S[i + 1][1][1], S[i + 1][0]]).map(t => [t[0], t[1], t[2]]);
  const mid = [0, 1, 2, 3, 4, 8, 9].flatMap(cx); // ฝากระโปรงหน้าและท้าย
  const wheel = (s, z) => { const x = s * .84, X = s * 1.085, r = z > 0 ? .42 : .39, sp = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, n = i % 2 ? .09 : -.09; sp.push(T([X, r + Math.sin(a + n) * .07, z + Math.cos(a + n) * .07], [X, r + Math.sin(a) * (r - .1), z + Math.cos(a) * (r - .1)], .018, .022, sil, 4)); }
    return [T([s * .98, r + .02, z], [s * 1.046, r + .02, z], r + .035, r + .035, '#0c0d10', 18), T([x, r, z], [s * 1.07, r, z], r, r, '#1b1c21', 18), T([s * 1.06, r, z], [s * 1.076, r, z], r - .07, r - .07, '#3a3d45', 18), T([s * 1.066, r, z], [s * 1.08, r, z], r - .06, r - .06, sil, 18), T([s * 1.07, r, z], [s * 1.084, r, z], r - .095, r - .095, '#23252b', 18), ...sp, T([s * 1.07, r, z], [s * 1.1, r, z], .06, .05, d === blk ? red : d, 8)]; };
  const main = gunGeo([skin3(body, c, .6), skin3(mid, c, .6), skin3(side, d, .6), skin3(back, blk, .9), skin3(front, blk, .9),
    [0, .24, 0, 1.84, .14, 4.1, blk], [0, .2, -2.12, 1.86, .06, .36, d], [0, .28, .35, 1.7, .06, 2.0, '#0f1013'], [0, .55, 1.42, 1.62, .7, .16, blk], [0, .56, -.7, 1.6, .56, .1, blk], ...two(s => [[s * .9, .26, .05, .14, .16, 1.42, d], [s * .87, .68, 1.06, .1, .46, .66, blk], [s * 1.04, .6, .86, .03, .24, .26, blk]]),
    ...[-.45, .45].flatMap(x => [[x, .42, -.02, .56, .16, .56, red], [x, .74, .27, .56, .6, .12, red], [x, .74, .2, .3, .56, .04, blk], [x, .42, .95, .56, .16, .5, red], [x, .74, 1.27, .56, .6, .12, red]]), [0, .42, .3, .16, .2, 1.7, blk], [0, .78, -.62, 1.6, .16, .2, blk], T([-.45, .82, -.5], [-.45, .87, -.42], .17, .17, blk, 12), T([-.45, .85, -.44], [-.45, .87, -.41], .1, .1, red, 10),
    skin3([...quad3([.8, .88, -.72], [-.8, .88, -.72], [-.66, 1.36, -.2], [.66, 1.36, -.2]), ...quad3([.66, 1.36, -.2], [-.66, 1.36, -.2], [-.8, .88, -.72], [.8, .88, -.72])], '#4d6272', .9), ...two(s => [T([s * .81, .88, -.72], [s * .67, 1.37, -.2], .035, .035, blk, 6)]), T([-.67, 1.37, -.2], [.67, 1.37, -.2], .035, .035, blk, 6),
    ...two(s => [...wheel(s, -1.42), ...wheel(s, 1.42), skin3(s > 0 ? quad3([.5, .66, -1.86], [.72, .8, -1.6], [.86, .73, -1.72], [.72, .58, -2.02]).map(t => t.map(p => [p[0], p[1] + .02, p[2] - .02])) : quad3([-.72, .58, -2.02], [-.86, .73, -1.72], [-.72, .8, -1.6], [-.5, .66, -1.86]).map(t => t.map(p => [p[0], p[1] + .02, p[2] - .02])), '#20242b', .9), [s * .5, .32, -2.24, .46, .12, .06, '#0c0d10'], [s * .24, .72, -1.12, .2, .03, .3, blk], T([s * .72, .72, 2.1], [s * .72, .72, 2.2], .17, .17, '#3a0a10', 14), T([s * .56, .36, 2.08], [s * .56, .36, 2.26], .075, .075, sil, 10), T([s * .74, .36, 2.08], [s * .74, .36, 2.26], .075, .075, sil, 10), T([s * .56, .36, 2.2], [s * .56, .36, 2.265], .05, .05, '#0c0d10', 8), T([s * .74, .36, 2.2], [s * .74, .36, 2.265], .05, .05, '#0c0d10', 8), [s * .3, .28, 2.12, .05, .2, .26, d]]),
    [0, 1.03, 2.12, 1.7, .05, .26, d], [0, .62, 2.12, .22, .5, .1, c], ...[0, 1, 2, 3].map(i => [0, 1.02 + i * .004, 1.5 + i * .14, .8, .025, .06, blk]),
    ...two(s => [T([s * .72, .72, 2.18], [s * .72, .72, 2.215], .13, .13, '!#ff5a3c', 14), T([s * .72, .72, 2.2], [s * .72, .72, 2.225], .06, .06, '!#ffd9c8', 10), [s * .32, .6, 2.17, .3, .035, .03, '!#ff2a2a'], T([s * .7, .73, -1.86], [s * .69, .76, -1.76], .055, .055, '!#fff8e0', 8), T([s * .66, .66, -1.95], [s * .8, .76, -1.78], .016, .016, '!#ffffff', 4)]), [0, .38, 2.18, .1, .1, .03, '!#ff2a2a']]);
  // หลังคาดำกับห้องเครื่องกระจก
  const R = [[-.2, .66, 1.38], [.25, .68, 1.44], [.7, .66, 1.38], [1.35, .56, 1.04]], rt = []; for (let i = 0; i < 3; i++) { const a = R[i], b = R[i + 1]; rt.push(...quad3([a[1], a[2], a[0]], [-a[1], a[2], a[0]], [-b[1], b[2], b[0]], [b[1], b[2], b[0]])); }
  const gsd = []; for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const a = R[i], b = R[i + 1], w = i === 2 ? .8 : .82, y = i === 2 ? 1.0 : .9, z0 = a[0], z1 = b[0], A = [s * a[1], a[2], z0], B = [s * b[1], b[2], z1], C = [s * w, y, z1], D = [s * .82, .9, z0]; gsd.push(...(s > 0 ? quad3(D, A, B, C) : quad3(C, B, A, D))); }
  const roof = boxesGeo([skin3(rt, blk, .6), skin3(gsd, gl, .6), [0, 1.42, .72, .26, .07, .5, blk], [0, 1.24, 1.05, .5, .03, .34, '#44566a']]);
  const door = s => { const o = p => [s * p[0] - s * HINGE[0], p[1] - HINGE[1], p[2] - HINGE[2]], D = [[-.63, [.8, .9], [.95, .81], [.96, .54], [.94, .2]], [.05, [.81, .91], [.98, .81], [.93, .52], [.95, .2]], [.71, [.82, .92], [.96, .83], [.9, .52], [.95, .2]]], up = [], lowr = [], inn = []; const pt = (i, k) => o([D[i][k][0], D[i][k][1], D[i][0]]);
    for (let i = 0; i < 2; i++) for (let k = 1; k < 4; k++) { const a = pt(i, k + 1), b = pt(i, k), e = pt(i + 1, k), f = pt(i + 1, k + 1); (k === 3 ? lowr : up).push(...(s > 0 ? quad3(a, b, e, f) : quad3(f, e, b, a))); const m = p => [p[0] - s * .05, p[1], p[2]]; inn.push(...(s > 0 ? quad3(m(f), m(e), m(b), m(a)) : quad3(m(a), m(b), m(e), m(f)))); }
    const w = [[.81, .9, -.62], [.7, 1.2, -.3], [.7, 1.2, .5], [.81, .92, .7]].map(o), mir = [1.12, 1.0, -.5]; return boxesGeo([skin3(up, c, .6), skin3(lowr, d, .6), skin3(inn, blk, .6), skin3([...quad3(...w), ...quad3(...[...w].reverse())], gl, .9), T(o([.86, .92, -.5]), o(mir), .025, .025, blk, 5), ell(o(mir), [.1, .065, .07], c), T(o([.95, .66, .2]), o([.97, .7, .6]), .05, .015, blk, 5)]); };
  return { main, roof, doors: [door(1), door(-1)] };
}
const carMats = () => carMats.m ||= [new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .12 }), gunMat()[1]];
function buildCar(i) {
  const g = new THREE.Group(), k = i % 2, q = (buildCar.g ||= [])[k] ||= k ? carGeo('#22242b', '#c81224') : carGeo('#d81426', '#17181d'), M = carMats(), add = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = true; g.add(o); return o; };
  add(q.main, M); g.roof = add(q.roof, M[0]); g.doors = q.doors.map((d, j) => { const o = add(d, M[0]); o.position.set(j ? -HINGE[0] : HINGE[0], HINGE[1], HINGE[2]); return o; }); g.open = 0; g.n = 0; g.hold = 0; return g;
}
function carLook(c, dt) { // ประตูยกขึ้นตอนมีคนเดินมาใกล้หรือกำลังขึ้นลง
  const g = c.g, n = riders(c).length; if (n !== g.n) { g.n = n; g.hold = .7; } g.hold -= dt; g.roof.visible = !n;
  const want = Math.abs(c.spd) < 2 && (g.hold > 0 || !n && actors.some(a => a.alive && !a.chute && !a.down && a.car < 0 && Math.hypot(a.pos.x - c.x, a.pos.z - c.z) < 3.6 && Math.abs(a.pos.y - c.y) < 2)) ? 1 : 0;
  g.open += (want - g.open) * Math.min(1, dt * 7); g.doors.forEach((d, j) => d.rotation.set(-1.05 * g.open, 0, (j ? 1 : -1) * -.42 * g.open));
}
function spawnCars() {
  clearCars();
  World.cars.forEach(([x, z, yaw], i) => { const g = buildCar(i); scene.add(g); cars.push({ i, g, x, y: 0, z, yaw, spd: 0, n: 0, owner: null, vis: V(x, 0, z), vyaw: yaw }); });
}
function clearCars() { for (const c of cars) scene.remove(c.g); cars.length = 0; }
const riders = c => actors.filter(a => a.alive && a.car === c.i);
function carFit(x, y, z, yaw) { // null = ชน, ไม่งั้นคืนความสูงพื้นที่รองรับ
  const c = Math.cos(yaw), s = Math.sin(yaw); let top = 0;
  for (const r of [-.62, .62]) for (const b of [-1.6, -.5, .6, 1.6]) { const t = World.hit(x + r * c + b * s, y, z - r * s + b * c); if (t > y + .65) return null; if (t > top) top = t; }
  return top;
}
function carStep(c, dt, thr, steer) {
  const n = Math.ceil(dt / .017), h = dt / n;
  for (let i = 0; i < n; i++) {
    const want = thr > 0 ? 19 * thr : thr < 0 ? 8 * thr : 0, rate = thr ? (thr * c.spd < 0 ? 30 : 12) : 7; c.spd += clamp(want - c.spd, -rate * h, rate * h);
    const yaw = c.yaw + steer * 2 * h * clamp(c.spd / 7, -1, 1), x = c.x - Math.sin(yaw) * c.spd * h, z = c.z - Math.cos(yaw) * c.spd * h;
    const f = Math.hypot(x, z) > 76 ? null : carFit(x, c.y, z, yaw);
    if (f === null) { if (Math.abs(c.spd) > 6) { sfx(3, V(c.x, c.y, c.z)); burst(V(c.x, c.y + 1, c.z), ['#ffffff', '#ffb01f'], 6, 5); } c.spd *= -.3; const g = carFit(c.x, c.y, c.z, yaw); if (g !== null && thr) c.yaw = yaw; continue; }
    c.yaw = yaw; c.x = x; c.z = z; if (f > c.y) c.y = f; else { const y = Math.max(0, c.y - 11 * h), g = carFit(x, y, z, yaw); c.y = g === null ? c.y : Math.max(y, g); }
  }
}
function enterCar(a) {
  let best = null, bd = 3.4; for (const c of cars) { const d = Math.hypot(c.x - a.pos.x, c.z - a.pos.z); if (d < bd && Math.abs(c.y - a.pos.y) < 2 && riders(c).every(r => !enemy(a, r)) && riders(c).length < 4) { bd = d; best = c; } }
  return best;
}
const freeSeat = (c, me) => { const u = riders(c).filter(r => r !== me).map(r => r.seat); return [0, 1, 2, 3].find(s => !u.includes(s)) ?? 3; };
function getIn(a, c) { a.car = c.i; a.seat = freeSeat(c, a); a.use = null; a.ads = false; a.rel = 0; if (a.seat === 0) { c.owner = a.id; c.n++; } a.yaw = c.yaw; a.pitch = -.12; sfx('get'); }
function getOut(a) {
  const c = cars[a.car]; a.car = -1; if (!c) return; const co = Math.cos(c.yaw), s = Math.sin(c.yaw);
  for (const [r, b] of [[1.7, 0], [-1.7, 0], [0, 2.8], [0, -2.8]]) { const x = c.x + r * co + b * s, z = c.z - r * s + b * co; if (World.hit(x, c.y + .1, z) === -Infinity) { a.pos.set(x, c.y + .1, z); break; } }
  a.vel.set(0, 0, 0); a.ground = true;
}
function ride(a, dt, ix, iz) { // ปุ่มเดินกลายเป็นคันเร่งและพวงมาลัย
  const c = cars[a.car]; if (!c) { a.car = -1; return; }
  for (const r of riders(c)) if (r !== a && r.seat === a.seat && r.id < a.id) a.seat = freeSeat(c, a);
  if (a.seat === 0) { if (c.owner !== a.id) { c.owner = a.id; c.n++; } c.thr = -iz; c.st = -ix; }
  const d = angDiff(c.yaw, a.cy ?? c.yaw); a.cy = c.yaw; a.yaw += d; if (a.seat === 0) { a.lookT = (a.lookT || 0) - dt; if (a.lookT <= 0) a.yaw += angDiff(c.yaw, a.yaw) * Math.min(1, dt * 3); }
}
function seatPos(a) { const c = cars[a.car]; if (!c) return; const [r, b] = SEATS[a.seat], co = Math.cos(c.yaw), s = Math.sin(c.yaw); a.pos.set(c.x + r * co + b * s, c.y - .1, c.z - r * s + b * co); a.camY = a.pos.y; a.spd = 0; a.ground = true; }
function stepCars(dt) {
  for (const c of cars) {
    const dr = actors.find(a => a.alive && a.car === c.i && a.seat === 0), own = byId(c.owner);
    if (own && mine(own)) {
      if (dr && !mine(dr)) { c.owner = null; continue; }
      carStep(c, dt, dr ? c.thr || 0 : 0, dr ? c.st || 0 : 0);
      if (Math.abs(c.spd) > 5) { const co = Math.cos(c.yaw), s = Math.sin(c.yaw), by = dr || own; for (const b of actors) if (b !== by && b.car !== c.i && enemy(by, b) && targetable(b) && !(b.carT > 0)) { const x = b.pos.x - c.x, z = b.pos.z - c.z; if (Math.abs(x * co - z * s) < 1.45 && Math.abs(x * s + z * co) < 2.4 && Math.abs(b.pos.y - c.y) < 1.7) { b.carT = 1; damage(b, CARHIT, by, false); } } }
    }
  }
  for (const a of actors) if (a.car >= 0 && a.alive) seatPos(a);
}
function drawCars(dt) { const k = Math.min(1, dt * 18); for (const c of cars) { const far = Math.hypot(c.x - c.vis.x, c.z - c.vis.z) > 10, loc = byId(c.owner)?.kind === 'me'; if (far || loc) c.vis.set(c.x, c.y, c.z); else c.vis.lerp(V(c.x, c.y, c.z), k); c.vyaw += angDiff(c.yaw, c.vyaw) * (loc ? 1 : k); c.g.position.copy(c.vis); c.g.rotation.y = c.vyaw; carLook(c, dt); } }
const packCars = () => Object.fromEntries(cars.filter(c => c.owner === Net.me).map(c => [c.i, [c.n, ...[c.x, c.y, c.z, c.yaw, c.spd].map(v => Math.round(v * 100) / 100)]]));
function readCars(o, peer) {
  if (!o || typeof o !== 'object') return;
  for (const c of cars) { const s = o[c.i]; if (!Array.isArray(s)) continue; const n = num(s[0], 0, 1e6); if (n > c.n || n === c.n && (c.owner === peer || c.owner === null || peer < c.owner)) { c.n = n; c.owner = peer; c.x = num(s[1], -90, 90); c.y = num(s[2], 0, 40); c.z = num(s[3], -90, 90); c.yaw = num(s[4], -1e4, 1e4); c.spd = num(s[5], -20, 20); } }
}
