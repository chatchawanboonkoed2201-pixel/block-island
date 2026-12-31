// รถขับได้: คนขับ 1 คน ผู้โดยสารอีก 3 คน เครื่องของคนขับล่าสุดเป็นผู้คำนวณรถคันนั้น
const cars = [], SEATS = [[.45, -.05], [-.45, -.05], [.45, .95], [-.45, .95]];
const carGeo = c => boxesGeo([[0, .58, 0, 1.9, .42, 3.8, c], [0, .95, -1.35, 1.8, .36, 1.05, c], [0, 1.42, -.78, 1.7, .62, .07, '#bfe9f7'], [0, 1.75, -.78, 1.8, .07, .1, '#23334a'],
  [-.91, .95, .55, .1, .36, 2.6, c], [.91, .95, .55, .1, .36, 2.6, c], [0, .95, 1.84, 1.9, .36, .1, c], [0, .82, 1.2, 1.7, .1, .5, '#23334a'], [0, .82, .15, 1.7, .1, .5, '#23334a'],
  [0, 1.2, 2.0, .7, .7, .22, '#222b36'], [-.6, .95, -1.9, .32, .22, .06, '#fff6c2'], [.6, .95, -1.9, .32, .22, .06, '#fff6c2'], [0, .5, -1.95, 1.9, .2, .16, '#e9eef2'], [-.7, .7, 1.93, .25, .18, .06, '#f0382b'], [.7, .7, 1.93, .25, .18, .06, '#f0382b'],
  ...[-1, 1].flatMap(a => [-1.2, 1.2].flatMap(b => [[a * .92, .4, b, .3, .8, .56, '#222b36'], [a * .92, .4, b, .3, .56, .8, '#222b36'], [a * 1.08, .4, b, .03, .34, .34, '#e9eef2']]))]);
function spawnCars() {
  clearCars();
  World.cars.forEach(([x, z, yaw], i) => { const g = new THREE.Mesh(carGeo(['#ffb01f', '#f0382b', '#1c7ed6', '#2f9e44', '#e64980', '#ffffff'][i]), partMat()); g.castShadow = true; scene.add(g); cars.push({ i, g, x, y: 0, z, yaw, spd: 0, n: 0, owner: null, vis: V(x, 0, z), vyaw: yaw }); });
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
function seatPos(a) { const c = cars[a.car]; if (!c) return; const [r, b] = SEATS[a.seat], co = Math.cos(c.yaw), s = Math.sin(c.yaw); a.pos.set(c.x + r * co + b * s, c.y + .22, c.z - r * s + b * co); a.camY = a.pos.y; a.spd = 0; a.ground = true; }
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
function drawCars(dt) { const k = Math.min(1, dt * 18); for (const c of cars) { const far = Math.hypot(c.x - c.vis.x, c.z - c.vis.z) > 10, loc = byId(c.owner)?.kind === 'me'; if (far || loc) c.vis.set(c.x, c.y, c.z); else c.vis.lerp(V(c.x, c.y, c.z), k); c.vyaw += angDiff(c.yaw, c.vyaw) * (loc ? 1 : k); c.g.position.copy(c.vis); c.g.rotation.y = c.vyaw; } }
const packCars = () => Object.fromEntries(cars.filter(c => c.owner === Net.me).map(c => [c.i, [c.n, ...[c.x, c.y, c.z, c.yaw, c.spd].map(v => Math.round(v * 100) / 100)]]));
function readCars(o, peer) {
  if (!o || typeof o !== 'object') return;
  for (const c of cars) { const s = o[c.i]; if (!Array.isArray(s)) continue; const n = num(s[0], 0, 1e6); if (n > c.n || n === c.n && (c.owner === peer || c.owner === null || peer < c.owner)) { c.n = n; c.owner = peer; c.x = num(s[1], -90, 90); c.y = num(s[2], 0, 40); c.z = num(s[3], -90, 90); c.yaw = num(s[4], -1e4, 1e4); c.spd = num(s[5], -20, 20); } }
}
