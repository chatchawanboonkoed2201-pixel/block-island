// ลูกแก้วสายรุ้ง คลื่นสายรุ้ง กล่องของจากคนที่ล้ม และแถบเลือกอาวุธ
const WAVE = WEAPONS.findIndex(w => w.wave), ORBMAX = 7, ORBCARRY = 3, CHARGE = .7;
const rainbow = i => new THREE.Color().setHSL((i % 1 + 1) % 1, .95, .6);
let orbGeo;
function orbParts() {
  return orbGeo ||= { ball: weaponGeos[WAVE], shell: new THREE.SphereGeometry(1, 18, 12), shellM: new THREE.MeshPhongMaterial({ color: '#ffffff', specular: '#ffffff', shininess: 160, transparent: true, opacity: .28, depthWrite: false }), ray: new THREE.CylinderGeometry(.07, .2, 5, 8, 1, true), rayM: new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .4, depthWrite: false, side: THREE.DoubleSide }), ring: new THREE.TorusGeometry(.62, .05, 6, 24).rotateX(Math.PI / 2), ringM: ['#ff5a8a', '#ffd21f', '#4be36b', '#3fc8ff', '#a56bff'].map(color => new THREE.MeshBasicMaterial({ color })) };
}
function dropItem(it) { scene.remove(it.g); const i = items.indexOf(it); if (i >= 0) items.splice(i, 1); }

/* ---------- ลูกแก้ว: ทุกเครื่องสุ่มจากเลขชุดเดียวกัน จึงเห็นตำแหน่งตรงกัน ---------- */
function orbSpots(key) {
  const r = rngOf((G.seed ^ 0x51ab) + key * 7919), n = 3 + Math.floor(r() * (ORBMAX - 2)), out = [], far = (x, z, d) => out.every(o => Math.hypot(o[0] - x, o[2] - z) > d);
  if (G.duel) for (let i = 0; i < 400 && out.length < n; i++) { const x = (r() * 2 - 1) * 15, z = r() * 16.5 * (out.length % 2 ? -1 : 1) * (key % 2 ? 1 : -1); if (far(x, z, 4.5) && World.hit(x, 0, z) === -Infinity) out.push([x, 0, z]); }
  else { const c = G.zones[Math.min(key + 1, G.zones.length - 1)], l = World.loot.filter(p => Math.hypot(p[0] - c.x, p[2] - c.z) < Math.max(c.r, 8)); for (let i = 0; i < 200 && out.length < n && l.length; i++) { const p = l[Math.floor(r() * l.length)]; if (far(p[0], p[2], 6)) out.push(p); } }
  return out;
}
function spawnOrbs(key) {
  const K = orbParts(); for (const it of items.filter(i => i.k === 'orb' || G.duel && i.k === 'box')) dropItem(it);
  if (G.duel) { G.tk = []; G.bx = []; for (const a of locals) a.orb = 0; }
  orbSpots(key).forEach(([x, y, z], i) => {
    const g = new THREE.Group(), m = new THREE.Group(), b = new THREE.Mesh(K.ball, gunMat()), s = new THREE.Mesh(K.shell, K.shellM), ray = new THREE.Mesh(K.ray, K.rayM), ring = new THREE.Mesh(K.ring, K.ringM[i % 5]); b.castShadow = true; s.scale.setScalar(.47); m.add(b, s); m.scale.setScalar(1.15); ray.position.y = 3.2; ring.position.y = .08;
    g.add(m, ray, ring); g.position.set(x, y, z); scene.add(g); items.push({ i: `o${key}:${i}`, k: 'orb', g, m, x, y, z, up: .35 });
  });
}
function orbStep(dt) { const key = G.duel ? G.rd.no : G.z.i; if (G.okey !== key) { G.okey = key; spawnOrbs(key); } for (const it of [...items]) if (it.k === 'box' && (it.age += dt) > 90) dropItem(it); }

