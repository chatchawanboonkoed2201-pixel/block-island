// Paopao land: กติกา การควบคุม บอท และหน้าจอ
const $ = id => document.getElementById(id);
const coarse = matchMedia('(pointer:coarse)').matches;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const pick = a => a[Math.random() * a.length | 0];
const fwd = (yaw, pitch) => V(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

/* ---------- ค่าที่ผู้เล่นเลือก ---------- */
const S = { name: '', color: 0, hat: 0, chu: 0, diff: 0, lives: 3, bots: 11, vs: 0, assist: 1, gfx: 1, fpp: 0, mute: 0, map: 1, gm: 1, size: 2, win: 5, ar: 0, g1: [10, 7, 9, 19], g2: [16, 13, 8, 14] };
const MAXHP = 200, DOWNHP = 100, CARHIT = 9999, KIT = { med: 2, drink: 3, armor: 100 }, MAINS = WEAPONS.map((w, i) => i).slice(2).filter(i => !WEAPONS[i].wave), PICKS = 4, BAG = 9;
try { const o = JSON.parse(localStorage.getItem('block-island') || '{}'); for (const k in S) if (typeof o[k] === typeof S[k]) S[k] = o[k]; } catch {}
for (const k of ['g1', 'g2']) S[k] = Array.isArray(S[k]) ? [...new Set(S[k])].filter(g => MAINS.includes(g)).slice(0, PICKS) : [2, 3];
S.map = S.map ? 1 : 0; S.gm = S.gm ? 1 : 0; S.ar = clamp(S.ar | 0, 0, MAPS.length - 3); S.size = clamp(S.size | 0, 1, 5); S.win = [3, 5, 7].includes(S.win) ? S.win : 5; S.color = clamp(S.color | 0, 0, 7); S.hat = clamp(S.hat | 0, 0, HATS.length - 1); S.chu = clamp(S.chu | 0, 0, CHUTES.length - 1); S.vs = clamp(S.vs | 0, 0, 2); S.diff = clamp(S.diff | 0, 0, 2);
const save = () => { try { localStorage.setItem('block-island', JSON.stringify(S)); } catch {} };
const DIFF = [{ err: .13, dmg: .4, react: 1.4, cd: 3, see: 28 }, { err: .075, dmg: .6, react: .8, cd: 2.1, see: 38 }, { err: .042, dmg: .8, react: .45, cd: 1.5, see: 50 }];
const BOTNAMES = ['ส้มโอ', 'ข้าวปั้น', 'ลูกชิ้น', 'มะม่วง', 'ปลาทู', 'ถั่วแดง', 'บัวลอย', 'ขนมครก', 'ไข่ดาว', 'กล้วยหอม', 'ฟักทอง', 'ชาเย็น', 'โรตี', 'แตงโม', 'ทองหยอด', 'ข้าวโพด'];

/* ---------- ฉาก ---------- */
const canvas = $('view'), hud = $('hud'), hx = hud.getContext('2d');
let renderer, scene, sun, worldFx, quality = coarse ? 1.5 : 2, W = 1, HH = 1;
const items = [], tracers = [], texts = [], actors = [];
let G = null, locals = [], confetti, zoneMesh, mapImg, menuAv, mode = 'menu', paused = false, now = 0;

function initScene() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setScissorTest(true); renderer.shadowMap.enabled = true; renderer.shadowMap.type = coarse ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap; renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  scene = new THREE.Scene(); scene.fog = new THREE.Fog('#c3dcea', 60, 330); scene.add(skyDome());
  scene.add(new THREE.HemisphereLight('#bcd6f5', '#94835f', .78));
  sun = new THREE.DirectionalLight('#ffe6c0', 1.65); sun.castShadow = true; sun.shadow.mapSize.setScalar(coarse ? 1536 : 2048);
  Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 10, far: 200 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05;
  scene.add(sun, sun.target);
  setMap(mapIx());
  zoneMesh = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 70, 72, 1, true), new THREE.MeshBasicMaterial({ color: '#7048e8', transparent: true, opacity: .26, side: THREE.DoubleSide, depthWrite: false, fog: false }));
  zoneMesh.position.y = 30; zoneMesh.visible = false; scene.add(zoneMesh);
  const cg = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), 260); cg.frustumCulled = false; scene.add(cg);
  const z = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < 260; i++) { cg.setMatrixAt(i, z); cg.setColorAt(i, new THREE.Color('#fff')); }
  confetti = { m: cg, i: 0, p: Array.from({ length: 260 }, () => ({ l: 0 })) };
  const tm = new THREE.BoxGeometry(1, 1, 1);
  for (let i = 0; i < 48; i++) { const m = new THREE.Mesh(tm, new THREE.MeshBasicMaterial({ color: '#fff27a', transparent: true })); m.visible = false; scene.add(m); tracers.push({ m, l: 0 }); }
  refreshMenuAvatar(); resize();
}
const built = [];
function setMap(i) { // สร้างฉากเมื่อเลือกครั้งแรก แล้วสลับไปมาได้
  World = WORLDS[i]; built[i] ||= { ...World.build(scene), img: World.mapCanvas() }; built.forEach((b, k) => { b.group.visible = k === i; });
  worldFx = built[i]; mapImg = worldFx.img; const k = SKYC[i]; scene.fog.color.set(k.fog); skyU.fg.value.set(k.fog); skyU.hor.value.set(k.hor); skyU.top.value.set(k.top); gfx();
}
let lowFx = 0;
function gfx() { // ภาพสวยหรือลื่น
  if (!renderer) return; const on = !!S.gfx && !lowFx; for (const b of built) if (b) { b.grass.visible = on; b.group.children.forEach(m => { if (m.world && !!m.material.defines.HQ !== on) { m.material.defines = on ? { HQ: 1 } : {}; m.material.needsUpdate = true; } }); }
  if (renderer.shadowMap.enabled !== on) { renderer.shadowMap.enabled = sun.castShadow = on; scene.traverse(o => { if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; }); }
}
function resize() {
  W = innerWidth; HH = innerHeight; if (!renderer) return;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, quality)); renderer.setSize(W, HH, false);
  const d = Math.min(devicePixelRatio || 1, 2); hud.width = W * d; hud.height = HH * d; hx.setTransform(d, 0, 0, d, 0, 0);
}
addEventListener('resize', resize);

function burst(p, colors, n, pow) {
  for (let i = 0; i < n; i++) { const c = confetti.p[confetti.i]; c.l = .7 + Math.random() * .7; c.x = p.x; c.y = p.y; c.z = p.z; c.vx = (Math.random() - .5) * pow; c.vy = Math.random() * pow * .8 + 1; c.vz = (Math.random() - .5) * pow; c.s = .08 + Math.random() * .16; confetti.m.setColorAt(confetti.i, new THREE.Color(pick(colors))); confetti.i = (confetti.i + 1) % 260; }
  confetti.m.instanceColor.needsUpdate = true;
}
const M4 = new THREE.Object3D();
function stepFx(dt) {
  confetti.p.forEach((c, i) => { if (c.l <= 0 && !c.on) return; c.on = c.l > 0; c.l -= dt; c.vy -= 14 * dt; c.x += c.vx * dt; c.y = Math.max(.05, c.y + c.vy * dt); c.z += c.vz * dt; M4.position.set(c.x, c.y, c.z); M4.rotation.set(c.l * 6, c.l * 4, 0); M4.scale.setScalar(Math.max(0, Math.min(1, c.l * 3)) * c.s); M4.updateMatrix(); confetti.m.setMatrixAt(i, M4.matrix); });
  confetti.m.instanceMatrix.needsUpdate = true;
  for (const t of tracers) if (t.l > 0) { t.l -= dt; t.m.visible = t.l > 0; t.m.material.opacity = Math.max(0, t.l / .12); }
  for (const u of puffs) if (u.l > 0) { u.l -= dt; const k = 1 - Math.max(0, u.l) / .3; u.m.visible = u.l > 0; u.m.scale.setScalar(u.r * (.25 + .75 * Math.sqrt(k))); u.m.material.opacity = .45 * (1 - k); }
  waveStep(dt); for (let i = texts.length; i--;) if ((texts[i].l -= dt) <= 0) texts.splice(i, 1);
}
let trI = 0;
function tracer(a, b, col, wd = .05) {
  const t = tracers[trI = (trI + 1) % tracers.length], L = a.distanceTo(b); if (L < 1) return;
  t.m.position.copy(a).add(b).multiplyScalar(.5); t.m.lookAt(b); t.m.scale.set(wd, wd, L); t.m.material.color.set(col); t.l = .12; t.m.visible = true;
}

/* ---------- เสียง ---------- */
let ac, noise;
function audioOn() { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume?.(); if (!noise) { noise = ac.createBuffer(1, ac.sampleRate * .4, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } } catch {} }
function tone(f, f2, len, vol, type = 'square', at = 0) { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len); }
function hiss(len, vol, freq) { const t = ac.currentTime, s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); s.buffer = noise; f.type = 'lowpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f).connect(g).connect(ac.destination); s.start(t); s.stop(t + len); }
function sfx(k, pos) {
  if (!ac || !noise || S.mute || ac.state !== 'running') return;
  let v = 1; if (pos && locals.length) { const d = Math.min(...locals.map(l => l.pos.distanceTo(pos))); v = clamp(1 - d / 65, 0, 1) ** 2; if (v < .02) return; }
  ({ 0() { hiss(.14, .22 * v, 1800); }, 1() { hiss(.1, .4 * v, 2600); tone(420, 120, .09, .14 * v); }, 2() { hiss(.07, .3 * v, 3400); tone(560, 170, .06, .1 * v); }, 3() { hiss(.24, .7 * v, 1300); tone(190, 55, .18, .24 * v); }, 4() { hiss(.32, .6 * v, 2300); tone(820, 70, .28, .2 * v, 'sawtooth'); },
    5() { hiss(.05, .26 * v, 3800); tone(700, 260, .05, .1 * v); }, 6() { hiss(.4, .6 * v, 900); tone(140, 420, .3, .2 * v, 'sawtooth'); },
    7() { hiss(.3, .7 * v, 500); tone(110, 40, .3, .4 * v, 'triangle'); }, 8() { hiss(.45, .7 * v, 800); tone(110, 380, .35, .22 * v, 'sawtooth'); }, 9() { tone(1500, 380, .08, .1 * v, 'sawtooth'); }, 10() { hiss(.16, .25 * v, 5200); tone(1900, 1200, .14, .05 * v, 'sine'); },
    11() { hiss(.08, .32 * v, 2400); tone(430, 110, .08, .12 * v, 'sawtooth'); }, 12() { tone(180, 720, .22, .2 * v, 'sawtooth'); tone(90, 60, .3, .24 * v, 'triangle'); }, 13() { hiss(.08, .2 * v, 6500); }, 14() { tone(155, 146, .75, .2 * v, 'sawtooth'); tone(233, 220, .75, .13 * v, 'sawtooth'); }, 15() { hiss(.1, .3 * v, 3000); tone(760, 420, .16, .14 * v, 'triangle'); },
    16() { hiss(.08, .3 * v, 4200); tone(1150, 300, .14, .13 * v, 'triangle'); }, 17() { hiss(.05, .24 * v, 4600); tone(1400, 480, .1, .12 * v, 'triangle'); }, 18() { hiss(.07, .3 * v, 900); tone(210, 90, .08, .2 * v, 'triangle'); }, 19() { hiss(.12, .18 * v, 2600); tone(520, 900, .1, .08 * v, 'sine'); },
    20() { hiss(.6, .5 * v, 2200); [523, 659, 784, 988, 1175].forEach((f, i) => tone(f, f * 1.5, .3, .09 * v, 'triangle', i * .04)); tone(160, 60, .5, .25 * v, 'triangle'); }, charge() { [392, 494, 587, 740, 880].forEach((f, i) => tone(f, f * 1.06, .16, .07 * v, 'sine', i * .12)); },
    hit() { tone(1300, 1500, .05, .12, 'sine'); }, hurt() { tone(230, 110, .14, .2, 'triangle'); }, get() { tone(620, 640, .07, .12, 'square'); tone(930, 950, .12, .12, 'square', .07); },
    pop() { tone(300, 1100, .16, .24 * v, 'triangle'); hiss(.18, .3 * v, 3000); }, win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, f, .2, .15, 'square', i * .13)); }, lose() { [440, 370, 294].forEach((f, i) => tone(f, f * .97, .26, .14, 'triangle', i * .2)); }, zone() { tone(660, 660, .16, .12, 'square'); tone(660, 660, .16, .12, 'square', .24); }, step() { tone(480, 480, .05, .05); } })[k]?.();
}

/* ---------- วงโซน ---------- */
const PH = [[45, 25, 52, 3], [30, 22, 30, 5], [25, 20, 16, 8], [20, 18, 6, 12], [15, 15, .5, 18]];
function makeZones(seed, duel) { // ไม่มีบอท: สนามเล็กลงให้เจอกันไว
  const sz = duel ? .55 : 1, r = rngOf(seed ^ 991), z = [{ x: 0, z: 0, r: 96 * sz }];
  for (const p0 of PH) { const p = [0, 0, p0[2] * sz], l = z[z.length - 1], m = Math.min(l.r - p[2], 48) * .75, a = r() * TAU, d = Math.sqrt(r()) * Math.max(0, m); let x = l.x + Math.cos(a) * d, y = l.z + Math.sin(a) * d; const q = Math.hypot(x, y); if (q > 55) { x *= 55 / q; y *= 55 / q; } z.push({ x, z: y, r: p[2] }); }
  return z;
}
function zoneAt(t) {
  if (G.duel) return DZ; const Z = G.zones; let i = 0;
  for (; i < PH.length; i++) { const [w, s, , dps] = PH[i], a = Z[i], b = Z[i + 1]; if (t < w) return { ...a, next: b, left: w - t, i, dps }; t -= w; if (t < s) { const k = t / s; return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, r: a.r + (b.r - a.r) * k, next: b, left: s - t, moving: 1, i, dps }; } t -= s; }
  return { ...Z[i], next: Z[i], left: 0, i, dps: 22 };
}

