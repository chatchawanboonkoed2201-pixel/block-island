// มุมมองบุคคลที่หนึ่ง (FPP): แขนกับอาวุธวาดซ้อนหน้าจอ จึงไม่ทะลุกำแพง ใช้โมเดลแขนตามชุดที่เลือก
const inFpp = a => !!S.fpp && a.kind === 'me' && !a.chute; // ตอนร่อนร่มใช้มุมหลังเสมอ จะได้เห็นร่ม
const Hands = (() => {
  let sc, cam, root, gun, arms, box, pivot, last = 0; const DOWN = new THREE.Vector3(0, -1, 0), d = new THREE.Vector3(), sh = new THREE.Vector3(), ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), reach = {};
  function init() {
    sc = new THREE.Scene(); cam = new THREE.PerspectiveCamera(58, 1, .03, 12); root = new THREE.Group(); sc.add(root); const l = new THREE.DirectionalLight('#ffe9c8', 1.5); l.position.set(-2, 4, 2.5); sc.add(l, new THREE.HemisphereLight('#d6e6fb', '#94835f', .85));
    const M = partMat().clone(), add = (m, p = root) => { const o = new THREE.Mesh(undefined, m); o.frustumCulled = false; p.add(o); return o; }; pivot = new THREE.Group(); root.add(pivot); gun = add([M, gunMat()[1]], pivot); arms = [add(M), add(M)]; box = add(M);
  }
  const front = w => reach[w] ??= (() => { const g = weaponGeos[w]; g.computeBoundingBox(); return -g.boundingBox.min.z; })();
  function arm(i, sx, sy, sz, x, y, z) { // ยืดแขนจากไหล่ไปหามือ
    const o = arms[i]; sh.set(sx, sy, sz); d.set(x - sx, y - sy, z - sz); const L = d.length(); o.position.copy(sh); o.quaternion.setFromUnitVectors(DOWN, d.divideScalar(L)); o.scale.set(.56, L / .58, .56); o.visible = true;
  }
  const P = new THREE.Vector3(), E = new THREE.Vector3(), h = new THREE.Vector3(), rot = new THREE.Euler();
  function draw(a, [x, y, w, hh]) {
    if (!a.alive || a.down || a.car >= 0 && a.seat === 0 || a.ads && WEAPONS[a.w].zoom) { a.vm = null; return; }
    if (!sc) init(); const W0 = WEAPONS[a.w], st = W0.style, t = performance.now() / 1000, dt = clamp(t - (a.vmT || 0), 0, .05); a.vmT = t;
    const v = a.vm ||= { w: a.w, up: 1, rk: 0, shq: a.shq, lx: 0, ly: 0, yaw: a.yaw, pitch: a.pitch, ads: 0, jab: 1, sw: 0, use: 0 };
    if (v.w !== a.w) { v.w = a.w; v.up = 1; } v.up = Math.max(0, v.up - dt * 4.5); if (a.shq !== v.shq) { v.shq = a.shq; v.rk = 1; v.jab *= -1; } v.rk *= Math.exp(-dt * (W0.melee ? 5 : 13));
    v.lx += (clamp(angDiff(a.yaw, v.yaw) * 1.2, -.09, .09) - v.lx) * Math.min(1, dt * 12); v.ly += (clamp((a.pitch - v.pitch) * 1.2, -.07, .07) - v.ly) * Math.min(1, dt * 12); v.yaw = a.yaw; v.pitch = a.pitch;
    v.ads += ((a.ads ? 1 : 0) - v.ads) * Math.min(1, dt * 14); const mv = still ? 0 : Math.min(1, a.spd / 7) * (a.ground ? 1 : .2) * (1 - v.ads * .8), bx = Math.sin(a.t * 9) * .018 * mv, by = -Math.abs(Math.cos(a.t * 9)) * .022 * mv + (still ? 0 : Math.sin(a.t * 1.8) * .004);
    const nar = Math.min(1, w / hh / 1.25), rel = a.rel > 0 && W0.rel ? Math.sin(Math.PI * clamp(a.rel / W0.rel, 0, 1)) : 0, k = W0.melee ? clamp(a.swing / .4, 0, 1) : 0, s = k > 0 ? Math.sin((1 - k) * Math.PI) : 0;
    root.position.set(bx + v.lx, by - v.ly - v.up * .5, 0); const long = front(a.w) > .9, using = a.use; gun.geometry = weaponGeos[a.w]; gun.visible = !using; box.visible = !!using; gun.scale.setScalar(1); gun.position.set(0, 0, 0);
    let R = [.42, -.62, .2], L = [-.42, -.62, .2], rh, lh;
    if (using) { P.set(0, -.3 + Math.sin(a.t * 6) * .012, -.72); E.set(.25, 0, 0); box.geometry = itemGeo[using.k]; box.scale.setScalar(using.k === 'med' ? .42 : .55); box.position.copy(P); box.rotation.set(.35, .25, 0); rh = [.16, -.34, -.68]; lh = [-.16, -.34, -.68]; }
    else if (st === 'fist') { const j = s * v.jab; P.set(0, -.37, -.92); E.set(0, 0, 0); gun.scale.setScalar(.8); P.z -= s * .2; P.x -= j * .12; E.y = j * .42; rh = [.335 - j * .1, -.39, -.82 - s * .12 - Math.max(0, j) * .3]; lh = [-.335 - j * .1, -.39, -.82 - s * .12 - Math.max(0, -j) * .3]; }
    else if (st === 'wave') { const c = a.wc || { t: 0, f: -1 }, q = Math.min(1, c.t / .7), go = c.f >= 0; P.set(0, -.27, -.95); gun.scale.setScalar(.2 + q * .32); gun.visible = !go; E.set(0, c.t * 9, 0); rh = [.16 + q * .07 + (go ? .05 : 0), go ? -.27 : -.3, go ? -1.05 : -.9]; lh = [-rh[0], rh[1], rh[2]]; }
    else if (st === 'dual') { P.set(.36, -.29, -.74 + v.rk * .06); E.set(v.rk * .07, 0, 0); gun.scale.setScalar(.78); rh = [.36, -.4, -.7]; lh = [-.34, -.4, -.7]; }
    else if (st === 'slam') { const q = k > 0 ? (1 - k < .35 ? .95 + (1 - k) / .35 * .6 : 1.55 - (.65 - k) / .65 * 2) : .95; P.set(.34 - s * .2, -.4 + (q - .95) * .12, -.85); E.set(q, 0, -.32 + s * .3); gun.scale.setScalar(.56); rh = [P.x, P.y, P.z]; lh = [P.x - .07, P.y - Math.sin(q) * .14, P.z + Math.cos(q) * .14]; R = [.5, -.75, .15]; L = [-.36, -.75, .1]; }
    else if (W0.melee) { P.set(.38 - s * .34, -.36 + s * .1, -.78 - s * .14); E.set(.95 - s * 1.1, .1 + s * .75, -.3 + s * .84); gun.scale.setScalar(.7); rh = [P.x, P.y, P.z]; lh = [-.36, -.4 - s * .08, -.72]; }
    else if (W0.arcing) { P.set(.3, -.3 + v.rk * .22, -.78 - v.rk * .25); E.set(0, .3, 0); gun.scale.setScalar(.62); rh = [.31, P.y - .09, P.z + .04]; lh = [-.34, -.4, -.72]; gun.visible = a.mag[a.w] > 0 && !rel; }
    else { const big = W0.boom || W0.horn; P.set(big ? .33 : .27, big ? -.35 : -.28, -.66); gun.scale.setScalar(big ? .62 : .74); E.set(0, .035, 0); P.lerp(h.set(0, big ? -.38 : -.31, -.52), v.ads); E.y *= 1 - v.ads; P.z += v.rk * (big ? .14 : .075); E.x = v.rk * (big ? .12 : .06) * (1 - v.ads * .6); rh = [P.x + .015, P.y - .1, P.z + .05]; lh = long ? [P.x - .07, P.y - .05, P.z - .3] : [P.x - .06, P.y - .13, P.z + .02]; }
    if (rel && !using) { P.y -= rel * .12; E.x += rel * .35; E.z += rel * .35; rh[1] -= rel * .12; lh[0] -= rel * .12; lh[1] -= rel * .24; lh[2] += rel * .15; if (st === 'dual') { lh = [-.39, rh[1], -.56]; E.z = 0; } }
    pivot.position.copy(P); rot.set(E.x, E.y, E.z, 'YXZ'); pivot.rotation.copy(rot);
    const ag = a.av.aR.geometry; arms[0].geometry = arms[1].geometry = ag; arm(0, ...R, ...rh); arm(1, ...L, ...lh); root.scale.set(nar, 1, 1); root.position.x *= nar;
    cam.aspect = w / hh; cam.fov = nar < 1 ? 66 : 58; cam.updateProjectionMatrix(); const ac = renderer.autoClear; renderer.autoClear = false; renderer.clearDepth(); renderer.render(sc, cam); renderer.autoClear = ac;
  }
  // วาดตัวเองเป็นเงาอย่างเดียว เพื่อให้มองลงพื้นแล้วยังเห็นเงา
  function shadowOnly(a, on) { a.av.root.traverse(o => { if (!o.isMesh) return; if (on) { o.userData.m = o.material; o.material = ghost; } else if (o.userData.m) { o.material = o.userData.m; o.userData.m = null; } }); }
  return { draw, shadowOnly };
})();
function toggleView() { S.fpp = S.fpp ? 0 : 1; save(); viewLabel(); for (const a of locals) { a.note = S.fpp ? (a.chute ? 'FPP จะเริ่มเมื่อลงถึงพื้น' : 'มุมมองบุคคลที่หนึ่ง (FPP)') : 'มุมมองบุคคลที่สาม (TPP)'; a.noteT = 1.6; } }
function viewLabel() { $('viewBtn').textContent = S.fpp ? 'FPP' : 'TPP'; seg('oView', [['TPP มองจากหลัง', 0], ['FPP มองจากตา', 1]], 'fpp', viewLabel); }
