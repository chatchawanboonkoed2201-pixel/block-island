// ร่มชูชีพมังกรเหล็ก ปั้นเองทั้งหมด: หัวกะโหลก คอปล้อง ปีกผ้าแดงดำขอบเชือก หางหนาม และสายร่ม
const DRAGON_Y = 1.92; // ระดับมือ ใช้เป็นจุดหมุนตอนปีกกระพือ
function dragonGeos(low) { // low = แบบเบา ใช้กับคนที่อยู่ไกล
  const T = (b, t, r, r2, col, n = 6, fx = 1) => ({ b, t, r, r2, col, n: low ? Math.min(n, 4) : n, fx }), two = f => [...f(1), ...f(-1)];
  const iron = '#574c4b', dark = '#393235', lite = '#8a7a6e', brass = '#b08748', bone = '#e6d8bb', bone2 = '#c7b48f', rope = '#8a5a30', rope2 = '#b98249', red = '#d3172a', red2 = '#a80f20', blk = '#2c3038', blk2 = '#202329';
  const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), dy = l => l.map(e => Array.isArray(e) ? [e[0], e[1] - DRAGON_Y, ...e.slice(2)] : { ...e, b: [e.b[0], e.b[1] - DRAGON_Y, e.b[2]], t: [e.t[0], e.t[1] - DRAGON_Y, e.t[2]] });
  // ---- ปีก ----
  const pos = [], col = [], solid = [], C = new THREE.Color();
  const tri = (a, b, c, k) => { C.set(k); for (const p of [a, b, c, a, c, b]) { pos.push(p[0], p[1] - DRAGON_Y, p[2]); col.push(C.r, C.g, C.b); } };
  const quad = (a, b, c, d, k) => { tri(a, b, c, k); tri(a, c, d, k); };
  const W = [1.75, 5.75, -1.25], SH = [.28, 5.15, -.75], E = [[.22, 5.02, 1.35], [1.05, 4.95, 1.95], [2.05, 4.6, 2.0], [2.95, 4.1, 1.55], [3.55, 3.75, .55], [3.6, 3.95, -.75]];
  two(s => {
    const m = p => [p[0] * s, p[1], p[2]];
    const cloth = (A, B, c1, c2, sc) => { // ผืนผ้าระหว่างซี่ปีก โป่งขึ้นเพราะรับลม ขอบเว้าเข้า
      const N = low ? 3 : 7, R = [0, .3, .55, .74, .86], P = (i, r) => { const k = i / N, w = Math.sin(k * Math.PI), e = lerp(A, B, k), q = r * (1 - sc * w * r), p = lerp(W, e, q); p[1] += .3 * w * Math.sin(Math.min(1, r) * Math.PI * .8); return m(p); };
      for (let i = 0; i < N; i++) {
        for (let j = 1; j < R.length; j++) quad(P(i, R[j - 1]), P(i + 1, R[j - 1]), P(i + 1, R[j]), P(i, R[j]), j > 2 ? c2 : c1);
        const a = .955 - (i * 5 % 3) * .025, b = .955 - ((i + 1) * 5 % 3) * .025; quad(P(i, .86), P(i + 1, .86), P(i + 1, b), P(i, a), i % 2 ? bone : bone2); // ชั้นกระดูกขาดวิ่น
        const h = (i, r) => { const p = P(i, r); p[1] -= .05; return p; }, d = (i) => { const p = P(i, 1.1); p[1] -= .2 + (i % 2) * .1; return p; }; quad(h(i, .9), h(i + 1, .9), P(i + 1, 1), P(i, 1), c2); quad(P(i, 1), P(i + 1, 1), d(i + 1), d(i), i % 2 ? red : red2);
        if (!low) solid.push(T(P(i, .985), P(i + 1, .985), .055, .055, i % 2 ? rope : rope2, 5));
      }
      if (!low) for (const k of [2, 5]) solid.push(T(P(k, .82), P(k, 1.02), .028, .028, rope2, 4));
    };
    for (let i = 0; i < 5; i++) cloth(E[i], E[i + 1], i % 2 ? blk : red, i % 2 ? blk2 : red2, .13);
    { const a = m(SH), b = m(W), c = m(E[0]), md = m([.95, 5.5, .1]); tri(a, b, md, red2); tri(b, c, md, red); tri(c, a, md, red2); }
    E.forEach((e, i) => { const mid = lerp(W, e, .5); mid[1] += .06; solid.push(T(m(W), m(mid), .085, .065, iron, 6), T(m(mid), m(e), .065, .045, lite, 6), T(m(e), m(lerp(W, e, 1.17)), .075, 0, i % 2 ? bone : brass, 5)); const b = lerp(mid, e, .1); solid.push(T(m(lerp(W, e, .48)), m(lerp(W, e, .54)), .1, .1, brass, 7)); });
    const el = [1.0, 5.32, -1.3]; solid.push(T(m(SH), m(el), .15, .11, iron, 7), T(m(el), m(W), .11, .13, lite, 7), T(m([.93, 5.3, -1.27]), m([1.1, 5.37, -1.3]), .17, .17, brass, 8),
      T(m([1.62, 5.6, -1.2]), m([1.8, 5.85, -1.28]), .27, .24, brass, 9), T(m([1.8, 5.85, -1.28]), m([1.88, 5.97, -1.32]), .27, .2, dark, 9), T(m([1.88, 5.97, -1.32]), m([2.02, 6.4, -1.46]), .17, 0, lite, 7), T(m([1.7, 5.68, -1.24]), m([1.74, 5.74, -1.26]), .3, .3, lite, 9));
    // สายร่มรวมเข้าที่จับในมือ
    const knot = [.62, 2.75, -.06], hand = [.62, 1.96, -.12]; for (const e of [...E.slice(0, 5), lerp(W, E[5], .8), lerp(E[1], E[2], .5), [1.3, 5.4, -1.2]]) solid.push(T(m(knot), m(e), .013, .013, '#1b1c20', 3)); solid.push(T(m(hand), m(knot), .02, .02, '#1b1c20', 4), T(m([.62, 2.68, -.07]), m([.62, 2.82, -.05]), .055, .055, brass, 6), T(m([.48, 1.96, -.12]), m([.76, 1.96, -.12]), .035, .035, dark, 5)); return [];
  });
  const base = boxesGeo(dy(solid)), wing = new THREE.BufferGeometry(), n = base.index ? base.toNonIndexed() : base, cloth = new THREE.BufferGeometry(); cloth.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); cloth.computeVertexNormals();
  const join = (a, b) => { const o = new Float32Array(a.length + b.length); o.set(a); o.set(b, a.length); return new THREE.BufferAttribute(o, 3); };
  wing.setAttribute('position', join(n.attributes.position.array, cloth.attributes.position.array)); wing.setAttribute('normal', join(n.attributes.normal.array, cloth.attributes.normal.array)); wing.setAttribute('color', join(n.attributes.color.array, new Float32Array(col)));
  // ---- ลำตัวและหาง ----
  const B = [], tail = [[0, 5.05, 1.2], [0, 5.1, 1.75], [0, 5.06, 2.25], [0, 4.92, 2.7], [0, 4.68, 3.08], [0, 4.36, 3.34], [0, 4.0, 3.46]];
  B.push(T([0, 5.05, -.95], [0, 5.12, .1], .24, .33, iron, 8), T([0, 5.12, .1], [0, 5.05, 1.25], .33, .2, dark, 8)); for (let i = 0; i < 6; i++) { const z = -.75 + i * .36; B.push(T([0, 5.1, z], [0, 5.1, z + .1], .36 - Math.abs(i - 2) * .025, .36 - Math.abs(i - 2) * .025, i % 2 ? lite : brass, 9), T([0, 5.38, z + .02], [0, 5.72 - Math.abs(i - 2) * .04, z + .16], .08, 0, bone, 4)); }
  tail.slice(1).forEach((p, i) => { const a = tail[i], r = .2 - i * .024; B.push(T(a, p, r, r - .024, i % 2 ? iron : dark, 7), T(lerp(a, p, .02), lerp(a, p, .2), r + .035, r + .035, i % 2 ? brass : lite, 8)); const c = lerp(a, p, .55), d = [p[1] - a[1], p[2] - a[2]], L = Math.hypot(...d); B.push(T(c, [0, c[1] + d[1 ] / L * .34, c[2] - d[0] / L * .34], .07, 0, bone, 4), ...two(s => [T(c, [s * (r + .26), c[1] - .05, c[2] + .12], .055, 0, lite, 4)])); });
  B.push(T([0, 4.05, 3.45], [0, 3.92, 3.47], .06, .24, brass, 4, 1), T([0, 3.92, 3.47], [0, 3.42, 3.44], .24, 0, dark, 4, 1), ...two(s => [T([s * .2, 5, .7], [s * .42, 4.5, 1.05], .1, .08, iron, 6), T([s * .42, 4.5, 1.05], [s * .4, 4.05, 1.5], .08, .05, lite, 6), ...[-.1, .02, .14].map(o => T([s * .4 + o, 4.07, 1.48], [s * .4 + o * 1.4, 3.85, 1.72], .035, 0, bone, 4))]));
  // ---- คอปล้องและหัวกะโหลก จุดหมุนอยู่ที่โคนคอ ----
  const O = [0, 5.1, -.9], H = [], neck = [[0, 0, 0], [0, .28, -.2], [0, .6, -.3], [0, .92, -.32], [0, 1.2, -.38]];
  neck.slice(1).forEach((p, i) => { const a = neck[i]; H.push(T(a, p, .17, .15, dark, 8), T(lerp(a, p, .25), lerp(a, p, .7), .26 - i * .014, .24 - i * .014, i % 2 ? lite : iron, 9), ...two(s => [T([s * .2, lerp(a, p, .5)[1], lerp(a, p, .5)[2]], [s * .29, lerp(a, p, .5)[1], lerp(a, p, .5)[2]], .07, .06, brass, 7)])); const c = lerp(a, p, .5); H.push(T([0, c[1], c[2] + .18], [0, c[1] + .1, c[2] + .46], .07, 0, bone, 4)); });
  const f = (x, u, v) => [x, 1.32 + u * .5 + v * .86, -.42 - u * .86 + v * .5]; // แกนหัวเชิดขึ้นราว 30 องศา: u ไปข้างหน้า v ขึ้นบน
  H.push(T(f(0, -.28, .04), f(0, .3, .1), .27, .25, iron, 8, .9), T(f(0, .25, .14), f(0, 1.2, .3), .23, .1, iron, 7, .85), T(f(0, .1, .27), f(0, 1.12, .4), .11, .05, lite, 5), T(f(0, 1.12, .28), f(0, 1.3, .16), .11, .03, dark, 6), T(f(0, 1.08, .36), f(0, 1.22, .58), .07, 0, bone, 4),
    T(f(0, -.1, -.1), f(0, .32, -.26), .17, .15, dark, 7), T(f(0, .28, -.25), f(0, 1.05, -.42), .15, .07, iron, 6, .95), T(f(0, 1.02, -.42), f(0, 1.17, -.28), .07, .02, lite, 5),
    ...two(s => [T(f(s * .2, .28, .2), f(s * .27, .3, .21), .1, .085, brass, 8), T(f(s * .26, .3, .21), f(s * .29, .3, .21), .058, .05, '#ffb52e', 7), T(f(s * .15, .5, .3), f(s * .27, .08, .36), .06, .05, lite, 5), T(f(s * .2, .02, -.08), f(s * .26, .02, -.08), .11, .1, brass, 8), T(f(s * .07, 1.1, .34), f(s * .1, 1.13, .36), .035, .03, '#120e10', 5),
      T(f(s * .17, -.12, .24), f(s * .34, -.62, .52), .1, .055, lite, 6), T(f(s * .34, -.62, .52), f(s * .36, -1.0, .5), .055, 0, bone, 5), T(f(s * .22, -.14, 0), f(s * .42, -.52, -.02), .12, .06, dark, 4), T(f(s * .42, -.52, -.02), f(s * .44, -.86, -.22), .06, 0, lite, 4),
      ...[.42, .58, .74, .9, 1.05].map((u, i) => T(f(s * (.17 - i * .02), u, .07 + i * .035), f(s * (.18 - i * .02), u + .04, -.12 + i * .04 + (i % 2) * .05), .045, 0, bone, 4)), ...[.45, .61, .77, .93].map((u, i) => T(f(s * (.12 - i * .015), u, -.2 - i * .03), f(s * (.15 - i * .015), u + .05, -.02 - i * .03 - (i % 2) * .05), .042, 0, bone, 4))]));
  H.push(...[-.1, .12].map(u => T(f(0, u, .3), f(0, u - .22, .62), .07, 0, bone, 4)));
  return { wing, body: boxesGeo(dy(B)), head: boxesGeo(H), at: [0, O[1] - DRAGON_Y, O[2]] };
}
function makeChute(root, M, kind) { // สร้างโมเดลเมื่อใช้ครั้งแรก แล้วใช้ร่วมกันทุกคน
  const K = makeChute.k ||= [], [g, lo] = K[kind] ||= [false, true].map(l => (kind === 1 ? bunnyGeos : dragonGeos)(l)), G = new THREE.Group(), add = (geo, at) => { const m = new THREE.Mesh(geo, M); if (at) m.position.set(...at); m.castShadow = true; G.add(m); return m; }; G.position.y = DRAGON_Y; root.add(G);
  const w = add(g.wing), b = add(g.body), h = add(g.head, g.at), [sx, sy] = g.sway || [.09, .22], kb = kind === 1 ? .5 : 0;
  let was = false; G.far = f => { if (f === was) return; was = f; const q = f ? lo : g; w.geometry = q.wing; b.geometry = q.body; h.geometry = q.head; w.castShadow = b.castShadow = h.castShadow = !f; };
  G.flap = t => { const k = Math.sin(t * 2.6); w.scale.set(1 - k * .025, 1 + k * .035, 1); if (kb) b.position.y = k * .09; h.rotation.set(Math.sin(t * 1.7) * sx, Math.sin(t * 1.1) * sy, 0); };
  return G;
}