/* ---------- กล่องของ ---------- */
const boxGeos = {};
function boxGeo(c) { // กล่องหน้าหลับปุ๋ย สีเดียวกับเสื้อคนที่ล้ม
  const k = COLORS[c] || COLORS[0], ink = '#10243a', p = []; for (const s of [-1, 1]) p.push([-.2, .1, .352 * s, .16, .045, .02, ink], [.2, .1, .352 * s, .16, .045, .02, ink], [0, -.06, .352 * s, .1, .045, .02, ink]);
  return boxGeos[c] ||= boxesGeo([[0, -.05, 0, 1, .6, .7, k], [0, .3, 0, 1.08, .14, .78, '#ffffff'], [0, .39, 0, .3, .06, .3, '#ffd21f'], ...[-.42, .42].map(x => [x, -.05, 0, .1, .62, .73, '#ffd21f']), ...p]);
}
function addBox(key, [x, y, z], d, name, color) {
  if (items.some(i => i.i === key) || G.gone.has(key)) return; orbParts(); const old = items.filter(i => i.k === 'box'); if (old.length > 23) dropItem(old[0]);
  const g = new THREE.Group(), m = new THREE.Mesh(boxGeo(color), partMat()), mt = new THREE.MeshBasicMaterial({ color: '#ffd21f', transparent: true, opacity: .4, depthWrite: false }), b = new THREE.Mesh(itemGeo.beam, mt); m.castShadow = true; b.position.y = 1.9; g.add(m, b); g.position.set(x, y, z); g.rotation.y = (x * 7 + z * 3) % TAU; scene.add(g);
  items.push({ i: key, k: 'box', g, m, x, y, z, d, name, age: 0, sit: 1 });
}
function dropBox(b) { // เรียกเฉพาะเครื่องที่ดูแลตัวละครนั้น แล้วส่งต่อให้เครื่องอื่น
  const o = V(b.pos.x, b.pos.y + .6, b.pos.z), t = World.ray(o, V(0, -1, 0), 90), y = Math.max(0, o.y - t), n = G.bn = (G.bn || 0) + 1, orb = (b.orb || 0) + (b.wv && !b.wv.hit ? 1 : 0);
  const v = [n, G.rd?.no || 0, b.id, r2(b.pos.x), r2(y), r2(b.pos.z), b.med | 0, b.drink | 0, Math.round(b.armor) | 0, Math.min(ORBCARRY, orb), b.guns.filter(g => g > 1)];
  addBox(`b${G.net ? Net.me : 'me'}:${n}`, [v[3], v[4], v[5]], v, b.name, b.color); (G.bx ||= []).push({ t: G.t, v }); G.bx = G.bx.slice(-8);
}
const packBoxes = () => (G.bx || []).filter(b => Math.abs(G.t - b.t) < 15).map(b => b.v);
function readBoxes(l, peer) {
  if (!Array.isArray(l)) return; for (const v of l.slice(-8)) { if (!Array.isArray(v) || !Number.isInteger(v[0]) || (G.rd?.no || 0) !== v[1]) continue; const key = `b${peer}:${v[0]}`, a = byId(String(v[2])); if (G.gone.has(key) || items.some(i => i.i === key)) continue;
    const d = [v[0], v[1], '', num(v[3], -95, 95), num(v[4], 0, 80), num(v[5], -95, 95), num(v[6], 0, 5) | 0, num(v[7], 0, 5) | 0, num(v[8], 0, 100) | 0, num(v[9], 0, ORBCARRY) | 0, (Array.isArray(v[10]) ? v[10] : []).filter(g => MAINS.includes(g)).slice(0, BAG)]; addBox(key, [d[3], d[4], d[5]], d, a?.name || 'เพื่อน', a?.color || 0); }
}
/* คืนค่า true เมื่อเก็บได้ */
function takeSpecial(a, it) {
  if (it.k === 'orb') { if (a.orb >= ORBCARRY) return false; a.orb = (a.orb || 0) + 1; burst(V(it.x, it.y + 1, it.z), ['#ff5a8a', '#ffd21f', '#4be36b', '#3fc8ff', '#a56bff'], 18, 7); a.note = coarse ? 'ได้ลูกแก้วสายรุ้ง กดปุ่มคลื่น' : `ได้ลูกแก้วสายรุ้ง กด ${a.key ? 'N' : 'T'}`; a.noteT = 2.4; return true; }
  if (it.age < .7) return false; const d = it.d, got = [];
  const nm = d[10].filter(g => !a.guns.includes(g)).slice(0, BAG - a.guns.length); for (const g of nm) { a.guns.push(g); got.push(WEAPONS[g].n); } a.guns.sort((x, y) => x - y); a.mag = WEAPONS.map(w => w.mag || 0); a.rel = 0;
  const up = (k, n, max, s) => { const v = Math.min(max, (a[k] || 0) + n) - (a[k] || 0); if (v > 0) { a[k] += v; got.push(`${s}${v}`); } }; up('med', d[6], 5, 'กล่องยา +'); up('drink', d[7], 5, 'ยาน้ำ +'); up('armor', d[8], 100, 'เกราะ +'); up('orb', d[9], ORBCARRY, 'ลูกแก้ว +');
  burst(V(it.x, it.y + .6, it.z), ['#ffd21f', '#ffffff'], 16, 6); a.note = got.length ? 'ได้ ' + got.slice(0, 2).join(', ') + (got.length > 2 ? ` และอีก ${got.length - 2} อย่าง` : '') : 'กระสุนเต็มแล้ว'; a.noteT = 2.6; return true;
}