/* ---------- ตัวละคร ---------- */
function makeActor(o) {
  const a = { hp: MAXHP, armor: KIT.armor, med: KIT.med, drink: KIT.drink, car: -1, seat: 0, down: false, sh: 0, shUsed: false, use: null, rev: 0, lives: 1, alive: true, chute: true, kills: 0, orb: 0, wv: null, w: 1, guns: [0, 1], mag: WEAPONS.map(w => w.mag || 0), cd: 0, rel: 0, swing: 0, yaw: 0, pitch: 0, pos: V(), vel: V(), ground: false, inv: 0, calm: 9, t: Math.random() * 9, spd: 0, camY: 0, shq: 0, she: [0, 0, 0], hurtT: 0, flash: 0, ...o };
  if (a.kind === 'bot') a.armor = 0;
  if (G.duel) { a.tm = teamOf(a); a.color = TSHIRT[a.tm]; }
  a.av = makeAvatar(COLORS[a.color], a.hat, a.chu || 0); scene.add(a.av.root); if (G.duel) teamRing(a);
  a.av.shield = new THREE.Mesh(makeActor.g ||= new THREE.IcosahedronGeometry(1.35, 1), makeActor.s ||= new THREE.MeshBasicMaterial({ color: '#28c3e8', transparent: true, opacity: .34, depthWrite: false })); a.av.shield.position.y = 1; a.av.shield.visible = false; a.av.root.add(a.av.shield); a.av.root.rotation.order = 'YXZ';
  if (coarse) { a.av.blob = new THREE.Mesh(new THREE.CircleGeometry(.6, 16).rotateX(-Math.PI / 2), makeActor.m ||= new THREE.MeshBasicMaterial({ color: '#10243a', transparent: true, opacity: .32, depthWrite: false })); a.av.blob.position.y = .04; a.av.root.add(a.av.blob); } actors.push(a); return a;
}
function removeActor(a) { scene.remove(a.av.root); const i = actors.indexOf(a); if (i >= 0) actors.splice(i, 1); }
const mine = a => a.kind === 'me' || a.kind === 'bot' && (!G.net || Net.isHost());
const enemy = (a, b) => a !== b && (G.duel ? a.tm !== b.tm : a.kind === 'bot' || b.kind === 'bot' || !G.team);
const byId = id => actors.find(a => a.id === id);
const targetable = a => a.alive && !a.chute && a.inv <= 0;

function regear(a) { if (a.g0) { a.guns = a.g0.slice(); if (!a.guns.includes(a.w)) a.w = a.w0; } } // กลับมาใช้อาวุธที่เลือกไว้ตอนแรก
function dropIn(a, first) {
  const z = first ? { x: 0, z: 0, r: G.bots ? 62 : 42 } : (() => { const q = zoneAt(G.t); return q.moving || q.left < 12 ? q.next : q; })();
  const an = Math.random() * TAU, r = Math.sqrt(Math.random()) * Math.min(z.r * .8, 62);
  let x = z.x + Math.cos(an) * r, y = z.z + Math.sin(an) * r; const q = Math.hypot(x, y); if (q > 68) { x *= 68 / q; y *= 68 / q; }
  a.pos.set(x, first ? 58 : 38, y); a.vel.set(0, 0, 0); a.chute = true; a.alive = true; a.hp = MAXHP; a.down = false; a.car = -1; a.sh = 0; a.shUsed = false; a.use = null; a.rev = 0; if (!first) { a.med = Math.max(a.med, 1); a.drink = Math.max(a.drink, 2); a.armor = 50; } a.calm = 9; a.inv = 0; a.rel = 0; a.yaw = Math.atan2(a.pos.x, a.pos.z); a.pitch = first ? -.45 : -.2; a.camY = a.pos.y;
  a.orb = 0; a.wv = null; regear(a); a.mag = WEAPONS.map(w => w.mag || 0); if (a.kind === 'me' && a.key) a.pitch = -.12;
}
function move(a, dt, wx, wz, jump) {
  const n = Math.ceil(dt / .017), h = dt / n;
  for (let s = 0; s < n; s++) {
    const p = a.pos, k = a.fly > 0 ? .5 : a.ground || a.chute ? 14 : 5; a.fly -= h;
    a.vel.x += (wx - a.vel.x) * Math.min(1, k * h); a.vel.z += (wz - a.vel.z) * Math.min(1, k * h);
    for (const ax of ['x', 'z']) {
      const nx = p.x + (ax === 'x' ? a.vel.x * h : 0), nz = p.z + (ax === 'z' ? a.vel.z * h : 0), top = World.hit(nx, p.y, nz);
      if (top === -Infinity) { p.x = nx; p.z = nz; }
      else if (top - p.y <= STEP && World.hit(nx, top + .01, nz) === -Infinity) { p.x = nx; p.z = nz; p.y = top + .002; if (a.vel.y < 0) a.vel.y = 0; }
      else { a.vel[ax] = 0; a.bump = 1; }
    }
    const r = Math.hypot(p.x, p.z), pier = World.pier && Math.abs(p.x) < 2.6 && p.z > 60; if (r > ISLE && !pier) { p.x *= ISLE / r; p.z *= ISLE / r; } if (p.z > 88) p.z = 88;
    if (a.chute) a.vel.y = -9; else a.vel.y = Math.max(-28, a.vel.y - 21 * h);
    if (a.ground && World.pads) for (const q of World.pads) if (Math.abs(q[0] - p.x) < 1.15 && Math.abs(q[1] - p.z) < 1.15 && p.y < .3) { a.vel.y = q[2]; a.ground = false; if (a.kind === 'me') sfx('pop', p); burst(V(p.x, .3, p.z), ['#ff8fc4', '#ffffff', '#9fdcff'], 8, 5); }
    if (jump && a.ground && !a.chute) { a.vel.y = 8; a.ground = false; jump = false; }
    const ny = p.y + a.vel.y * h, top = World.hit(p.x, ny, p.z); a.ground = false;
    if (a.vel.y <= 0) { const f = Math.max(0, top); if (ny <= f) { p.y = f; a.vel.y = 0; a.ground = true; if (a.chute) { a.chute = false; a.inv = 1.2; } } else p.y = ny; }
    else if (top !== -Infinity) a.vel.y = 0; else p.y = ny;
  }
}

/* ---------- ยิงและความเสียหาย ---------- */
const eyeOf = a => V(a.pos.x, a.pos.y + 1.5, a.pos.z);
function rayActors(o, d, max, me) {
  let best = null, t = max;
  for (const b of actors) if (enemy(me, b) && targetable(b)) { const p = b.pos, h = World.rayBox([p.x - .5, p.y, p.z - .5, p.x + .5, p.y + (b.down ? .8 : 1.98), p.z + .5], o, d); if (h < t) { t = h; best = b; } }
  return [best, t];
}
function muzzle(a) { if (inFpp(a)) { const f = fwd(a.yaw, a.pitch), q = a.ads ? .02 : .24; return V(a.pos.x + Math.cos(a.yaw) * q + f.x * .9, a.camY + 1.5 + f.y * .9, a.pos.z - Math.sin(a.yaw) * q + f.z * .9); } const c = Math.cos(a.yaw), s = Math.sin(a.yaw); return V(a.pos.x + c * .42 - s * .9, a.pos.y + 1.4, a.pos.z - s * .42 - c * .9); }
function fire(a, dir) {
  const w = WEAPONS[a.w]; a.cd = w.cd; a.swing = w.melee ? .4 : .08; a.shq++; a.inv = 0;
  sfx(a.w, a.pos);
  const mul = a.kind === 'bot' && w.dmg > 20 ? DIFF[G.diff].dmg : 1, soft = b => !G.duel && a.kind === 'bot' && b.kind === 'bot' ? .25 : 1;
  if (w.wave) return waveFire(a, dir, w);
  if (w.melee || w.horn) {
    const f = fwd(a.yaw, 0), arc = w.horn ? .72 : w.arc ?? .35; areaFx(a, w);
    for (const b of actors) if (enemy(a, b) && targetable(b)) { const d = b.pos.clone().sub(a.pos), l = Math.hypot(d.x, d.z); if (l < w.range && Math.abs(d.y) < (w.horn ? 4 : 1.8) && (l < .6 || (d.x * f.x + d.z * f.z) / l > arc) && (!w.horn || sees(a, b))) damage(b, w.dmg * mul * soft(b), a, false); }
    a.she = [a.pos.x, a.pos.y, a.pos.z]; return;
  }
  if (w.proj) return launch(a, dir, w, mul, soft);
  a.mag[a.w]--; const o = eyeOf(a), mz = muzzle(a), sums = new Map();
  for (let i = 0; i < (w.pel || 1); i++) {
    const sp = w.sp * (a.ads ? .45 : 1) * (a.spd > 7 ? 1.6 : 1), d = dir.clone(); d.x += (Math.random() - .5) * 2 * sp; d.y += (Math.random() - .5) * 2 * sp; d.z += (Math.random() - .5) * 2 * sp; d.normalize();
    const wall = World.ray(o, d, w.range), [b, t] = rayActors(o, d, wall, a), end = o.clone().addScaledVector(d, t);
    if (w.boom) { burst(end, ['#ff7a1a', '#ffd21f', '#ffffff'], 34, 11); sfx(3, end); for (const e of actors) if (enemy(a, e) && targetable(e)) { const q = Math.hypot(e.pos.x - end.x, e.pos.y + 1 - end.y, e.pos.z - end.z); if (q < w.boom) sums.set(e, [w.dmg * (1 - q / w.boom * .6), false]); } }
    else if (b) { const head = !b.down && end.y > b.pos.y + 1.42, s = sums.get(b) || [0, false]; s[0] += w.dmg * (head ? 1.5 : 1); s[1] ||= head; sums.set(b, s); }
    else if (t < w.range - .1 && i < 3 && !w.boom) burst(end, ['#fff27a', '#ffffff'], 2, 2.5);
    if (i < 4) shotLine(a, w, mz, end); a.she = [end.x, end.y, end.z];
  }
  for (const [b, [d, h]] of sums) damage(b, d * mul * soft(b), a, h);
}
const shotLine = (a, w, mz, end) => tracer(mz, end, w.col2 && a.shq % 2 ? w.col2 : w.col || (a.kind === 'bot' ? '#ff9d5c' : '#fff27a'), w.beam);
function areaFx(a, w) { // แรงกระแทกค้อนและคลื่นแตร
  const f = fwd(a.yaw, 0); if (w.horn) for (const k of [2.5, 5.5, 9]) puff(V(a.pos.x + f.x * k, a.pos.y + 1.3, a.pos.z + f.z * k), .7 + k * .28, w.col);
  else if (w.arc != null) { puff(V(a.pos.x + f.x * 1.6, a.pos.y + .2, a.pos.z + f.z * 1.6), 2.6, w.col); burst(V(a.pos.x + f.x * 1.6, a.pos.y + .2, a.pos.z + f.z * 1.6), ['#c9b08a', '#ffffff', w.col], 14, 7); }
}
/* ลูกจรวด ลูกพลัง และระเบิดที่ลอยไปหาเป้าจริง */
const shots = [], puffs = []; let shotGeo;
function puff(p, r, col) {
  let u = puffs.find(q => q.l <= 0); if (!u) { if (puffs.length > 23) return; u = { m: new THREE.Mesh(puff.g ||= new THREE.IcosahedronGeometry(1, 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })), l: 0 }; scene.add(u.m); puffs.push(u); }
  u.l = .3; u.r = r; u.m.position.copy(p); u.m.material.color.set(col); u.m.visible = true; u.m.scale.setScalar(.01);
}
function flyShot(k, from, to, T, H, done) {
  shotGeo ||= { 8: gunGeo([{ b: [0, 0, .25], t: [0, 0, -.25], r: .11, r2: .11, n: 8, col: '#e8edf3' }, { b: [0, 0, -.25], t: [0, 0, -.52], r: .11, n: 8, col: '#f0382b' }, [0, 0, .2, .4, .03, .16, '#f0382b'], [0, 0, .2, .03, .4, .16, '#f0382b'], { b: [0, 0, .25], t: [0, 0, .7], r: .1, n: 8, col: '!#ffb13d' }]), 12: gunGeo([{ b: [0, 0, -.2], t: [0, 0, 0], r: .06, r2: .22, n: 8, col: '!#d9bcff' }, { b: [0, 0, 0], t: [0, 0, .55], r: .22, n: 8, col: '!#8a4dff' }]), 19: weaponGeos[19] };
  const m = new THREE.Mesh(shotGeo[k], gunMat()); m.position.copy(from); m.lookAt(from.clone().multiplyScalar(2).sub(to)); if (k === 19) m.scale.setScalar(1.3); scene.add(m); shots.push({ k, m, a: from, b: to, T: Math.max(.03, T), t: 0, H, done });
}
function launch(a, dir, w, mul, soft) {
  a.mag[a.w]--; const k = a.w, mz = muzzle(a), o = eyeOf(a); let end, T, H = 0;
  if (w.arcing) { // ขว้างโค้งตามแรงโน้มถ่วง
    const g = 16, v = dir.clone().multiplyScalar(w.proj); v.y += 4.5; const p = o.clone(), q = V(); T = 0;
    while (T < 3) { v.y -= g * .015; q.copy(v).multiplyScalar(.03); const L = q.length(); q.divideScalar(L); const wall = World.ray(p, q, L), [, t] = rayActors(p, q, wall, a); v.y -= g * .015; p.addScaledVector(q, t); T += .03 * t / L; if (t < L - 1e-4) break; }
    end = p; H = g * T * T / 8;
  } else { const d = dir.clone(), sp = w.sp * (a.ads ? .45 : 1); d.x += (Math.random() - .5) * 2 * sp; d.y += (Math.random() - .5) * 2 * sp; d.z += (Math.random() - .5) * 2 * sp; d.normalize(); const [, t] = rayActors(o, d, World.ray(o, d, w.range), a); end = o.clone().addScaledVector(d, t); T = t / w.proj; }
  a.she = [end.x, end.y, end.z];
  flyShot(k, mz, end, T, H, () => { if (!actors.includes(a) || G.over) return; for (const e of actors) if (enemy(a, e) && targetable(e)) { const q = Math.hypot(e.pos.x - end.x, e.pos.y + 1 - end.y, e.pos.z - end.z); if (q < w.boom) damage(e, w.dmg * mul * soft(e) * (1 - q / w.boom * .6), a, false); } });
}
function stepShots(dt) {
  for (let i = shots.length; i--;) { const s = shots[i], k = Math.min(1, (s.t += dt) / s.T); s.m.position.lerpVectors(s.a, s.b, k); s.m.position.y += 4 * s.H * k * (1 - k); if (s.k === 19) s.m.rotation.set(s.t * 9, s.t * 6, 0); if (k < 1) continue;
    const w = WEAPONS[s.k]; scene.remove(s.m); shots.splice(i, 1); burst(s.b, [w.col, '#ffffff', '#ffd21f'], 30, 11); puff(s.b, w.boom * .8, w.col); sfx(3, s.b); s.done?.(); }
}
function damage(b, d, by, head) {
  d = Math.max(1, Math.round(d));
  if (by.kind === 'me') { by.hitT = .18; by.headT = head ? .3 : 0; sfx('hit'); texts.push({ p: V(b.pos.x + (Math.random() - .5) * .6, b.pos.y + 2.1, b.pos.z), s: d >= 5000 ? 'ชน!' : String(d), l: .8, c: head ? '#ffd21f' : '#ffffff', to: by }); b.seen = 2.5; }
  burst(V(b.pos.x, b.pos.y + 1.2, b.pos.z), [COLORS[b.color], '#ffffff'], 3, 3);
  if (mine(b)) applyDmg(b, d, by.id); else { const e = G.dealt[b.id] ||= [0, '']; e[0] += d; e[1] = by.id; }
}
function applyDmg(b, d, id) {
  if (!targetable(b) || b.sh > 0 || duelHold()) return;
  b.calm = 0; b.last = id; const by = byId(id), human = b.kind === 'me';
  if (by) { b.hurtDir = Math.atan2(by.pos.x - b.pos.x, by.pos.z - b.pos.z); if (b.ai) { b.ai.tgt = by; b.ai.think = 0; } }
  if (human) { b.hurtT = .5; sfx('hurt'); }
  if (d >= 5000) return knock(b, id); // โดนรถชน เลือดหมดทันที
  if (b.down) { b.hp -= d; if (b.hp <= 0) knock(b, id); return; }
  const w = by && WEAPONS[by.w] || {}, s = w.pierce ? 0 : Math.min(b.armor, d * .6); b.armor -= s;
  if (w.push && b.car < 0 && by !== b) { const x = b.pos.x - by.pos.x, z = b.pos.z - by.pos.z, l = Math.hypot(x, z) || 1; b.vel.set(x / l * w.push, 3 + w.push * .3, z / l * w.push); b.ground = false; b.fly = .45; } b.hp -= d - s;
  // เลือดเหลือ 10% โล่ฉุกเฉินทำงาน 5 วินาที หนึ่งครั้งต่อชีวิต
  if (!G.duel && human && b.hp <= MAXHP * .1 && !b.shUsed) { b.hp = MAXHP * .1; b.shUsed = true; b.sh = 5; sfx('win'); return; }
  if (b.hp <= 0) fall(b, id);
}
function fall(b, id) { // คนล้มแล้วคลานได้ บอทเด้งออกเลย
  if (b.kind !== 'me' || G.duel) return knock(b, id);
  waveEnd(b, true); if (b.car >= 0) getOut(b); b.down = true; b.hp = DOWNHP; b.rev = 0; b.use = null; b.ads = false; b.inv = .8; b.last = id; sfx('lose');
}
function standUp(b, hp) { b.down = false; b.hp = hp; b.rev = 0; b.use = null; b.inv = 1.5; sfx('get'); b.note = 'แรงกลับมาแล้ว'; b.noteT = 1.8; }
function startUse(a, k) {
  if (a.use || a.wv || a.car >= 0 && a.seat === 0 || a.chute) return; if (a.down && k !== 'med') { a.note = 'ต้องใช้กล่องพยาบาล'; a.noteT = 1.5; return; }
  if (!a[k]) { a.note = k === 'med' ? 'กล่องพยาบาลหมดแล้ว' : 'ยาน้ำหมดแล้ว'; a.noteT = 1.5; return; } if (a.hp >= MAXHP && !a.down) { a.note = 'เลือดเต็มอยู่แล้ว'; a.noteT = 1.2; return; }
  const T = k === 'med' ? 3 : 1.2; a.use = { k, t: T, T }; a.rel = 0;
}
function care(a, dt) { // ใช้ยา ช่วยเพื่อน และเลือดไหลตอนล้ม
  if (a.use && (a.use.t -= dt) <= 0) { const k = a.use.k; a.use = null; a[k]--; if (a.down) return standUp(a, 100); a.hp = Math.min(MAXHP, a.hp + (k === 'med' ? 150 : 60)); sfx('get'); }
  if (!a.down) return;
  const pal = actors.find(b => b !== a && b.kind !== 'bot' && b.alive && !b.down && !b.chute && !enemy(a, b) && b.pos.distanceTo(a.pos) < 2.4);
  a.pal = pal; if (pal) { a.rev += dt; if (a.rev >= 3) return standUp(a, 80); } else { a.rev = 0; if (!a.use) { a.hp -= 4 * dt; if (a.hp <= 0) knock(a, a.last || 'zone'); } }
}
function knock(b, id) {
  dropBox(b); waveEnd(b);
  b.alive = false; b.down = false; b.car = -1; b.use = null; b.sh = 0; b.hp = 0; b.armor = 0; b.lives--; b.wait = 3; b.ads = false; popFx(b);
  addFeed(id, b.id); if (G.net) { G.fe.push([++G.fq, id, b.id]); G.fe = G.fe.slice(-8); }
}
function popFx(b) { burst(V(b.pos.x, b.pos.y + 1, b.pos.z), [COLORS[b.color], '#ffd21f', '#ffffff', '#ffcf9e'], 26, 9); sfx('pop', b.pos); }
function addFeed(k, v) {
  const a = byId(k), b = byId(v); if (a) { a.kills++; if (a.kind === 'me' && a !== b) a.koT = 1.6, a.koN = b?.name || ''; }
  G.feed.push({ a: k === 'zone' ? 'วงโซน' : a?.name || '?', b: b?.name || '?', l: 5, me: a?.kind === 'me' || b?.kind === 'me' }); if (G.feed.length > 4) G.feed.shift();
}

