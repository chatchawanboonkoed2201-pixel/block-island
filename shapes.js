// ชิ้นส่วนรูปทรงโค้งที่ใช้ร่วมกันใน boxesGeo: ทรงรี และผิวสามเหลี่ยมขอบมน
function ell(c, r, col, o = {}) {
  const g = new THREE.SphereGeometry(1, ...(o.seg || [10, 7])).toNonIndexed(); g.scale(...r); if (o.rot) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...o.rot))); g.translate(...c);
  return { tri: g.attributes.position.array, nor: g.attributes.normal.array, col, k: o.k };
}
function skin3(tris, col, crease = .75) { // tris: รายการ [a,b,c] คำนวณแสงให้ผิวมนเมื่อมุมไม่หักเกินไป
  const P = [], F = [], map = new Map(), key = p => p.map(v => Math.round(v * 500)).join();
  for (const [a, b, c] of tris) { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], L = Math.hypot(...n); if (L < 1e-7) continue; const f = { n, u: n.map(v => v / L) }; for (const p of [a, b, c]) { P.push(...p); F.push(f); const k = key(p); map.has(k) ? map.get(k).push(f) : map.set(k, [f]); } }
  const N = []; F.forEach((f, i) => { const s = [0, 0, 0]; for (const g of map.get(key(P.slice(i * 3, i * 3 + 3)))) if (g.u[0] * f.u[0] + g.u[1] * f.u[1] + g.u[2] * f.u[2] > crease) for (let j = 0; j < 3; j++) s[j] += g.n[j]; const L = Math.hypot(...s) || 1; N.push(s[0] / L, s[1] / L, s[2] / L); });
  return { tri: P, nor: N, col };
}
const quad3 = (a, b, c, d) => [[a, b, c], [a, c, d]];
