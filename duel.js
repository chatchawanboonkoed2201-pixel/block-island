// โหมดดวลทีม: รอบสั้น ไม่มีร่ม ไม่มีวง ล้มแล้วรอรอบหน้า ทีมที่ชนะครบจำนวนรอบก่อนเป็นผู้ชนะ
const RT = [4, 80, 3.2], DZ = { x: 0, z: 0, r: 200, left: 99, i: 0, dps: 0 }; DZ.next = DZ;
const BOTGUNS = [2, 2, 3, 5, 9, 11, 16, 17, 1];
function duelPlan(ids, { n, win, vs }) { // แบ่งทีมคน แล้วเติมบอทให้เท่ากัน
  const tm = {}, c = [0, 0], bt = []; ids.forEach((id, i) => { const t = vs ? i % 2 : 0; tm[id] = t; c[t]++; });
  if (vs !== 2) { const m = Math.max(n, ...c); for (const t of [0, 1]) for (; c[t] < m && bt.length < 16; c[t]++) bt.push(t); } return { n, win, tm, bt };
}
const TSHIRT = [1, 0], TCOL = ['#1f8fe8', '#f0503f'];
function teamRing(a) { a.av.ring = new THREE.Mesh(teamRing.g ||= new THREE.RingGeometry(.62, .8, 28).rotateX(-Math.PI / 2), (teamRing.m ||= TCOL.map(color => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .8, depthWrite: false })))[a.tm]); a.av.ring.position.y = .05; a.av.root.add(a.av.ring); }
const teamOf = a => a.kind === 'bot' ? G.duel.bt[+a.id.slice(1)] ?? 1 : G.duel.tm[a.id] ?? 0;
const duelHold = () => !!G.duel && G.rd.ph !== 1;
function duelSpawn(a) {
  const t = a.tm = teamOf(a), side = t, l = [...Object.keys(G.duel.tm).filter(k => G.duel.tm[k] === t).sort(), ...G.duel.bt.map((b, i) => b === t ? 'b' + i : 0).filter(Boolean)], [x, z] = World.spawns[side][Math.max(0, l.indexOf(a.id)) % 10];
  Object.assign(a, { chute: false, alive: true, lives: 1, hp: MAXHP, armor: 0, down: false, car: -1, sh: 0, use: null, rev: 0, med: 1, drink: 1, rel: 0, cd: 0, swing: 0, inv: 0, fly: 0, sl: 0, slc: 0, slv: 0, spd: 0, ads: false, lock: null, hurtT: 0, out: false, ground: true, pitch: 0, yaw: side ? Math.PI : 0, watch: null });
  a.orb = 0; a.wv = null; regear(a); a.pos.set(x, 0, z); a.vel.set(0, 0, 0); a.camY = 0; a.mag = WEAPONS.map(w => w.mag || 0);
  if (a.kind === 'bot') { a.w = pick(BOTGUNS); a.guns = [0, 1, a.w]; Object.assign(a.ai, { tgt: null, goal: null, react: 1, arm: 1e9, stuck: 0, det: 0, gt: 0, yaw: a.yaw, lastSeen: 0 }); }
}
function duelReset() { for (const s of shots) scene.remove(s.m); shots.length = texts.length = 0; G.late = false; G.dealtNo = G.rd.no; for (const a of actors) if (mine(a)) duelSpawn(a); else a.tm = teamOf(a); tch.ads = false; $('tAim').classList.remove('on'); }
function duelStep(dt, host) {
  const d = G.duel, rd = G.rd, key = rd.no * 3 + rd.ph, beep = rd.ph === 0 ? Math.ceil(rd.t) : 0; rd.t -= dt;
  if (rd.key !== key) { rd.key = key; rd.at = G.t; if (rd.ph === 1) tone2('go'); if (rd.ph === 2) { const w = rd.w === locals[0].tm; sfx(rd.w < 0 ? 'zone' : w ? 'get' : 'lose'); if (w) for (const l of locals) if (l.alive) burst(V(l.pos.x, l.pos.y + 2.4, l.pos.z), COLORS, 24, 9); } }
  if (rd.ph === 0 && Math.ceil(rd.t) !== beep && rd.t > 0 && rd.t < 3) sfx('step');
  if (!host || G.over) { rd.t = Math.max(0, rd.t); return; }
  const all = [0, 1].map(t => actors.filter(a => a.tm === t && !(a.away > 15)));
  if (G.t > 14) { if (!all[0].length || !all[1].length) return finish(['duel', all[0].length ? '0' : '1']); }
  const to = ph => { rd.ph = ph; rd.t = RT[ph]; };
  if (rd.ph === 0) { if (rd.t <= 0) { if (G.net && G.t < 13 && Net.others().some(p => p.peer in d.tm && !byId(p.peer))) rd.t = .5; else to(1); } }
  else if (rd.ph === 1) {
    // เครื่องอื่นที่ยังไม่ทันเริ่มรอบใหม่ ให้นับว่ายังอยู่ไปก่อน
    const up = all.map(l => l.filter(a => a.kind === 'net' && a.rn !== rd.no ? rd.t > RT[1] - 4 : a.alive)), hp = up.map(l => l.reduce((s, a) => s + a.hp, 0)); let w = null;
    if (!up[0].length || !up[1].length) w = up[0].length ? 0 : up[1].length ? 1 : -1; else if (rd.t <= 0) w = up[0].length !== up[1].length ? +(up[1].length > up[0].length) : hp[0] === hp[1] ? -1 : +(hp[1] > hp[0]);
    if (w !== null) { rd.w = w; if (w >= 0) rd.sc[w]++; to(2); }
  } else if (rd.t <= 0) { const w = rd.sc.findIndex(s => s >= d.win); if (w >= 0) return finish(['duel', String(w)]); rd.no++; to(0); duelReset(); }
}
function tone2(k) { if (!ac || S.mute || ac.state !== 'running') return; if (k === 'go') { tone(620, 640, .12, .14, 'triangle'); tone(930, 960, .24, .16, 'triangle', .11); } else { hiss(.22, .16, 1500); tone(300, 160, .2, .05, 'triangle'); } }
function slide(a, want, l) { // พุ่งไถลตัวไปข้างหน้า
  a.slc = (a.slc || 0) - DT; if (want && a.ground && l > .2 && !a.use && a.slc <= 0) { a.sl = .5; a.slc = 1.25; if (a.kind === 'me') tone2('slide'); } a.sl = Math.max(0, (a.sl || 0) - DT); a.slv = (a.slv || 0) + ((a.sl > 0 ? 1 : 0) - (a.slv || 0)) * Math.min(1, DT * 13);
}
let DT = .016;
function botGoal(a) { // เดินหาคู่แข่ง สลับกับอ้อมข้าง
  const e = actors.filter(b => enemy(a, b) && b.alive); if (e.length && Math.random() < .65) { const p = pick(e).pos; return [clamp(p.x + (Math.random() - .5) * 9, -15, 15), clamp(p.z + (Math.random() - .5) * 9, -24, 24)]; } return [(Math.random() - .5) * 30, (Math.random() - .5) * 40];
}
/* ข้อมูลรอบจากหัวห้อง ต้องตรวจก่อนใช้ */
function cleanDuel(m) {
  const d = m.du; if (!d || typeof d !== 'object' || !Array.isArray(m.r)) return null; const tm = {}; if (d.tm && typeof d.tm === 'object') for (const [k, v] of Object.entries(d.tm).slice(0, 24)) tm[k.slice(0, 40)] = v ? 1 : 0;
  return { duel: { n: num(d.n, 1, 5) | 0, win: num(d.win, 1, 9) | 0, tm, bt: (Array.isArray(d.bt) ? d.bt : []).slice(0, 16).map(v => v ? 1 : 0) }, rd: { no: num(m.r[0], 1, 999) | 0, ph: num(m.r[1], 0, 2) | 0, t: num(m.r[2], 0, 99), sc: [num(m.r[3], 0, 9) | 0, num(m.r[4], 0, 9) | 0], w: num(m.r[5], -1, 1) | 0 } };
}
function duelSync(M) { const r = G.rd, n = M.rd, fresh = n.no !== r.no; G.duel.tm = M.duel.tm; Object.assign(r, { no: n.no, ph: n.ph, sc: n.sc, w: n.w, t: fresh || Math.abs(n.t - r.t) > .6 || n.ph !== r.ph ? n.t : r.t }); if (fresh) duelReset(); }
function duelTeams(host) { if (host) for (const p of Net.others()) if (p.presence.mid === G.id && !(p.peer in G.duel.tm)) { const c = [0, 0]; for (const a of actors) c[a.tm]++; G.duel.tm[p.peer] = c[1] < c[0] ? 1 : 0; } for (const a of actors) a.tm = teamOf(a); }