/* ---------- ของเก็บ ---------- */
const ITEM = { med: { n: 'กล่องพยาบาล', c: '#ffffff' }, drink: { n: 'ยาน้ำ', c: '#ff5a8a' }, arm: { n: 'เกราะ +50', c: '#28c3e8' } };
WEAPONS.forEach((w, i) => { ITEM[i] = { n: w.n, c: w.col || ['', '', '#2f9e44', '#f0382b', '#7048e8', '#ff5a8a', '#ff7a1a'][i] }; });
let itemGeo;
function spawnItems(seed) {
  itemGeo ||= { med: boxesGeo([[0, 0, 0, .7, .5, .5, '#fff'], [0, 0, 0, .4, .14, .54, '#f0382b'], [0, 0, 0, .14, .4, .54, '#f0382b']]), arm: boxesGeo([[0, 0, 0, .7, .75, .3, '#28c3e8'], [0, .08, 0, .3, .3, .34, '#ffd21f']]), drink: boxesGeo([[0, 0, 0, .3, .5, .3, '#ff5a8a'], [0, .02, 0, .32, .2, .32, '#ffffff'], [0, .34, 0, .16, .2, .16, '#23334a']]), beam: new THREE.BoxGeometry(.12, 3, .12), pad: new THREE.BoxGeometry(1, .06, 1) };
  for (const i of items) scene.remove(i.g); items.length = 0;
  const r = rngOf(seed), kinds = ['med', 'drink', 'arm', 0, 0, 0, 0, 0, 'med', 'drink', 'arm', 'drink'];
  World.loot.forEach(([x, y, z], i) => {
    const k = kinds[r() * kinds.length | 0] || MAINS[r() * MAINS.length | 0]; if (r() < .12) return;
    const g = new THREE.Group(), m = new THREE.Mesh(typeof k === 'number' ? weaponGeos[k] : itemGeo[k], typeof k === 'number' ? gunMat() : partMat()); m.scale.setScalar(typeof k === 'number' ? 1.35 : 1); m.position.y = .8; m.castShadow = true;
    const mt = new THREE.MeshBasicMaterial({ color: ITEM[k].c, transparent: true, opacity: .45, depthWrite: false }), b = new THREE.Mesh(itemGeo.beam, mt), p = new THREE.Mesh(itemGeo.pad, mt); b.position.y = 1.6; p.position.y = .06;
    g.add(m, b, p); g.position.set(x, y, z); scene.add(g); items.push({ i, k, g, m, x, y, z });
  });
}
function takeItem(it) { it.gone = true; it.g.visible = false; G.gone.add(it.i); }
function tryPick(a) {
  for (const it of items) if (!it.gone && Math.abs(it.x - a.pos.x) < 1.3 && Math.abs(it.z - a.pos.z) < 1.3 && Math.abs(it.y - a.pos.y) < 1.5) {
    if (it.k === 'orb' || it.k === 'box') { if (!takeSpecial(a, it)) continue; takeItem(it); if (G.net) G.tk.push(it.i); sfx('get'); continue; }
    if (it.k === 'med' || it.k === 'drink') { if (a[it.k] >= 5) continue; a[it.k]++; }
    else if (it.k === 'arm') { if (a.armor >= 100) continue; a.armor = Math.min(100, a.armor + 50); }
    else { if (a.guns.includes(it.k)) { if (a.mag[it.k] >= (WEAPONS[it.k].mag || 0)) continue; } else { if (a.guns.length >= BAG) continue; a.guns.push(it.k); a.guns.sort((x, y) => x - y); if (a.w < 2) { a.w = it.k; a.rel = 0; } } a.mag[it.k] = WEAPONS[it.k].mag || 0; }
    takeItem(it); if (G.net) G.tk.push(it.i); sfx('get'); a.note = 'ได้ ' + ITEM[it.k].n; a.noteT = 1.8;
  }
}

/* ---------- การควบคุม ---------- */
const keys = new Set(), mouse = { fire: false, ads: false, dx: 0, dy: 0 }, tch = { x: 0, y: 0, dx: 0, dy: 0, fire: false, jump: false, ads: false }, edge = new Set();
addEventListener('keydown', e => {
  if (mode !== 'play' || e.target.closest?.('input')) return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'Slash', 'Enter'].includes(e.code) && !paused) e.preventDefault();
  if (!e.repeat) { keys.add(e.code); edge.add(e.code); if (e.code === 'KeyP' || e.code === 'Escape' && !document.pointerLockElement) pause(!paused); }
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => { keys.clear(); mouse.fire = mouse.ads = false; });
const canLock = !coarse && canvas.requestPointerLock; let drag = false, lockWas = false;
const lock = () => { if (canLock && !document.pointerLockElement) try { canvas.requestPointerLock()?.catch?.(() => {}); } catch {} };
canvas.addEventListener('mousedown', e => { if (mode !== 'play' || paused) return; audioOn(); const locked = !!document.pointerLockElement; if (!locked) lock(); drag = true; if (e.button === 0) mouse.fire = true; if (e.button === 2) mouse.ads = true; });
addEventListener('mouseup', e => { drag = false; if (e.button === 0) mouse.fire = false; if (e.button === 2) mouse.ads = false; });
addEventListener('contextmenu', e => { if (mode === 'play') e.preventDefault(); });
addEventListener('mousemove', e => { if (mode === 'play' && !coarse && !paused) { mouse.dx += clamp(e.movementX, -180, 180); mouse.dy += clamp(e.movementY, -180, 180); } });
addEventListener('wheel', e => { if (mode === 'play' && locals[0]) cycle(locals[0], e.deltaY > 0 ? 1 : -1); }, { passive: true });
document.addEventListener('pointerlockchange', () => { const l = !!document.pointerLockElement; if (lockWas && !l && mode === 'play' && !$('sheet').hidden === false) pause(true); lockWas = l; });
// จอสัมผัส: ซ้ายเดิน ขวาหันกล้อง ปุ่มยิงลากเล็งได้
(() => {
  const T = $('touch'), knob = $('stick').firstElementChild, st = {};
  T.addEventListener('pointerdown', e => {
    e.preventDefault(); audioOn(); const ws = e.target.closest('.ws'); if (ws) return pickGun(locals[0], +ws.dataset.w); const b = e.target.closest('.tb'), id = b?.id;
    if (id === 'tFire') tch.fire = true; else if (id === 'tJump') tch.jump = true; else if (id === 'tSlide') { tch.slide = true; return; } else if (id === 'tWave') { edge.add('KeyT'); return; } else if (id === 'tReload') { edge.add('KeyR'); return; } else if (id === 'tMed' || id === 'tDrink' || id === 'tCar') { edge.add({ tMed: 'KeyH', tDrink: 'KeyG', tCar: 'KeyE' }[id]); return; } else if (id === 'tAim') { tch.ads = !tch.ads; b.classList.toggle('on', tch.ads); return; }
    const left = !b && e.clientX < W * .42; st[e.pointerId] = { left, id, x: e.clientX, y: e.clientY, ox: e.clientX, oy: e.clientY }; try { T.setPointerCapture(e.pointerId); } catch {}
  });
  T.addEventListener('pointermove', e => {
    const s = st[e.pointerId]; if (!s) return;
    if (s.left) { let x = (e.clientX - s.ox) / 48, y = (e.clientY - s.oy) / 48; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } tch.x = x; tch.y = y; knob.style.transform = `translate(${x * 38}px,${y * 38}px)`; }
    else { tch.dx += e.clientX - s.x; tch.dy += e.clientY - s.y; } s.x = e.clientX; s.y = e.clientY;
  });
  const end = e => { const s = st[e.pointerId]; if (!s) return; delete st[e.pointerId]; if (s.left) { tch.x = tch.y = 0; knob.style.transform = ''; } if (s.id === 'tFire') tch.fire = false; if (s.id === 'tJump') tch.jump = false; };
  T.addEventListener('pointerup', end); T.addEventListener('pointercancel', end);
})();
function cycle(a, d) { if (!a.alive || a.wv) return; const i = a.guns.indexOf(a.w); a.w = a.guns[(i + d + a.guns.length) % a.guns.length]; a.rel = 0; a.cd = .2; }