/* ---------- คลื่นสายรุ้ง ---------- */
function waveStart(a) {
  if (!a.orb || a.wv || !a.alive || a.down || a.chute || a.car >= 0 || a.use || G.over || duelHold()) return;
  a.orb--; a.wv = { t: 0, p: a.w, hit: false }; a.w = WAVE; a.rel = 0; a.ads = false; if (!a.key) { tch.ads = false; $('tAim').classList.remove('on'); } sfx('charge', a.pos);
}
function waveEnd(a, back) { if (!a.wv) return; if (back && !a.wv.hit) a.orb++; a.w = a.wv.p; a.wv = null; }
function waveTick(a, dt) { const v = a.wv; if (!v) return; v.t += dt; if (!v.hit && v.t >= CHARGE) { v.hit = true; fire(a, aimDir(a)); } if (v.t >= CHARGE + .55) waveEnd(a); }
function waveFire(a, dir, w) { // ดาเมจ 80 เท่ากันทุกคนที่อยู่ในแนวคลื่น กำแพงกันได้
  const o = eyeOf(a), L = World.ray(o, dir, w.range), end = o.clone().addScaledVector(dir, L); a.she = [end.x, end.y, end.z]; waveFx(muzzleMid(a), end);
  for (const b of actors) if (enemy(a, b) && targetable(b)) { const d = V(b.pos.x - o.x, b.pos.y + (b.down ? .4 : 1) - o.y, b.pos.z - o.z), t = d.dot(dir); if (t < 0 || t > L + .6) continue; if (d.addScaledVector(dir, -t).length() < 1.45 && sees(a, b)) damage(b, w.dmg, a, false); }
}
const muzzleMid = a => { const f = fwd(a.yaw, a.pitch); return V(a.pos.x + f.x * .9, a.pos.y + 1.35 + f.y * .9, a.pos.z + f.z * .9); };
const waves = [];
function waveFx(from, to) {
  let w = waves.find(q => q.t >= 1);
  if (!w) { if (waves.length > 5) return; const g = new THREE.Group(), m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: .88 }), 160), core = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 12, 1, true).rotateX(Math.PI / 2).translate(0, 0, .5), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .6, depthWrite: false, side: THREE.DoubleSide })); m.frustumCulled = false; for (let i = 0; i < 160; i++) m.setColorAt(i, rainbow(i / 21)); g.add(m, core); scene.add(g); w = { g, m, core }; waves.push(w); }
  w.t = 0; w.L = Math.max(1, from.distanceTo(to)); w.end = to.clone(); w.pop = false; w.g.position.copy(from); w.g.lookAt(to); w.g.visible = true; waveStep(.001);
}
function waveStep(dt) {
  for (const w of waves) { if (w.t >= 1) continue; w.t += dt / .75; const head = w.L * Math.min(1, w.t / .32), fade = w.t > .6 ? Math.max(0, (1 - w.t) / .4) : 1;
    for (let i = 0; i < 160; i++) { const s = i / 159 * w.L, an = s * 1.15 + (i % 3) * TAU / 3 + w.t * 9, r = .62 * (.35 + .65 * Math.min(1, s / 3)); M4.position.set(Math.cos(an) * r, Math.sin(an) * r, s); M4.rotation.set(0, 0, 0); M4.scale.setScalar(s <= head ? (.24 + .13 * Math.sin(i * 2.4)) * fade * (1 + w.t * .5) * Math.min(1, .25 + s / 4) : 0); M4.updateMatrix(); w.m.setMatrixAt(i, M4.matrix); }
    w.m.instanceMatrix.needsUpdate = true; w.core.scale.set(.34 * fade + .001, .34 * fade + .001, head); w.core.material.opacity = .6 * fade;
    if (!w.pop && w.t >= .32) { w.pop = true; puff(w.end, 2.2, '#ffffff'); burst(w.end, ['#ff5a8a', '#ffd21f', '#4be36b', '#3fc8ff', '#a56bff'], 30, 10); } if (w.t >= 1) w.g.visible = false; }
}
/* ท่าปล่อยคลื่น: ชูสองมือเหนือหัวให้ฟองรุ้งโตขึ้น แล้วผลักออกไปข้างหน้า */
function wavePose(a, dt) {
  const b = a.av.ball; if (a.w !== WAVE) { a.wc = null; if (b) b.visible = false; return; }
  const c = a.wc ||= { t: 0, q: a.shq, f: -1 }; c.t += dt; if (c.f < 0 && a.shq !== c.q) c.f = 0; if (c.f >= 0) c.f += dt;
  const k = Math.min(1, c.t / CHARGE), go = c.f >= 0, h = go ? 1.5 : 2.85; a.av.gun.visible = false; a.av.aR.rotation.set(h, 0, go ? -.22 : .3); a.av.aL.rotation.set(h, 0, go ? .22 : -.3);
  const m = b || (a.av.ball = new THREE.Mesh(orbParts().ball, gunMat())); if (!b) a.av.root.add(m); m.visible = !go; m.scale.setScalar(.35 + k * 1.5); m.position.set(0, 2.55 + k * .3, -.1); m.rotation.y += dt * 9;
}
function waveClear() { for (const w of waves) { w.t = 1; w.g.visible = false; } }