/* ---------- หน้าจอ ---------- */
function duelHud(a, X, Y, w, h, small, sTop) {
  const rd = G.rd, my = a.tm, port = coarse && w < 600, bw = small ? 50 : 70, tw = small ? 62 : 84, hh = small ? 34 : 44, tot = bw * 2 + tw + 8, x = port ? X + 14 : X + w / 2 - tot / 2, y = Y + 12 + (port ? 0 : sTop * .3), cols = TCOL;
  [my, 1 - my].forEach((t, i) => { const bx = x + i * (bw + tw + 8); rr(bx, y, bw, hh, cols[t], 9); if (!i) { hx.strokeStyle = '#fff'; hx.lineWidth = 3; hx.stroke(); }; txt(rd.sc[t], bx + bw / 2, y + hh / 2 + 1, small ? 22 : 29, '#fff', 'center', 600);
    const l = actors.filter(b => b.tm === t), r = small ? 4.5 : 6, g = r * 2 + 4; l.forEach((b, j) => { const cx = bx + bw / 2 + (j - (l.length - 1) / 2) * g; hx.beginPath(); hx.arc(cx, y + hh + r + 5, r, 0, TAU); hx.fillStyle = b.alive ? cols[t] : '#10243a66'; hx.fill(); hx.strokeStyle = '#fff'; hx.lineWidth = 1.5; hx.stroke(); }); });
  const s = Math.ceil(Math.max(0, rd.ph === 1 ? rd.t : 0)); rr(x + bw + 4, y, tw, hh, '#10243acc', 9); txt(rd.ph === 1 ? `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}` : `รอบ ${rd.no}`, x + bw + 4 + tw / 2, y + hh / 2 + 1, small ? 16 : 21, rd.ph === 1 && s <= 10 ? '#ffd21f' : '#fff', 'center', 600);
}
function duelSay(a, v, say, big, h) {
  const rd = G.rd, el = G.t - (rd.at ?? G.t);
  if (G.over) return say(+G.over[1] === a.tm ? 'ทีมเราชนะ!' : 'จบเกม', .3, '#ffd21f', big * 1.5);
  if (rd.ph === 0) { const n = Math.ceil(rd.t); say(G.late ? 'เข้าเล่นรอบหน้า' : `ใครได้ ${G.duel.win} รอบก่อนชนะ`, .24, '#fff', big * .72); if (n > 0 && n <= 3) say(String(n), .38, '#ffd21f', big * (2 + (rd.t % 1) * .8)); else say('เตรียมตัว', .38, '#ffd21f', big * 1.4); return; }
  if (rd.ph === 2) return say(rd.w < 0 ? 'เสมอ' : rd.w === a.tm ? 'ทีมเราได้แต้ม!' : 'อีกทีมได้แต้ม', .3, rd.w === a.tm ? '#ffd21f' : '#fff', big * 1.3);
  if (el < .9 && a.alive) say('ลุย!', .36, '#ffd21f', big * 2);
  if (!a.alive) { say('รอรอบหน้า', .22); if (v !== a) say(`กำลังดู ${v.name}`, .22 + (big + 10) / h, '#fff', 18); }
  else if (a.koT > 0) say(`เก็บ ${a.koN} ได้!`, .68, '#ffd21f', big * .85); else if (a.noteT > 0) say(a.note, .68, '#fff', big * .75);
}
function duelEnd() {
  const t = locals[0].tm, sc = G.rd.sc, vsSplit = G.split && locals[0].tm !== locals[1].tm, mvp = [...actors].sort((a, b) => b.kills - a.kills)[0];
  $('sTitle').textContent = vsSplit ? `${locals.find(l => l.tm === +G.over[1]).name} ชนะ!` : G.win ? 'ทีมเราชนะ!' : 'อีกทีมชนะ'; $('sText').textContent = G.win || vsSplit ? 'เล่นเข้าขากันมาก' : 'สูสีเลย ลองอีกสักเกมนะ';
  return [['ผลรอบ', `${sc[t]} : ${sc[1 - t]}`], ...locals.map(l => [locals.length > 1 ? l.name : 'เก็บได้', l.kills + ' คน']), ...(mvp?.kills ? [['เก่งสุด', mvp.name]] : [])];
}
/* ---------- เมนูเลือกโหมด ---------- */
const mapIx = () => S.gm ? 2 + S.ar : S.map;
function modeMenu(redraw) {
  const M = [['ดวลทีม', 'รอบสั้น สนามเล็ก 1 ต่อ 1 ถึง 5 ต่อ 5', 1], ['เอาตัวรอด', 'โดดร่มลงเกาะหรือเมือง เก็บของ อยู่ในวง', 0]];
  for (const q of ['A', 'B']) {
    $('mode' + q).replaceChildren(...M.map(([n, d, v]) => { const b = document.createElement('button'), x = document.createElement('b'), y = document.createElement('span'); b.type = 'button'; x.textContent = n; y.textContent = d; b.append(x, y); b.setAttribute('aria-pressed', S.gm === v); b.onclick = () => { S.gm = v; save(); setMap(mapIx()); redraw(); }; return b; }));
    $('duel' + q).hidden = !S.gm; seg('size' + q, [1, 2, 3, 4, 5].map(n => [`${n}v${n}`, n]), 'size', redraw); seg('win' + q, [[3, 3], [5, 5], [7, 7]], 'win', redraw);
  }
  for (const id of ['oLives', 'oBots']) $(id).parentElement.hidden = !!S.gm; document.querySelector('.kit').textContent = S.gm ? 'ทุกคนได้ปืนพก ดาบโฟม กล่องพยาบาล 1 กล่อง และยาน้ำ 1 ขวดทุกรอบ' : 'ทุกคนได้ปืนพก ดาบโฟม เกราะเต็ม กล่องพยาบาล 2 กล่อง และยาน้ำ 3 ขวด';
  for (const id of ['chus', 'chusB']) $(id).hidden = !!S.gm;
}