function control(a, dt) {
  let ix = 0, iz = 0, jump = false, trig = false, run = true; const K = c => keys.has(c), E = c => edge.has(c);
  if (a.key) { // ผู้เล่นคนที่สอง ใช้ลูกศร
    a.turn = (a.turn || 0) + (((K('ArrowLeft') ? 1 : 0) - (K('ArrowRight') ? 1 : 0)) * 2.5 - (a.turn || 0)) * Math.min(1, dt * 12); if (a.car < 0) a.yaw += a.turn * dt;
    if (a.car >= 0) ix = (K('ArrowRight') ? 1 : 0) - (K('ArrowLeft') ? 1 : 0);
    iz = (K('ArrowDown') ? 1 : 0) - (K('ArrowUp') ? 1 : 0); if (E('Comma')) startUse(a, 'med'); if (E('KeyM')) startUse(a, 'drink'); if (E('KeyL')) carKey(a); jump = K('ShiftRight') || K('Numpad1'); trig = K('Enter') || K('Numpad0') || K('NumpadEnter'); if (E('KeyN')) waveStart(a); if (E('Slash') || E('Period') || E('NumpadDecimal')) cycle(a, 1);
    if (a.lock) { const d = a.lock.pos.clone().sub(a.pos), y = Math.atan2(-d.x, -d.z); if (trig && !a.turn) a.yaw += angDiff(y, a.yaw) * Math.min(1, dt * 5); a.pitch += (clamp(Math.atan2(d.y, Math.hypot(d.x, d.z)), -.6, .6) - a.pitch) * Math.min(1, dt * 6); } else a.pitch += (-.08 - a.pitch) * Math.min(1, dt * 3);
  } else {
    const sn = (a.ads ? (WEAPONS[a.w].zoom ? .35 : .6) : 1); a.yaw -= (mouse.dx * .0023 + tch.dx * .0065) * sn; a.pitch = clamp(a.pitch - (mouse.dy * .0021 + tch.dy * .005) * sn, -1.25, 1.1); if (Math.abs(mouse.dx) + Math.abs(tch.dx) > 1) a.lookT = 1.5; mouse.dx = mouse.dy = tch.dx = tch.dy = 0;
    ix = (K('KeyD') ? 1 : 0) - (K('KeyA') ? 1 : 0) + tch.x; iz = (K('KeyS') ? 1 : 0) - (K('KeyW') ? 1 : 0) + tch.y; jump = K('Space') || tch.jump; trig = mouse.fire || tch.fire; run = !K('ShiftLeft') || locals.length > 1;
    if (!a.chute && a.inv > 0 && a.pitch < -.06 && !a.ads) a.pitch += (-.05 - a.pitch) * Math.min(1, dt * 5); // ลงถึงพื้นแล้วเงยหน้าให้เอง
    a.ads = (mouse.ads || tch.ads) && !WEAPONS[a.w].melee && !a.chute && !a.down && !a.wv && a.car < 0; if (E('KeyT')) waveStart(a); if (E('KeyV')) toggleView(); if (E('KeyH')) startUse(a, 'med'); if (E('KeyG')) startUse(a, 'drink'); if (E('KeyE') || E('KeyF')) carKey(a); if (E('KeyQ')) cycle(a, 1); if (E('KeyR') && WEAPONS[a.w].mag > a.mag[a.w] && !a.rel) a.rel = WEAPONS[a.w].rel;
    for (let i = 0; i < BAG; i++) if (E('Digit' + (i + 1)) && a.guns[i] != null) pickGun(a, a.guns[i]);
  }
  if (a.wv) trig = false;
  if (G.duel) { if (G.rd.ph === 0) { ix = iz = 0; jump = false; } if (G.rd.ph !== 1) trig = false; }
  const l = Math.hypot(ix, iz); if (l > 1) { ix /= l; iz /= l; }
  if (G.duel) { DT = dt; slide(a, a.key ? E('KeyK') : E('KeyC') || tch.slide, l); tch.slide = false; }
  if (a.car >= 0) { ride(a, dt, ix, iz); findLock(a); if (a.seat === 0) { a.lock = null; return; } if (WEAPONS[a.w].mag && a.mag[a.w] <= 0 && !a.rel) a.rel = WEAPONS[a.w].rel; if (trig && !WEAPONS[a.w].melee && a.cd <= 0 && !a.rel && !a.use) fire(a, aimDir(a)); return; }
  a.cy = undefined;
  const sp = a.chute ? 11 : a.down ? 1.7 : a.use || a.wv ? 3.4 : a.ads ? 3.6 : a.sl > 0 ? 8 + 9 * a.sl / .5 : run ? (G.duel ? 8.2 : 7.6) : 3.8, c = Math.cos(a.yaw), s = Math.sin(a.yaw);
  const rn = a.down || a.chute ? 1 : WEAPONS[a.w].run || 1; move(a, dt, (ix * c + iz * s) * sp * rn, (-ix * s + iz * c) * sp * rn, jump && !a.down);
  a.spd = Math.hypot(a.vel.x, a.vel.z); findLock(a);
  const w = WEAPONS[a.w];
  if (w.mag && a.mag[a.w] <= 0 && !a.rel) a.rel = w.rel;
  if (trig && !a.chute && !a.down && !a.use && a.cd <= 0 && !a.rel) { fire(a, aimDir(a)); if (!w.melee && !a.key) a.pitch = Math.min(1.1, a.pitch + (w.zoom ? .03 : w.pel ? .025 : .005)); }
  waveTick(a, dt); if (!a.down) tryPick(a); a.near = a.down || a.chute ? null : enterCar(a);
}
function carKey(a) { if (a.wv) return; if (a.car >= 0) getOut(a); else if (!a.down && !a.chute) { const c = enterCar(a); if (c) getIn(a, c); } }
function camOf(a) { // ตำแหน่งกล้องเหนือไหล่
  const f = fwd(a.yaw, a.pitch), rx = Math.cos(a.yaw), rz = -Math.sin(a.yaw), riding = a.car >= 0, head = V(a.pos.x, a.camY + (a.down ? .9 : riding ? 2.1 : 1.7), a.pos.z); if (a.ads && WEAPONS[a.w].zoom) return [head, f, 0];
  if (inFpp(a)) return [V(a.pos.x, a.camY + (a.down ? .62 : riding ? 1.74 : 1.66) - .6 * (a.slv || 0), a.pos.z), f, 0];
  const sd = a.chute || riding && a.seat === 0 ? 0 : a.ads ? .7 : .95, back = a.chute ? 10.5 : riding ? 7.5 : a.ads ? 2.3 : 4.9, off = V(rx * sd - f.x * back, (a.chute ? 2.6 : .25) - f.y * back, rz * sd - f.z * back), L = off.length(); off.divideScalar(L);
  const t = Math.min(L, Math.max(.15, World.ray(head, off, L + .3) - .3)); return [head.addScaledVector(off, t), f, t];
}
function findLock(a) {
  a.lock = null; if (duelHold()) return; const cone = a.key ? .5 : !S.assist ? 0 : coarse ? .13 : .04; if (!cone || a.chute || a.down) return;
  const [c, f] = camOf(a), rg = WEAPONS[a.w].range; let best = cone;
  for (const b of actors) if (enemy(a, b) && targetable(b)) {
    const d = V(b.pos.x - c.x, b.pos.y + 1.1 - c.y, b.pos.z - c.z), L = d.length(); if (L > rg + 5 || d.dot(f) < 0) continue;
    const an = a.key ? Math.abs(angDiff(Math.atan2(-d.x, -d.z), a.yaw)) : Math.max(0, Math.acos(clamp(d.dot(f) / L, -1, 1)) - .6 / L);
    if (an < best && sees(a, b)) { best = an; a.lock = b; }
  }
}
function sees(a, b) { const o = eyeOf(a), d = V(b.pos.x - o.x, b.pos.y + 1.2 - o.y, b.pos.z - o.z), L = d.length(); d.divideScalar(L || 1); return World.ray(o, d, L) >= L - .3; }
function aimDir(a) {
  const o = eyeOf(a);
  if (a.lock) return V(a.lock.pos.x, a.lock.pos.y + 1.15, a.lock.pos.z).sub(o).normalize();
  const [c, f, back] = camOf(a), st = c.clone().addScaledVector(f, back), t = World.ray(st, f, 150), [, u] = rayActors(st, f, t, a);
  return st.addScaledVector(f, Math.max(u, 2)).sub(o).normalize();
}

/* ---------- บอท ---------- */
function botThink(a) {
  const D = DIFF[G.diff], A = a.ai, z = zoneAt(G.t), nz = z.next; let best = null, bd = D.see;
  for (const b of actors) if (enemy(a, b) && targetable(b) && !b.down && !(b.sh > 0)) { let d = a.pos.distanceTo(b.pos); if (b === A.tgt) d *= .7; if (d < bd && sees(a, b)) { bd = d; best = b; } }
  if (best !== A.tgt) { A.tgt = best; A.react = D.react * (.7 + Math.random() * .6); } if (best) A.lastSeen = G.t;
  if (G.duel && (!A.goal || G.t > A.gt || Math.hypot(A.goal[0] - a.pos.x, A.goal[1] - a.pos.z) < 2.5)) { A.goal = botGoal(a); A.gt = G.t + 3 + Math.random() * 4; A.out = false; }
  const out = Math.hypot(a.pos.x - nz.x, a.pos.z - nz.z) > nz.r * .85 && (z.moving || z.left < 14);
  if (!G.duel && (!A.goal || out !== A.out || G.t > A.gt || Math.hypot(A.goal[0] - a.pos.x, A.goal[1] - a.pos.z) < 2.5)) {
    A.out = out; A.gt = G.t + 9 + Math.random() * 6; const q = out ? nz : z, r = Math.sqrt(Math.random()) * Math.min(q.r * .8, 60), t = Math.random() * TAU; let gx = q.x + Math.cos(t) * r, gz = q.z + Math.sin(t) * r;
    if (!out && Math.random() < .4) { const p = pick(World.places); if (Math.hypot(p[1] - q.x, p[2] - q.z) < q.r * .9) [, gx, gz] = p; } A.goal = [gx, gz];
  }
  // เลือกทิศที่ไม่ชนกำแพง
  let yaw = Math.atan2(-(A.goal[0] - a.pos.x), -(A.goal[1] - a.pos.z)), sp = 5.2;
  if (best && !out) { const t = Math.atan2(-(best.pos.x - a.pos.x), -(best.pos.z - a.pos.z)), want = a.w === 3 || a.w === 5 ? 8 : a.w === 4 ? 28 : 14; if (Math.random() < .12) A.side *= -1; yaw = t + A.side * (bd > want + 4 ? .5 : bd < want - 5 ? 2.5 : 1.5); sp = 3.6; }
  if (Math.hypot(a.pos.x - A.px, a.pos.z - A.pz) < .15 && !a.chute) { if (++A.stuck > 3) { A.stuck = 0; A.goal = null; A.jump = 1; A.det = G.t + 1.2; A.dy = yaw + (Math.random() < .5 ? 1.8 : -1.8) + Math.random(); } } else A.stuck = 0; A.px = a.pos.x; A.pz = a.pos.z;
  if (G.t < A.det) yaw = A.dy;
  const o = V(a.pos.x, a.pos.y + 1.3, a.pos.z);
  for (const f of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1]) { const y = yaw + f * A.turn; if (World.ray(o, fwd(y, 0), 2.4) >= 2.35) { yaw = y; break; } }
  A.yaw = yaw; A.sp = sp;
}
function botStep(a, dt) {
  if (G.duel && G.rd.ph !== 1) { a.spd = 0; a.vel.x = a.vel.z = 0; return; }
  const A = a.ai, D = DIFF[G.diff]; if ((A.think -= dt) <= 0) { A.think = .16 + Math.random() * .1; botThink(a); }
  move(a, dt, -Math.sin(A.yaw) * A.sp, -Math.cos(A.yaw) * A.sp, A.jump); A.jump = 0; a.spd = Math.hypot(a.vel.x, a.vel.z);
  if (!a.chute && a.w === 1 && G.t > A.arm) { a.w = pick([1, 2, 5, 3, 4, 6, 8, 9, 9, 11, 11, 12, 16, 17]); A.arm = 1e9; a.guns = [0, 1, a.w]; }
  const t = A.tgt; let want = A.yaw, wp = 0;
  if (t && targetable(t)) { const d = t.pos.clone().sub(a.pos); want = Math.atan2(-d.x, -d.z); wp = Math.atan2(d.y, Math.hypot(d.x, d.z)); A.react -= dt; }
  a.yaw += angDiff(want, a.yaw) * Math.min(1, dt * 7); a.pitch += (wp - a.pitch) * Math.min(1, dt * 7);
  if (WEAPONS[a.w].mag && a.mag[a.w] <= 0 && !a.rel) a.rel = WEAPONS[a.w].rel * 1.4;
  if (t && targetable(t) && !t.down && A.react <= 0 && !a.chute && a.cd <= 0 && !a.rel && Math.abs(angDiff(want, a.yaw)) < .3 && G.t - (A.lastSeen || 0) < .5) {
    const dir = V(t.pos.x, t.pos.y + 1.1, t.pos.z).sub(eyeOf(a)), L = dir.length(); dir.divideScalar(L); const e = D.err * (1 + t.spd * .06), g = () => (Math.random() + Math.random() - 1) * 2 * e; dir.x += g(); dir.y += g() * .6; dir.z += g();
    if (L < WEAPONS[a.w].range) { fire(a, dir.normalize()); a.cd *= D.cd * (.8 + Math.random() * .5); }
  }
}