/* ---------- แถบเลือกอาวุธบนจอสัมผัส ---------- */
let wbSig = '', wbTop = 0;
function pickGun(a, k) { if (!a?.alive || a.wv || a.w === k || !a.guns.includes(k)) return; a.w = k; a.rel = 0; a.cd = Math.max(a.cd, .15); }
function drawBar(a) {
  const bar = $('wbar'), sig = a.guns.join() + '|' + W + 'x' + HH + a.alive; if (sig !== wbSig) {
    wbSig = sig; bar.hidden = !a.alive; bar.replaceChildren(...a.guns.map(k => { const b = document.createElement('button'), i = new Image(), t = document.createElement('small'); b.className = 'ws'; b.dataset.w = k; b.setAttribute('aria-label', WEAPONS[k].n); i.alt = ''; i.src = gunPic(k); b.append(i, t); return b; })); wbTop = bar.offsetTop || wbTop;
  }
  for (const b of bar.children) { const k = +b.dataset.w, m = WEAPONS[k].mag, t = m ? String(a.mag[k]) : ''; b.classList.toggle('on', k === (a.wv ? a.wv.p : a.w)); if (b.lastChild.textContent !== t) b.lastChild.textContent = t; }
  const v = $('tWave'), s = 'คลื่น ' + (a.orb || 0); v.hidden = !(a.orb > 0 && a.alive); if (v.textContent !== s) v.textContent = s;
}