/* ---------- เริ่มและจบเกม ---------- */
let peaceTimer;
function clearMatch() { while (actors.length) removeActor(actors[0]); for (const i of items) scene.remove(i.g); items.length = 0; texts.length = 0; for (const s of shots) scene.remove(s.m); shots.length = 0; clearCars(); waveClear(); wbSig = ''; locals = []; G = null; zoneMesh.visible = false; }
function startMatch(o) { // o: {seed,bots,diff,lives,team,net,split,id,t,late}
  clearMatch(); setMap(clamp(o.map | 0, 0, MAPS.length - 1)); G = { t: o.t || 0, dealt: {}, seen: {}, fe: [], fq: 0, tk: [], gone: new Set(), feed: [], over: null, ...o, zones: makeZones(o.seed, !o.bots) }; G.z = zoneAt(G.t);
  const nm = S.name.trim() || 'ผู้เล่น 1';
  locals.push(makeActor({ id: o.net ? Net.me : 'p1', kind: 'me', name: nm, color: S.color, hat: S.hat, chu: S.chu, lives: o.late ? 0 : o.lives }));
  if (o.split) locals.push(makeActor({ id: 'p2', kind: 'me', key: true, name: 'ผู้เล่น 2', color: (S.color + 1) % 8, hat: S.hat === FIGHTER ? FIGHTER : S.hat > FIGHTER ? 5 + (S.hat - 4) % 5 : (S.hat + 1) % 4, chu: 1 - S.chu, lives: o.lives }));
  const r = rngOf(o.seed + 5), off = r() * 16 | 0;
  for (let i = 0; i < o.bots; i++) makeActor({ id: 'b' + i, kind: 'bot', name: BOTNAMES[(i + off) % 16], color: (i * 3 + off) % 8, hat: (i + off) % 4, chu: i % 2, ai: { think: Math.random(), react: 1, side: i % 2 ? 1 : -1, turn: i % 2 ? 1 : -1, arm: 9 + r() * 8, yaw: 0, sp: 4, stuck: 0, det: 0, gt: 0, px: 0, pz: 0 } });
  for (const [l, g] of [[locals[0], S.g1], [locals[1], S.g2]]) if (l) { l.guns = [0, 1, ...g].sort((a, b) => a - b); l.w = l.w0 = g.find(k => !WEAPONS[k].melee) ?? g[0] ?? 1; l.g0 = l.guns.slice(); }
  G.total = actors.length; spawnItems(o.seed); spawnCars();
  if (G.duel) { G.rd = o.rd || { no: 1, ph: 0, t: RT[0], sc: [0, 0], w: -1 }; const lt = o.late; duelReset(); G.late = lt; if (lt) locals[0].lives = 0; } else for (const a of actors) dropIn(a, true); document.body.classList.toggle('duel', !!G.duel); $('tSlide').hidden = !G.duel; if (o.late) { locals[0].alive = false; }
  mode = 'play'; paused = false; document.body.classList.add('play'); $('sheet').hidden = true; $('touch').hidden = !coarse; $('pauseBtn').hidden = $('viewBtn').hidden = !coarse; tch.ads = false; $('tAim').classList.remove('on'); edge.clear(); mouse.fire = false; lock(); audioOn(); resize();
}
const humansIn = () => actors.filter(a => a.kind !== 'bot' && a.lives > 0 && !(a.away > 15)), botsIn = () => actors.filter(a => a.kind === 'bot' && a.lives > 0);
function judge() {
  if (G.over || G.t < 5 || !G.bots && G.total < 2 && G.t < 30) return; const h = humansIn(), b = botsIn(); let w = null;
  if (G.team) { if (!h.length) w = ['bots']; else if (!b.length && G.bots) w = ['team']; }
  if (!w && !G.team) { if (h.length + b.length <= 1) w = ['one', (h[0] || b[0])?.id || '']; else if (!h.length) w = ['bots']; }
  if (w) finish(w);
}
function finish(w) {
  if (G.over) return; G.over = w; const me = locals[0], win = w[0] === 'duel' ? locals.some(l => l.tm === +w[1]) : w[0] === 'team' || w[0] === 'one' && locals.some(l => l.id === w[1]);
  G.rank = win ? 1 : Math.max(2, G.rank || humansIn().length + botsIn().length + 1); G.win = win; G.endIn = win ? 2.6 : 1.8;
  sfx(win ? 'win' : 'lose'); if (win) for (const l of locals) if (l.alive) for (let i = 0; i < 4; i++) burst(V(l.pos.x, l.pos.y + 2.5, l.pos.z), COLORS, 28, 12); G.winName = w[0] === 'one' ? byId(w[1])?.name || '' : '';
}
function showEnd() {
  mode = 'end'; document.exitPointerLock?.(); $('touch').hidden = $('pauseBtn').hidden = $('viewBtn').hidden = true; const n = G.net;
  $('sTitle').textContent = G.win ? (G.over[0] === 'team' && (G.split || n) ? 'ทีมเราชนะ!' : 'ที่ 1 ของสนาม!') : G.winName ? `${G.winName} ชนะ` : 'เกือบแล้ว!';
  if (G.split && !G.team && G.over[0] === 'one' && G.winName) $('sTitle').textContent = `${G.winName} ชนะ!`; $('sText').textContent = G.win ? 'เก่งมาก เก็บครบทั้งสนามเลย' : 'ลองใหม่อีกรอบ เข้าวงให้ไวแล้วเก็บเกราะก่อนนะ';
  const st = G.duel ? duelEnd() : [...(G.split && !G.team ? [] : [['อันดับ', G.rank]]), ...locals.map(l => [locals.length > 1 ? l.name : 'เก็บได้', l.kills + ' คน'])]; $('sStats').replaceChildren(...st.map(([a, b]) => { const d = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = a; v.textContent = b; d.append(t, v); return d; }));
  $('sMain').firstElementChild.textContent = n ? 'กลับห้องรอเล่น' : 'เล่นอีกครั้ง'; $('sSound').hidden = true; $('sheet').hidden = false;
}
function pause(v) {
  if (mode !== 'play') return; paused = v; $('sheet').hidden = !v; keys.clear(); mouse.fire = mouse.ads = false; tch.fire = false;
  if (!v) return lock(); document.exitPointerLock?.(); $('sTitle').textContent = 'พักก่อน'; $('sText').textContent = G.net ? 'เกมหลายเครื่องยังเดินต่ออยู่ ระวังตัวด้วยนะ' : 'เกมหยุดรออยู่ กดเล่นต่อเมื่อพร้อม'; $('sStats').replaceChildren(); $('sMain').firstElementChild.textContent = 'เล่นต่อ'; $('sSound').hidden = false; soundLabel();
}
function toMenu() { document.exitPointerLock?.(); clearMatch(); setMap(mapIx()); mode = 'menu'; paused = false; document.body.classList.remove('play'); $('sheet').hidden = $('touch').hidden = $('pauseBtn').hidden = $('viewBtn').hidden = true; $('touch').hidden = true; if (!Net.on) { $('home').hidden = $('loading').hidden = false; $('load').hidden = true; } }

/* ---------- เชื่อมหลายเครื่อง ---------- */
let sendT = 0, lastM = null, lobbyT = 0;
const r2 = v => Math.round(v * 100) / 100;
function netRead() {
  const hostId = Net.host(), host = Net.others().find(p => p.peer === hostId), m = host?.presence.m;
  if (m && typeof m === 'object' && typeof m.id === 'string' && Number.isInteger(m.seed)) {
    const M = { id: m.id.slice(0, 20), seed: m.seed, t: num(m.t, 0, 9999), bots: num(m.bots, 0, 16) | 0, diff: num(m.diff, 0, 2) | 0, lives: num(m.lives, 1, 5) | 0, team: m.team ? 1 : 0, map: num(m.map, 0, MAPS.length - 1) | 0, w: Array.isArray(m.w) ? m.w.slice(0, 2).map(x => String(x).slice(0, 40)) : null }; lastM = M; const du = cleanDuel(m); if (du) { Object.assign(M, du); M.bots = du.duel.bt.length; M.map = Math.max(2, M.map); } else if (M.map > 1) M.map = 1;
    if ((!G || G.net && G.id !== M.id) && !M.w && Net.state === 'ready') startMatch({ ...M, w: undefined, net: true, late: M.duel ? M.rd.no > 1 || M.rd.ph > 0 : M.t > 75 });
    else if (G?.net && G.id === M.id) { if (Math.abs(G.t - M.t) > .6) G.t = M.t; if (G.duel && M.duel && !Net.isHost()) duelSync(M); if (M.w && !G.over) finish(M.w); }
  }
  if (!G?.net) return;
  const live = new Set(); if (G.duel) duelTeams(Net.isHost());
  for (const p of Net.others()) {
    const q = p.presence; if (q.mid !== G.id || !Array.isArray(q.s)) continue; live.add(p.peer); const s = q.s; let a = byId(p.peer);
    if (!a && G.duel && !(p.peer in G.duel.tm)) { live.delete(p.peer); continue; }
    if (!a) { a = makeActor({ id: p.peer, kind: 'net', name: cleanName(q.n), color: num(q.c, 0, 7) | 0, hat: num(q.h, 0, HATS.length - 1) | 0, chu: num(q.u, 0, CHUTES.length - 1) | 0 }); a.pos.set(num(s[0], -95, 95), num(s[1], 0, 80), num(s[2], -95, 95)); a.shq = num(q.sh?.[0], 0, 1e9); G.total = Math.max(G.total, actors.length); }
    a.rn = num(q.rn, 0, 9999); a.bg = !!q.bg; netActor(a, s, q.sh, false);
    // ความเสียหายสะสมที่เครื่องนั้นทำไว้
    const sn = G.seen[p.peer] ||= { d: {}, f: G.late && Array.isArray(q.fe) ? num(q.fe.at(-1)?.[0], 0, 1e9) : 0 };
    if (q.d && typeof q.d === 'object') for (const [id, e] of Object.entries(q.d).slice(0, 40)) { if (!Array.isArray(e)) continue; const tot = num(e[0], 0, 1e9), dl = tot - (sn.d[id] || 0); if (dl > 0) { sn.d[id] = tot; const b = byId(id); if (b && mine(b)) applyDmg(b, dl >= 5000 ? CARHIT : Math.min(dl, 400), String(e[1])); } }
    if (Array.isArray(q.fe)) for (const f of q.fe.slice(-8)) if (Array.isArray(f) && num(f[0], 0, 1e9) > sn.f) { sn.f = f[0]; addFeed(String(f[1]), String(f[2])); }
    if (Array.isArray(q.tk)) for (const i of q.tk.slice(-130)) if (!G.gone.has(i)) { const it = items.find(x => x.i === i); if (it) takeItem(it); }
    readBoxes(q.bx, p.peer); readCars(q.cs, p.peer);
    if (p.peer === hostId && Array.isArray(q.b)) q.b.slice(0, 16).forEach((b, i) => { const a = byId('b' + i); if (a && Array.isArray(b)) netActor(a, b.slice(0, 12), b.slice(12), true); });
  }
  for (const a of [...actors]) if (a.kind === 'net' && !live.has(a.id)) { if (a.alive) popFx(a); removeActor(a); }
}
function netActor(a, s, sh) {
  a.to = [num(s[0], -95, 95), num(s[1], 0, 80), num(s[2], -95, 95), num(s[3], -1e4, 1e4), num(s[4], -2, 2)]; a.hp = num(s[5], 0, MAXHP); a.armor = num(s[6], 0, 100); a.lives = num(s[7], 0, 5); a.w = num(s[9], 0, WEAPONS.length - 1) | 0; a.down = !!(s[8] & 8); a.sh = s[8] & 16 ? 1 : 0; { const c = num(s[11], -1, 23, -1) | 0; a.car = c < 0 ? -1 : c >> 2; a.seat = c < 0 ? 0 : c & 3; } a.chute = !!(s[8] & 2); a.inv = s[8] & 4 ? 1 : 0;
  const al = !!(s[8] & 1); if (a.alive && !al) popFx(a); if (!a.alive && al) a.pos.set(...a.to.slice(0, 3)); a.alive = al; a.kills = num(s[10], 0, 999);
  if (Array.isArray(sh)) { const n = num(sh[0], 0, 1e9); if (n > a.shq) { a.shq = n; const w = WEAPONS[a.w], e = V(num(sh[1], -300, 300), num(sh[2], -300, 300), num(sh[3], -300, 300)), mz = muzzle(a), L = e.distanceTo(mz); a.swing = w.melee ? .4 : .08; sfx(a.w, a.pos); if (w.wave) waveFx(muzzleMid(a), e); else if (w.melee || w.horn) areaFx(a, w); else if (w.proj) { const T = L / w.proj; flyShot(a.w, mz, e, T, w.arcing ? 2 * T * T : 0); } else shotLine(a, w, mz, e); } }
}
const packS = a => [r2(a.pos.x), r2(a.pos.y), r2(a.pos.z), r2(a.yaw), r2(a.pitch), Math.ceil(a.hp), a.armor | 0, a.lives, (a.alive ? 1 : 0) | (a.chute ? 2 : 0) | (a.inv > 0 ? 4 : 0) | (a.down ? 8 : 0) | (a.sh > 0 ? 16 : 0), a.w, a.kills, a.car < 0 ? -1 : a.car * 4 + a.seat];
const r1 = v => Math.round(v * 10) / 10;
function netSend() {
  const h = Net.isHost(), a = locals[0], p = { n: S.name.trim().slice(0, 12), c: S.color, h: S.hat, u: S.chu, bg: document.hidden ? 1 : null };
  if (G?.net) {
    Object.assign(p, { mid: G.id, s: packS(a), sh: [a.shq, ...a.she.map(r1)], d: Object.fromEntries(Object.entries(G.dealt)), fe: G.fe, tk: G.tk, bx: packBoxes(), cs: packCars() });
    p.m = h ? { id: G.id, seed: G.seed, t: r2(G.t), bots: G.bots, diff: G.diff, lives: G.lives, team: G.team, map: G.map, w: G.over, du: G.duel || null, r: G.duel ? [G.rd.no, G.rd.ph, r2(G.rd.t), ...G.rd.sc, G.rd.w] : null } : null; p.rn = G.rd?.no ?? null;
    p.b = h ? actors.filter(x => x.kind === 'bot').map(x => [...packS(x).map(r1), x.shq, ...x.she.map(v => Math.round(v))]) : null;
  } else Object.assign(p, { mid: null, s: null, sh: null, d: null, fe: null, tk: null, bx: null, b: null, m: null, cs: null });
  Net.send(p);
}
Net.onChange = () => { if (scene) { netRead(); if (!$('lobby').hidden) drawLobby(); } };
document.addEventListener('visibilitychange', () => { if (Net.on) netSend(); });
function drawLobby() {
  const o = Net.others(), h = Net.isHost(), row = (n, c, t) => { const l = document.createElement('li'), i = document.createElement('i'), s = document.createElement('span'), k = document.createElement('small'); i.style.background = COLORS[c]; s.textContent = n; k.textContent = t; l.append(i, s, k); return l; }, hid = Net.host();
  const busy = Net.state !== 'ready', none = Net.state === 'none';
  $('lobbyMsg').textContent = none ? (WEB ? 'ต่อเข้าห้องไม่ได้ ลองเช็กอินเทอร์เน็ต แล้วกดกลับหน้าแรกเพื่อเข้าใหม่' : 'เข้าห้องไม่ได้ เพราะบัญชีนี้ยังไม่ได้รับเชิญ หรือยังไม่ได้ล็อกอิน Claude ให้เจ้าของเกมกดแชร์ แล้วใส่อีเมลบัญชีของคุณ การเปิดจากลิงก์สาธารณะอย่างเดียวเข้าห้องไม่ได้ ระหว่างนี้เล่นคนเดียวหรือแบ่งจอได้') : busy ? 'กำลังเข้าห้อง…' : o.length ? `มีผู้เล่น ${o.length + 1} เครื่อง` : 'ตอนนี้มีเครื่องนี้เครื่องเดียว รอเครื่องอื่นเข้ามา';
  $('peers').replaceChildren(...(none ? [] : [row(S.name.trim() || 'ผู้เล่น', S.color, (hid === Net.me && !busy ? 'หัวห้อง, ' : '') + 'เครื่องนี้'), ...o.map(p => row(cleanName(p.presence.n), num(p.presence.c, 0, 7) | 0, p.peer === hid ? 'หัวห้อง' : p.presence.mid ? 'กำลังเล่น' : 'พร้อม'))]));
  $('startNet').hidden = none; $('codeBox').hidden = !WEB || none; $('codeNow').textContent = Net.code;
  const alone = S.vs === 2 && !o.length; $('vsBoxB').hidden = none || !h && !busy; $('startNet').disabled = busy || !h || alone;
  $('startNet').firstElementChild.textContent = !h && !busy ? 'รอหัวห้องเริ่มเกม' : alone ? 'รอเพื่อนเข้าห้องก่อน' : 'เริ่มเกม'; $('startSub').textContent = h || busy ? S.gm ? `ดวล ${S.size}v${S.size}, ${MAPS[mapIx()].n}, ${vsName()}, ชนะ ${S.win} รอบ` : `แมพ${MAPS[S.map].n}, ${VS[S.vs][0]}${S.vs < 2 ? `, บอท ${S.bots} ตัว` : ''}, ${S.lives} ชีวิต` : 'หัวห้องเป็นคนเลือกแมพและโหมด';
}

const VS = [['ช่วยกันสู้บอท', 'เพื่อนยิงกันไม่โดน'], ['สู้กันเอง มีบอท', 'ยิงได้ทุกคนในสนาม'], ['สู้กันเอง ไม่มีบอท', 'มีแค่เรากับเพื่อน สนามเล็ก เจอกันไว']];
const VSD = [['ทีมเดียวกัน', 'ช่วยกันสู้ทีมบอท'], ['แบ่งเป็นสองทีม เติมบอท', 'บอทช่วยเติมให้ทีมครบ'], ['แบ่งเป็นสองทีม ไม่มีบอท', 'มีแค่เรากับเพื่อน']], vsName = () => (S.gm ? VSD : VS)[S.vs][0];
function vsPick() { for (const id of ['vsA', 'vsB']) $(id).replaceChildren(...(S.gm ? VSD : VS).map(([n, d], i) => { const b = document.createElement('button'), x = document.createElement('b'), y = document.createElement('span'); b.type = 'button'; x.textContent = n; y.textContent = d; b.append(x, y); b.setAttribute('aria-pressed', S.vs === i); b.onclick = () => { S.vs = i; save(); vsPick(); if (Net.on) drawLobby(); }; return b; })); }

/* ---------- วนเกม ---------- */
function step(dt) {
  if (G.net) netRead(); if (!G) return;
  G.t += dt; const z = G.z = zoneAt(G.t), host = !G.net || Net.isHost();
  if (z.moving && !G.wasMoving) { sfx('zone'); G.alert = 3; } G.wasMoving = z.moving; G.alert = (G.alert || 0) - dt;
  G.zt = (G.zt || 0) + dt; const tick = G.zt > 1; if (tick) G.zt = 0;
  for (const a of [...actors]) {
    a.t += dt; a.cd -= dt; a.swing -= dt; a.calm += dt; a.inv = a.kind === 'me' || mine(a) ? a.inv - dt : a.inv; a.hurtT -= dt; a.hitT -= dt; a.headT -= dt; a.noteT -= dt; a.koT -= dt; a.seen -= dt; a.carT -= dt; if (mine(a)) a.sh -= dt;
    if (a.rel > 0 && (a.rel -= dt) <= 0) { a.rel = 0; a.mag[a.w] = WEAPONS[a.w].mag || 0; }
    a.away = a.bg ? (a.away || 0) + dt : 0; // สลับแอปนานเกิน 15 วินาที ไม่นับว่ายังแข่งอยู่
    if (!mine(a)) { if (a.to && a.alive) { const p = a.pos, [x, y, q, yw, pt] = a.to, ox = p.x, oz = p.z, k = 1 - Math.exp(-13 * dt); if (Math.hypot(x - p.x, q - p.z) > 14) p.set(x, y, q); p.x += (x - p.x) * k; p.y += (y - p.y) * k; p.z += (q - p.z) * k; a.yaw += angDiff(yw, a.yaw) * k; a.pitch += (pt - a.pitch) * k; a.spd += (Math.hypot(p.x - ox, p.z - oz) / dt - a.spd) * .3; a.ground = true; } continue; }
    if (!a.alive) { if (a.lives > 0 && !G.over && (a.wait -= dt) <= 0) dropIn(a, false); else if (a.lives <= 0 && a.kind === 'me' && !a.rankSet) { a.rankSet = 1; if (!humansIn().some(h => h.kind === 'me')) G.rank = humansIn().length + botsIn().length + 1; } continue; }
    if (a.kind === 'me') { control(a, dt); care(a, dt); if (!a.alive) continue; } else botStep(a, dt);
    a.out = Math.hypot(a.pos.x - z.x, a.pos.z - z.z) > z.r;
    if (tick && a.out && !a.chute && !G.over) { a.inv = 0; a.hp -= z.dps * 1.6; a.calm = 0; if (a.kind === 'me') { a.hurtT = .4; a.hurtDir = null; sfx('hurt'); } if (a.hp <= 0) a.down ? knock(a, 'zone') : fall(a, 'zone'); }
  }
  orbStep(dt); stepShots(dt); stepCars(dt); edge.clear(); if (G.duel) duelStep(dt, host); else if (host) judge(); for (const f of G.feed) f.l -= dt; G.feed = G.feed.filter(f => f.l > 0);
  if (G.over && (G.endIn -= dt) <= 0 && mode === 'play') showEnd();
}
function poseAll(dt) {
  for (const a of actors) { a.av.root.visible = a.alive; if (!a.alive) continue; a.av.root.position.copy(a.pos); if (a.chute) a.av.chute.far(!locals.some(l => l.pos.distanceToSquared(a.pos) < 500)); a.camY += (a.pos.y - a.camY) * (a.chute || Math.abs(a.pos.y - a.camY) > 3 ? 1 : Math.min(1, dt * 16)); if (a.av.blob) a.av.blob.visible = a.ground && !renderer.shadowMap.enabled; a.av.pose(a.yaw, a.pitch, a.w, a.spd, a.t, a.chute, a.swing, !a.ground && !a.chute); wavePose(a, dt); const R0 = a.av.root; R0.rotation.x = a.down ? -1.4 : a.sl > 0 ? .5 : 0; if (a.sl > 0) { R0.position.y -= .1; a.av.lL.rotation.x = 1.1; a.av.lR.rotation.x = .7; } if (a.down) { R0.position.y += .32; a.av.gun.visible = false; const q = Math.sin(a.t * 7) * Math.min(1, a.spd); a.av.aL.rotation.set(2.6 + q * .4, 0, 0); a.av.aR.rotation.set(2.6 - q * .4, 0, 0); } a.av.torso.scale.x = a.car >= 0 && a.hat > FIGHTER ? .74 : 1; if (a.car >= 0) { a.av.lL.rotation.x = a.av.lR.rotation.x = 1.45; if (a.seat === 0 && cars[a.car]) { R0.rotation.y = cars[a.car].vyaw; a.av.gun.visible = false; a.av.aL.rotation.set(1.3, 0, 0); a.av.aR.rotation.set(1.3, 0, 0); } } a.av.shield.visible = a.sh > 0; } drawCars(dt);
  for (const i of items) if (!i.gone) { if (i.sit) { const q = Math.min(1, i.age * 3.5); i.m.position.y = .36 + (1 - q) * 1.2; i.m.scale.setScalar(.4 + .6 * q); continue; } const s = typeof i.i === 'number' ? i.i : i.x; i.m.rotation.y = now * 1.6 + s; i.m.position.y = .8 + (i.up || 0) + Math.sin(now * 2.4 + s) * .1; }
  if (G?.z) { zoneMesh.visible = G.z.r < 95; zoneMesh.position.set(G.z.x, 30, G.z.z); zoneMesh.scale.set(G.z.r, 1, G.z.r); }
}
const cams = [0, 1].map(() => new THREE.PerspectiveCamera(66, 1, .12, 420));
const views = () => locals.length < 2 ? [[0, 0, W, HH]] : W >= HH ? [[0, 0, W / 2, HH], [W / 2, 0, W / 2, HH]] : [[0, 0, W, HH / 2], [0, HH / 2, W, HH / 2]];
function draw(cam, [x, y, w, h], fov, focus) {
  cam.aspect = w / h; cam.fov = cam.aspect < 1 ? Math.min(88, fov * 1.22) : fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  if (renderer.shadowMap.enabled) { const s = Math.round(focus.x / 4) * 4, t = Math.round(focus.z / 4) * 4; sun.target.position.set(s, 0, t); sun.position.set(s + SUN.x * 100, SUN.y * 100, t + SUN.z * 100); } else { sun.target.position.set(0, 0, 0); sun.position.copy(SUN).multiplyScalar(100); }
  renderer.setViewport(x, HH - y - h, w, h); renderer.setScissor(x, HH - y - h, w, h); renderer.render(scene, cam);
}
function renderPlay() {
  const vs = views(); hx.clearRect(0, 0, W, HH);
  locals.forEach((a, i) => {
    const cam = cams[i]; let v = a; if (!a.alive && a.lives <= 0) { v = a.watch && a.watch.alive && actors.includes(a.watch) ? a.watch : a.watch = G.duel && actors.find(b => b.alive && b.tm === a.tm) || actors.find(b => b.alive && b.kind !== 'bot') || actors.find(b => b.alive) || a; }
    if (v !== a && !v.camY) v.camY = v.pos.y; const [c, f, back] = camOf(v); cam.position.copy(c); cam.lookAt(c.clone().add(f));
    const zoom = v.ads && WEAPONS[v.w].zoom, fp = inFpp(v), fov = zoom ? 20 : v.ads ? 48 : fp ? 74 : 66; v.fov = v.fov ? v.fov + (fov - v.fov) * .25 : fov;
    const drv = fp && v.car >= 0 && v.seat === 0, sh = fp && !drv && v.alive && renderer.shadowMap.enabled; v.av.root.visible = v.alive && (drv || sh || back > .9); if (drv) v.av.head.visible = false; if (sh) Hands.shadowOnly(v, true); draw(cam, vs[i], v.fov, v.pos); if (sh) Hands.shadowOnly(v, false); v.av.head.visible = true; v.av.root.visible = v.alive; if (fp) Hands.draw(v, vs[i]); drawHud(a, v, vs[i], cam);
  });
  if (coarse && locals[0]) { const a = locals[0], c = $('tCar'), set = (e, t) => { if (e.textContent !== t) e.textContent = t; }; set($('tMed'), 'กล่องยา ' + a.med); set($('tDrink'), 'ยาน้ำ ' + a.drink); set(c, a.car >= 0 ? 'ลงรถ' : 'ขึ้นรถ'); c.hidden = !(a.alive && (a.near || a.car >= 0)); drawBar(a); }
  if (vs.length > 1) { hx.fillStyle = '#10243a'; W >= HH ? hx.fillRect(W / 2 - 2, 0, 4, HH) : hx.fillRect(0, HH / 2 - 2, W, 4); }
}

/* ---------- หน้าปัดระหว่างเล่น ---------- */
const FT = (s, w = 500) => `${w} ${s}px Mitr,"Noto Sans Thai",Thonburi,sans-serif`;
function txt(s, x, y, size, c = '#fff', al = 'left', w = 500) { hx.font = FT(size, w); hx.textAlign = al; hx.textBaseline = 'middle'; hx.lineJoin = 'round'; hx.lineWidth = Math.max(3, size / 5); hx.strokeStyle = '#10243acc'; hx.strokeText(s, x, y); hx.fillStyle = c; hx.fillText(s, x, y); }
const rr = (x, y, w, h, c, r = 5) => { hx.fillStyle = c; hx.beginPath(); hx.roundRect ? hx.roundRect(x, y, w, h, r) : hx.rect(x, y, w, h); hx.fill(); };
const PV = V();
function proj(p, cam, [x, y, w, h]) { PV.copy(p).project(cam); return PV.z > 1 || Math.abs(PV.x) > 1.05 || Math.abs(PV.y) > 1.05 ? null : [x + (PV.x + 1) / 2 * w, y + (1 - PV.y) / 2 * h]; }
function drawHud(a, v, vw, cam) {
  const [X, Y, w, h] = vw, cx = X + w / 2, cy = Y + h / 2, z = G.z; hx.save(); hx.beginPath(); hx.rect(X, Y, w, h); hx.clip();
  const small = w < 700 || h < 480, wp = WEAPONS[v.w], first = Y === 0, sTop = coarse ? 10 : 0;
  if (a.out && a.alive && !a.chute) { hx.fillStyle = '#7048e833'; hx.fillRect(X, Y, w, h); }
  if (a.hurtT > 0) { hx.strokeStyle = `rgba(240,56,43,${a.hurtT * 1.4})`; hx.lineWidth = 22; hx.strokeRect(X, Y, w, h); if (a.hurtDir != null) { const d = a.hurtDir - a.yaw; hx.save(); hx.translate(cx, cy); hx.rotate(Math.PI - d); hx.beginPath(); hx.arc(0, 0, 74, -Math.PI / 2 - .35, -Math.PI / 2 + .35); hx.lineWidth = 9; hx.stroke(); hx.restore(); } }
  // ชื่อและตัวเลข
  for (const b of actors) if (b !== v && b.alive) { const fr = !enemy(a, b) && b !== a, d = b.pos.distanceTo(v.pos); if (!fr && d > 26 && !(b.seen > 0) && b !== a.lock) continue; if (!fr && !sees(v, b)) continue; const p = proj(V(b.pos.x, b.pos.y + 2.35, b.pos.z), cam, vw); if (!p) continue; const sz = clamp(17 - d * .08, 13, 17); txt(b.down ? b.name + ' ล้ม!' : b.name, p[0], p[1] - 9, sz, b.down ? '#ffd21f' : fr ? '#9dffb0' : '#fff', 'center'); rr(p[0] - 22, p[1] + 2, 44, 5, '#10243acc', 2); rr(p[0] - 21, p[1] + 3, 42 * Math.min(1, b.hp / (b.down ? DOWNHP : MAXHP)), 3, fr ? '#4be36b' : '#ff5a4d', 1); }
  for (const t of texts) if (t.to === a) { const p = proj(V(t.p.x, t.p.y + (.8 - t.l) * 1.2, t.p.z), cam, vw); if (p) txt(t.s, p[0], p[1], t.c === '#ffffff' ? 20 : 27, t.c, 'center', 600); }
  for (const i of items) if (i.k === 'box' && !i.gone && Math.hypot(i.x - v.pos.x, i.z - v.pos.z) < 15) { const p = proj(V(i.x, i.y + 1.25, i.z), cam, vw); if (p) txt('กล่องของ ' + i.name, p[0], p[1], 14, '#ffd21f', 'center'); }
  // เป้า
  if (a.alive && !a.chute && !a.down && !(a.car >= 0 && a.seat === 0)) {
    const hot = a.lock, c = hot ? '#ff4a3d' : '#fff'; if (a.ads && wp.zoom) { const r = Math.min(w, h) * .42; hx.fillStyle = '#10243aee'; hx.beginPath(); hx.rect(X, Y, w, h); hx.arc(cx, cy, r, 0, TAU, true); hx.fill(); hx.fillStyle = c; hx.fillRect(cx - r, cy - .75, r * 2, 1.5); hx.fillRect(cx - .75, cy - r, 1.5, r * 2); }
    else for (const [k, o] of [['#10243a', 4], [c, 2]]) { hx.strokeStyle = k; hx.lineWidth = o; const g = 6 + wp.sp * 180 || 9; hx.beginPath(); for (const [q, s] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { hx.moveTo(cx + q * g, cy + s * g); hx.lineTo(cx + q * (g + 9), cy + s * (g + 9)); } hx.stroke(); }
    if (hot) { const p = proj(V(hot.pos.x, hot.pos.y + 1, hot.pos.z), cam, vw); if (p) { const s = clamp(420 / hot.pos.distanceTo(a.pos), 14, 70); hx.strokeStyle = '#ff4a3d'; hx.lineWidth = 3; hx.strokeRect(p[0] - s * .55, p[1] - s, s * 1.1, s * 2); } }
    if (a.hitT > 0) { hx.strokeStyle = a.headT > 0 ? '#ffd21f' : '#fff'; hx.lineWidth = 3; hx.beginPath(); for (const [q, s] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { hx.moveTo(cx + q * 7, cy + s * 7); hx.lineTo(cx + q * 15, cy + s * 15); } hx.stroke(); }
    if (a.rel > 0) txt('กำลังเติมกระสุน', cx, cy + 44, 16, '#ffd21f', 'center');
  }
  // แถบบน
  const L = X + 16, T = Y + 14 + sTop, left = humansIn().length + botsIn().length;
  if (G.duel) duelHud(a, X, Y, w, h, small, sTop); else {
  const tx = small ? L : cx, al = small ? 'left' : 'center'; txt(`เหลือ ${left} คน`, tx, T + 12, 21, '#fff', al, 600);
  const s = Math.ceil(z.left), mm = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; txt(z.i >= PH.length ? 'วงสุดท้าย' : z.moving ? `วงกำลังบีบ ${mm}` : `วงจะบีบใน ${mm}`, tx, T + 36, 15, z.moving ? '#ffd21f' : '#fff', al);
  // แผนที่ย่อ
  const m = small ? 104 : 168, mx = X + w - m - 14, my = T, k = m / 200, P = (x, q) => [mx + m / 2 + x * k, my + m / 2 + q * k]; hx.save(); hx.beginPath(); hx.rect(mx, my, m, m); hx.clip(); hx.globalAlpha = .94; hx.drawImage(mapImg, mx, my, m, m); hx.globalAlpha = 1;
  hx.fillStyle = '#7048e866'; hx.beginPath(); hx.rect(mx, my, m, m); hx.arc(...P(z.x, z.z), z.r * k, 0, TAU, true); hx.fill(); hx.lineWidth = 2; hx.strokeStyle = '#7048e8'; hx.beginPath(); hx.arc(...P(z.x, z.z), z.r * k, 0, TAU); hx.stroke(); hx.strokeStyle = '#fff'; hx.beginPath(); hx.arc(...P(z.next.x, z.next.z), z.next.r * k, 0, TAU); hx.stroke();
  for (const i of items) if (i.k === 'orb' && !i.gone) { const [px, py] = P(i.x, i.z); hx.beginPath(); hx.arc(px, py, 3.5, 0, TAU); hx.fillStyle = '#ff5ad0'; hx.fill(); hx.strokeStyle = '#fff'; hx.lineWidth = 1.5; hx.stroke(); }
  for (const b of actors) if (b.alive && b.kind !== 'bot' && (b === v || !enemy(a, b))) { const [px, py] = P(b.pos.x, b.pos.z); hx.save(); hx.translate(px, py); hx.rotate(-b.yaw); hx.fillStyle = b === v ? '#fff' : '#4be36b'; hx.strokeStyle = '#10243a'; hx.lineWidth = 2; hx.beginPath(); hx.moveTo(0, -8); hx.lineTo(6, 6); hx.lineTo(0, 3); hx.lineTo(-6, 6); hx.closePath(); hx.stroke(); hx.fill(); hx.restore(); } hx.restore(); hx.strokeStyle = '#fff'; hx.lineWidth = 3; hx.strokeRect(mx, my, m, m);
  const pl = World.places.find(p => Math.hypot(p[1] - v.pos.x, p[2] - v.pos.z) < 19); if (pl) txt(pl[0], mx + m / 2, my + m + 15, 15, '#fff', 'center');
  }
  // ใครเก็บใคร
  G.feed.forEach((f, i) => { const s = `${f.a}  เก็บ  ${f.b}`; txt(s, L, T + (small ? 64 : 12) + (coarse && small ? 56 : 0) + i * 23, 14, f.me ? '#ffd21f' : '#fff'); });
  // พลังชีวิต
  if (a.alive) {
    const bw = coarse && small ? 150 : Math.min(300, w * .42), bx = coarse ? (small ? L : cx - bw / 2) : small ? L : cx - bw / 2, by = coarse && small ? T + 54 : Y + h - (coarse ? 34 : small ? 40 : 44);
    rr(bx - 3, by - 3, bw + 6, 26, '#10243acc'); rr(bx, by, bw * clamp(a.hp / (a.down ? DOWNHP : MAXHP), 0, 1), 20, a.down || a.hp < 60 ? '#ff4a3d' : '#4be36b', 3); if (a.armor > 0) rr(bx, by - 9, bw * a.armor / 100, 5, '#28c3e8', 2); txt(Math.ceil(a.hp), bx + 8, by + 11, 15, '#fff', 'left', 600);
    if (G.lives > 1) for (let i = 0; i < G.lives; i++) rr(bx + bw - 16 - i * 17, by + 4, 12, 12, i < a.lives ? '#ff5a8a' : '#ffffff44', 3);
    if (!coarse) txt(a.key ? `, กล่องพยาบาล ${a.med}   M ยาน้ำ ${a.drink}` : `H กล่องพยาบาล ${a.med}   G ยาน้ำ ${a.drink}`, bx, by - 26, small ? 14 : 16); if (!coarse && a.orb) txt(`${a.key ? 'N' : 'T'} ปล่อยคลื่นสายรุ้ง ${a.orb}`, bx, by - 50, small ? 15 : 18, '#ffd21f', 'left', 600);
    if (a.sh > 0) { hx.strokeStyle = '#28c3e8'; hx.lineWidth = 8; hx.strokeRect(X + 4, Y + 4, w - 8, h - 8); }
    { const u = a.use ? [a.use.k === 'med' ? 'กำลังใช้กล่องพยาบาล' : 'กำลังดื่มยาน้ำ', 1 - a.use.t / a.use.T] : a.down && a.pal ? [`${a.pal.name} กำลังช่วย`, a.rev / 3] : null; if (u) { txt(u[0], cx, cy + 62, 16, '#fff', 'center'); rr(cx - 72, cy + 76, 144, 12, '#10243acc'); rr(cx - 70, cy + 78, 140 * clamp(u[1], 0, 1), 8, '#4be36b', 3); } }
    // อาวุธ
    if (coarse) { const q = [cx, (wbTop || h - 80) - 14, 'center']; txt(`${wp.n}${wp.mag ? `  ${a.mag[a.w]}/${wp.mag}` : ''}`, ...q.slice(0, 2), 17, '#fff', q[2], 600); }
    else { const bh = small ? 42 : 46, bwid = Math.min(small ? 62 : 84, (w * .5 - (small ? 14 : 176)) / a.guns.length - 5); a.guns.forEach((g, i) => { const n = a.guns.length, qx = X + w - 14 - (n - i) * (bwid + 5), qy = Y + h - bh - 16, on = g === a.w; rr(qx, qy, bwid, bh, on ? '#ffd21f' : '#10243aaa'); hx.font = FT(bwid < 60 ? 11 : small ? 13 : 15); hx.textAlign = 'center'; hx.fillStyle = on ? '#10243a' : '#fff'; hx.fillText(WEAPONS[g].n, qx + bwid / 2, qy + (small ? 14 : 16), bwid - 6); if (!a.key) { rr(qx - 2, qy - 15, 18, 17, on ? '#ffd21f' : '#10243acc', 4); hx.font = FT(13, 600); hx.fillStyle = on ? '#10243a' : '#fff'; hx.fillText(i + 1, qx + 7, qy - 6); } hx.font = FT(13); hx.fillText(WEAPONS[g].mag ? `${a.mag[g]}/${WEAPONS[g].mag}` : 'ไม่จำกัด', qx + bwid / 2, qy + (small ? 28 : 34), bwid - 6); }); }
  }
  // ข้อความกลางจอ
  const big = small ? 24 : 32, say = (s, y, c = '#fff', q = big) => txt(s, cx, Y + h * y, q, c, 'center', 600);
  if (G.duel) duelSay(a, v, say, big, h);
  else if (G.over) say((G.over[0] === 'one' ? G.over[1] === a.id : G.win) ? 'ชนะแล้ว!' : 'จบเกม', .28, '#ffd21f', big * 1.5);
  else if (!a.alive) { if (a.lives > 0) say(`กลับลงสนามใน ${Math.ceil(a.wait)}`, .4); else { say(G.late ? 'รอเล่นรอบหน้า' : 'หมดชีวิตแล้ว', .22); if (v !== a) say(`กำลังดู ${v.name}`, .22 + (big + 10) / h, '#fff', 18); } }
  else { if (a.chute) { say('กำลังร่อนลงสนาม', .24); say(a.key ? 'กดลูกศรเลือกที่ลง' : coarse ? 'ลากนิ้วซ้ายเลือกที่ลง' : 'กด W A S D เลือกที่ลง', .24 + (big + 8) / h, '#fff', 18); } else if (a.down) { say('ล้มแล้ว! คลานหนีก่อน', .24, '#ffd21f'); if (!a.use) say(a.med ? (coarse ? 'กดปุ่มกล่องยาเพื่อลุก' : `กด ${a.key ? ',' : 'H'} ใช้กล่องพยาบาลเพื่อลุก`) : 'ให้เพื่อนเข้ามาใกล้เพื่อช่วยลุก', .24 + (big + 8) / h, '#fff', 18); } else if (a.sh > 0) say(`โล่ป้องกัน ${Math.ceil(a.sh)}`, .24, '#7fe6ff'); else if (a.out) say('รีบเข้าวงสีขาวในแผนที่', .24, '#ffd21f'); else if (G.alert > 0) say('วงเริ่มบีบแล้ว', .24, '#ffd21f'); if (a.koT > 0) say(`เก็บ ${a.koN} ได้!`, .68, '#ffd21f', big * .85); else if (a.noteT > 0) say(a.note, .68, '#fff', big * .75); }
  if (a.alive && !coarse && (a.near || a.car >= 0)) txt(a.car >= 0 ? `กด ${a.key ? 'L' : 'E'} ลงจากรถ` : `กด ${a.key ? 'L' : 'E'} ขึ้นรถ`, cx, Y + h * .76, 17, '#fff', 'center');
  if (!coarse && !a.key && canLock && !document.pointerLockElement && !paused && !G.over && a.alive) txt('คลิกที่จอเพื่อเล็งด้วยเมาส์', cx, Y + h * .58, 16, '#fff', 'center');
  hx.restore();
}

/* ---------- เมนู ---------- */
let chuShow = 0; // เลือกร่มแล้วโชว์ร่มให้ดูครู่หนึ่ง
function refreshMenuAvatar() { if (!scene) return; if (menuAv) scene.remove(menuAv.root); menuAv = makeAvatar(COLORS[S.color], S.hat, S.chu); scene.add(menuAv.root); }
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
function renderMenu() {
  hx.clearRect(0, 0, W, HH); menuAv.root.visible = true; menuAv.root.position.set(-1.9, 0, 22.6 - (S.gm ? 11 : 0)); const dz = S.gm ? 11 : 0; const q = still ? 0 : now;
  menuAv.pose(Math.PI + .12 + Math.sin(q * .5) * .45, .05, S.g1[0] ?? 1, 0, q, now < chuShow, 0, false); menuAv.gun.visible = false; const c = cams[0]; c.position.set(-3 + Math.sin(q * .2) * .5, 1.75, 27 - dz); c.lookAt(-1.75, 1.6, 6 - dz);
  if (now < chuShow) { menuAv.root.position.y = 1.2; c.position.set(-3.6, 5.2, 36 - dz); c.lookAt(-1.9, 4.9, 22 - dz); } else { menuAv.aL.rotation.set(0, 0, -.06); menuAv.aR.rotation.set(0, 0, .06); }
  const mob = W <= 600, x = mob ? 0 : Math.min(460, W * (HH <= 480 ? .58 : 1)); draw(c, mob ? [0, 0, W, HH * .3] : [x, 0, Math.max(1, W - x), HH], 50, menuAv.root.position); menuAv.root.visible = false;
}
function seg(id, opts, key, cb) { $(id).replaceChildren(...opts.map(([t, v]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', S[key] === v); b.onclick = () => { S[key] = v; save(); seg(id, opts, key, cb); cb?.(); }; return b; })); }
function maps() {
  for (const id of ['mapA', 'mapB']) $(id).replaceChildren(...MAPS.map((m, i) => [m, i]).filter(([, i]) => S.gm ? i > 1 : i < 2).map(([m, i]) => { const b = document.createElement('button'), n = document.createElement('b'), t = document.createElement('span'); b.type = 'button'; n.textContent = m.n; t.textContent = m.d; const im = new Image(); im.alt = ''; im.src = maps[i] ||= WORLDS[i].mapCanvas(240).toDataURL(); b.append(im, n, t); b.setAttribute('aria-pressed', mapIx() === i); b.onclick = () => { if (S.gm) S.ar = i - 2; else S.map = i; save(); setMap(i); maps(); if (Net.on) drawLobby(); }; return b; }));
}
const GINFO = { 2: 'ยิงต่อเนื่อง ใช้ได้ทุกระยะ', 3: 'แรงมากตอนอยู่ใกล้', 4: 'ซูมไกล ยิงทีละนัด', 5: 'ยิงรัวเร็ว ระยะใกล้', 6: 'ระเบิดโฟมเป็นวง' };
function gunPic(k) { // ภาพโมเดลจริงของอาวุธ วาดครั้งเดียวแล้วเก็บไว้
  if (gunPic.c?.[k]) return gunPic.c[k]; gunPic.c ||= []; weaponGeos ||= WEAPONS.map(w => gunGeo(w.geo));
  const w = 300, h = 170, P = gunPic.p ||= (() => { const s = new THREE.Scene(), l = new THREE.DirectionalLight('#ffffff', .6); l.position.set(3, 5, 2); s.add(new THREE.HemisphereLight('#ffffff', '#b9c0d8', .8), l); const m = new THREE.Mesh(weaponGeos[0], gunMat()); s.add(m); return { s, m, cam: new THREE.OrthographicCamera(), rt: new THREE.WebGLRenderTarget(w, h, { samples: 4 }), px: new Uint8Array(w * h * 4) }; })();
  P.m.geometry = weaponGeos[k]; P.m.rotation.set(0, 0, 0); P.m.updateMatrixWorld(); const cam = P.cam; cam.position.set(9, 4.2, -5.5); cam.lookAt(0, 0, 0); cam.up.set(0, 1, 0); cam.updateMatrixWorld(true);
  const inv = cam.matrixWorld.clone().invert(), q = V(), A = weaponGeos[k].attributes.position; let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (let i = 0; i < A.count; i++) { q.fromBufferAttribute(A, i).applyMatrix4(inv); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
  const s = Math.max((x1 - x0) / w, (y1 - y0) / h, .8 / w) * .55, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; Object.assign(cam, { left: cx - s * w, right: cx + s * w, top: cy + s * h, bottom: cy - s * h, near: .1, far: 40 }); cam.updateProjectionMatrix();
  const sh = renderer.shadowMap.enabled, sc = renderer.getScissorTest(); renderer.setScissorTest(false); renderer.shadowMap.enabled = false; const tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(P.rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(P.s, cam); renderer.readRenderTargetPixels(P.rt, 0, 0, w, h, P.px); renderer.setRenderTarget(null); renderer.shadowMap.enabled = sh; renderer.toneMapping = tm; const G2 = gunPic.g ||= Uint8Array.from({ length: 256 }, (_, i) => 255 * (i / 255) ** (1 / 2.2)); for (let i = 0; i < P.px.length; i += 4) { P.px[i] = G2[P.px[i]]; P.px[i + 1] = G2[P.px[i + 1]]; P.px[i + 2] = G2[P.px[i + 2]]; } renderer.setScissorTest(sc);
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), d = g.createImageData(w, h); for (let y = 0; y < h; y++) d.data.set(P.px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); g.putImageData(d, 0, 0); return gunPic.c[k] = c.toDataURL();
}
let gunTab = 1;
const GUNBOX = [['g1a', 'g1'], ['g1b', 'g1'], ['g2a', 'g2']], allGuns = () => { for (const [i, q] of GUNBOX) guns(i, q); };
function guns(id, key) {
  const el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s) e.textContent = s; return e; }, btn = (c, f) => { const b = el('button', c); b.type = 'button'; b.onclick = f; return b; };
  const put = l => { S[key] = l; save(); allGuns(); }, tabs = el('div', 'seg gtabs'), bag = el('div', 'bag'), grid = el('div', 'gcards');
  SETS.forEach((n, i) => { const b = btn('', () => { gunTab = i; allGuns(); }); b.textContent = n; b.setAttribute('aria-pressed', gunTab === i); tabs.append(b); });
  for (let i = 0; i < PICKS; i++) { const k = S[key][i]; if (k == null) { bag.append(el('i', '', 'ว่าง')); continue; } const b = btn('', () => S[key].length > 1 && put(S[key].filter(g => g !== k))), im = new Image(); im.src = gunPic(k); im.alt = ''; b.setAttribute('aria-label', `เอา${WEAPONS[k].n}ออก`); b.append(im, el('span', '', WEAPONS[k].n)); bag.append(b); }
  for (const k of MAINS.filter(k => (WEAPONS[k].set || 0) === gunTab)) { const on = S[key].includes(k), b = btn('set' + gunTab, () => put(on ? (S[key].length > 1 ? S[key].filter(g => g !== k) : S[key]) : [...S[key], k].slice(-PICKS))), im = new Image(); im.src = gunPic(k); im.alt = ''; b.append(im, el('b', '', WEAPONS[k].n), el('span', '', WEAPONS[k].info || GINFO[k]), el('em', '', on ? 'เลือกแล้ว' : 'ฟรี')); b.setAttribute('aria-pressed', on); grid.append(b); }
  $(id).replaceChildren(bag, tabs, grid);
}
const soundLabel = () => { $('sSound').textContent = S.mute ? 'เปิดเสียง' : 'ปิดเสียง'; };
function initMenu() {
  seg('oDiff', [['ง่าย', 0], ['กลาง', 1], ['เก่ง', 2]], 'diff'); seg('oLives', [['1', 1], ['3', 3], ['5', 5]], 'lives'); seg('oBots', [['5', 5], ['11', 11], ['15', 15]], 'bots'); vsPick(); viewLabel(); $('viewBtn').onclick = () => { if (mode === 'play') toggleView(); }; seg('oGfx', [['สวย', 1], ['ลื่น', 0]], 'gfx', () => { lowFx = 0; gfx(); }); seg('oAssist', [['เปิด', 1], ['ปิด', 0]], 'assist');
  const looks = () => { refreshMenuAvatar(); for (const id of ['hats', 'hatsB']) seg(id, HATS.map((h, i) => [h, i]), 'hat', () => { chuShow = 0; looks(); }); for (const id of ['chus', 'chusB']) seg(id, CHUTES.map((h, i) => ['ร่ม' + h, i]), 'chu', () => { chuShow = now + 5; looks(); }); for (const id of ['colors', 'colorsB']) $(id).replaceChildren(...COLORS.map((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.style.background = c; b.setAttribute('aria-label', 'สีที่ ' + (i + 1)); b.setAttribute('aria-pressed', S.color === i); b.onclick = () => { S.color = i; save(); looks(); if (Net.on) drawLobby(); }; return b; })); }; looks();
  $('name').value = S.name; $('name').oninput = e => { S.name = e.target.value; save(); };
  const H = coarse ? [['มือถือและแท็บเล็ต', 'นิ้วซ้ายลากเพื่อเดิน นิ้วขวาลากเพื่อหันกล้อง ปุ่มยิงกดค้างแล้วลากเล็งได้ แตะรูปอาวุธเพื่อเลือกใช้ได้เลย เดินชนของเพื่อเก็บ ปุ่ม TPP/FPP ด้านบนใช้สลับมุมมอง']] : [['ผู้เล่น 1', 'W A S D เดิน, เมาส์เล็ง, คลิกซ้ายยิง, คลิกขวาซูม, Space โดด, กดเลข 1 ถึง 9 เลือกอาวุธ, T ปล่อยคลื่นสายรุ้ง, R เติมกระสุน, H กล่องพยาบาล, G ยาน้ำ, E ขึ้นลงรถ, C พุ่งไถลในโหมดดวล, V สลับมุมมอง TPP กับ FPP, P พัก'], ['ผู้เล่น 2 (แบ่งจอ)', 'ลูกศรขึ้นลงเดิน, ซ้ายขวาหัน, Enter ยิง, Shift ขวาโดด, / สลับอาวุธ, จุลภาค (,) กล่องพยาบาล, M ยาน้ำ, L ขึ้นลงรถ, N ปล่อยคลื่นสายรุ้ง เกมช่วยเล็งให้']];
  H.push(['ลูกแก้วสายรุ้งและกล่องของ', 'ลูกแก้วสุ่มที่เกิดใหม่ทุกรอบ ไม่เกิน 7 ลูก เก็บ 1 ลูกปล่อยคลื่นสายรุ้งได้ 1 ครั้ง แรง 80 ทุกคนในแนวคลื่นโดนเท่ากัน ใครหมดเลือดจะกลายเป็นกล่อง เดินไปเก็บอาวุธ ยา และลูกแก้วของเขาได้']);
  H.push(['โหมดดวลทีม', 'สองทีมสู้กันเป็นรอบ ล้มแล้วรอรอบหน้า ทีมที่ชนะครบจำนวนรอบก่อนเป็นผู้ชนะ รอบละไม่เกิน 80 วินาที เหยียบแป้นฟองสบู่แล้วตัวจะเด้งขึ้นสูง'], ['โหมดเอาตัวรอด', 'กระโดดร่มลงสนาม เก็บปืนกับเกราะ แล้วอยู่ในวงให้ได้ ใครเหลือเป็นคนสุดท้ายชนะ ทุกคนมีเลือด 200 กล่องพยาบาลเพิ่ม 150 ยาน้ำเพิ่ม 60'], ['ล้มและโล่', 'เลือดเหลือ 10% โล่จะกันกระสุนให้ 5 วินาที ครั้งเดียวต่อชีวิต ถ้าเลือดหมดจะล้มและคลาน ใช้กล่องพยาบาลลุกเอง หรือให้เพื่อนมายืนใกล้ ๆ 3 วินาที'], ['รถ', 'นั่งได้ 4 คน คนแรกขับ คนอื่นยิงได้ ขับชนคู่แข่งแล้วเลือดหมดทันที']); $('howto').replaceChildren(...H.flatMap(([a, b]) => { const h = document.createElement('h3'), p = document.createElement('p'); h.textContent = a; p.textContent = b; return [h, p]; }));
  const conf = (ids, vs) => { const c = { seed: Math.random() * 1e9 | 0, bots: S.vs === 2 ? 0 : S.bots, diff: S.diff, lives: S.lives, team: S.vs ? 0 : 1, map: mapIx() }; if (S.gm) { c.duel = duelPlan(ids, { n: S.size, win: S.win, vs }); c.bots = c.duel.bt.length; c.lives = 1; c.team = 1; } return c; }; let last;
  const redraw = () => { modeMenu(redraw); vsPick(); maps(); if (Net.on) drawLobby(); }; redraw();
  const go = o => { last = o; audioOn(); startMatch({ ...conf(o.split ? ['p1', 'p2'] : ['p1'], o.split ? S.vs : 0), ...o }); };
  let pend = null; const load = o => { pend = o; $('home').hidden = true; $('load').hidden = false; $('p2load').hidden = !o.split; $('p1name').hidden = $('vsBoxA').hidden = !o.split; $('loading').hidden = true; $('menu').scrollTop = 0; };
  $('solo').onclick = () => load(S.gm ? {} : { team: 1, bots: S.bots }); $('split').onclick = () => load({ split: true }); $('deploy').onclick = () => go(pend); $('loadBack').onclick = () => { $('home').hidden = $('loading').hidden = false; $('load').hidden = true; };
  allGuns(); $('split').hidden = coarse;
  const enter = code => { audioOn(); $('home').hidden = $('join').hidden = true; $('lobby').hidden = false; $('menu').scrollTop = 0; const p = Net.open(code); drawLobby(); p.then(() => { if (Net.on) { netSend(); netRead(); } if (!$('lobby').hidden) drawLobby(); }); };
  $('online').onclick = () => { if (!WEB) return enter(); $('home').hidden = true; $('join').hidden = false; $('menu').scrollTop = 0; };
  $('makeRoom').onclick = () => enter(newCode()); $('joinBack').onclick = () => { $('join').hidden = true; $('home').hidden = false; };
  const goCode = () => { const c = $('code').value.replace(/\D/g, ''); if (c.length === 5) enter(c); else $('codeErr').textContent = 'รหัสห้องมีตัวเลข 5 ตัว'; };
  $('joinRoom').onclick = goCode; $('code').onkeydown = e => { if (e.key === 'Enter') goCode(); }; $('code').oninput = () => { $('codeErr').textContent = ''; };
  $('invite').onclick = async () => { const url = location.href.split('#')[0] + '#' + Net.code, text = `มาเล่น Paopao land กัน รหัสห้อง ${Net.code}`; try { if (navigator.share) return await navigator.share({ text, url }); await navigator.clipboard.writeText(`${text} ${url}`); $('invite').textContent = 'คัดลอกลิงก์แล้ว ส่งให้เพื่อนได้เลย'; } catch (e) { if (e.name !== 'AbortError') $('invite').textContent = url; } };
  document.querySelector('#lobby .tip').hidden = WEB; $('share').hidden = WEB;
  { const c = location.hash.slice(1); if (WEB && /^\d{5}$/.test(c)) { $('home').hidden = true; $('join').hidden = false; $('code').value = c; $('jname').focus(); } }
  $('jname').value = S.name; $('jname').oninput = e => { S.name = $('name').value = e.target.value; save(); }; $('name').addEventListener('input', () => { $('jname').value = S.name; });
  const leave = () => { Net.close(); $('home').hidden = false; $('lobby').hidden = true; }; $('leaveNet').onclick = leave;
  $('startNet').onclick = () => { if (!Net.isHost() || S.vs === 2 && !Net.others().length) return; audioOn(); startMatch({ ...conf([Net.me, ...Net.others().map(p => p.peer).sort()], S.vs), id: Math.random().toString(36).slice(2, 10), net: true }); netSend(); };
  $('sMain').onclick = () => { if (paused) return pause(false); if (G?.net) { toMenu(); netSend(); drawLobby(); } else go(last); };
  $('sBack').onclick = () => { const n = G?.net; toMenu(); if (n) leave(); }; $('sSound').onclick = () => { S.mute = S.mute ? 0 : 1; save(); soundLabel(); }; $('pauseBtn').onclick = () => pause(true);
  for (const b of ['solo', 'split', 'online']) $(b).disabled = false; $('loading').textContent = 'เลือกโหมด เลือกอาวุธ แล้วชวนเพื่อนมาเล่นกัน';
}
let lastT = 0, slow = 0, frames = 0;
function loop(t) {
  requestAnimationFrame(loop); const raw = Math.min(.25, (t - lastT) / 1000 || .016); lastT = t; const dt = Math.min(raw, .05); now += dt; skyU.t.value = still ? 0 : now; if (worldFx?.bub) worldFx.bub.position.y = World === WORLDS[4] ? -(skyU.t.value * 1.3 % 3) : Math.sin(skyU.t.value * .6) * .5;
  // เครื่องช้า: ลดความละเอียดก่อน แล้วค่อยปิดเงา
  if (mode === 'play' && !document.hidden) { slow += raw; if (++frames === 90) { const f = 90 / slow; if (f < 38) { if (worldFx.grass.visible && worldFx.grass.count > 3000) worldFx.grass.count = 3000; else if (quality > 1) { quality = Math.max(1, Math.min(quality, devicePixelRatio || 1) - .5); resize(); } else if (renderer.shadowMap.enabled) { lowFx = 1; gfx(); } else if (quality > .7) { quality = .7; resize(); } } frames = slow = 0; } }
  if (mode === 'menu') renderMenu();
  else if (G) { menuAv.root.visible = false; if (!paused || G.net) { const n = Math.ceil(raw / .05); for (let i = 0; i < n && G; i++) if (mode === 'play' || G.net) step(raw / n); stepFx(dt); } if (G) { poseAll(dt); renderPlay(); } }
  if (Net.on && (sendT += raw) > .06) { sendT = 0; netSend(); if (mode === 'menu' && (lobbyT += .066) > 1) { lobbyT = 0; drawLobby(); } }
}
{
  if (!window.THREE) $('loading').textContent = 'โหลดตัวเกมไม่สำเร็จ ลองเช็กอินเทอร์เน็ตแล้วเปิดหน้านี้ใหม่';
  else try { initScene(); initMenu(); requestAnimationFrame(loop); } catch (e) { console.error(e); $('loading').textContent = 'เครื่องนี้เปิดภาพ 3 มิติไม่ได้ ลองใช้ Chrome หรือ Safari รุ่นใหม่'; }
}
