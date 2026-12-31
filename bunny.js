// ร่มชูชีพกระต่ายปุกปุย ปั้นเองทั้งหมด
function bunnyGeos(low) {
  const T = (b, t, r, r2, col, n = 4) => ({ b, t, r, r2, col, n }), two = f => [...f(1), ...f(-1)], y0 = DRAGON_Y, m = p => [p[0], p[1] - y0, p[2]];
  const white = '#fdfdff', shade = '#dfe6f4', blue = '#4b9be6', blue2 = '#2f7fd0', ink = '#16161c', pink = '#ff9cc4';
  const C = [0, 4.75, 0], G = 12, sub = low ? 2 : 4, V0 = low ? 6 : 11, end = 2.0;
  const P = (i, j, k = 1) => { const a = i / (G * sub) * Math.PI * 2, f = j / V0 * end, puff = k * (.84 + .16 * Math.sqrt(Math.abs(Math.sin(a * G / 2)))) , s = Math.sin(f) * puff; return m([C[0] + Math.sin(a) * s * 2.35, C[1] + Math.cos(f) * 1.75 * (.96 + .04 * puff), C[2] + Math.cos(a) * s * 2.2]); };
  const out = [], inn = []; for (let i = 0; i < G * sub; i++) for (let j = 0; j < V0; j++) { out.push(...quad3(P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j))); inn.push(...quad3(P(i, j, .95), P(i + 1, j, .95), P(i + 1, j + 1, .95), P(i, j + 1, .95))); }
  const lines = [], knot = [.62, 2.75, -.06]; for (let i = 0; i < 12; i++) { const p = P(i * sub, V0), s = p[0] >= 0 ? 1 : -1; lines.push(T(m([knot[0] * s, knot[1], knot[2]]), p, .013, .013, ink, 3)); }
  lines.push(...two(s => [T(m([.62 * s, 1.96, -.12]), m([.62 * s, 2.75, -.06]), .02, .02, ink), T(m([.62 * s, 2.68, -.07]), m([.62 * s, 2.82, -.05]), .055, .055, blue2, 6), T(m([.48 * s, 1.96, -.12]), m([.76 * s, 1.96, -.12]), .035, .035, blue2, 5)]));
  const seg = low ? [7, 5] : [14, 10], e = (c, r, col, o = {}) => ell(m(c), r, col, { seg, ...o });
  const body = [ // หน้าอยู่ด้านหน้า หางกลมอยู่ด้านหลังให้คนโดดมองเห็น
    ...two(s => [e([s * .27, 4.42, -2.12], [.36, .31, .34], white), e([s * .82, 4.95, -1.98], [.2, .25, .14], ink, { rot: [0, -s * .38, 0] }), e([s * .8, 5.04, -2.1], [.06, .07, .04], '#ffffff', { k: 1.6 }), e([s * 1.28, 4.5, -1.8], [.3, .2, .1], pink, { rot: [0, -s * .6, 0] }),
      ...(low ? [] : [-.16, 0, .16].map(d => T(m([s * 1.18, 4.52 + d * .6, -1.95]), m([s * 2.0, 4.6 + d * 2.1, -1.8]), .022, .012, ink, 4)))]),
    e([0, 4.68, -2.42], [.17, .13, .12], blue), e([0, 4.12, -2.0], [.24, .2, .2], white), e([0, 4.75, 2.2], [.62, .6, .55], white), e([.28, 5.05, 2.4], [.3, .28, .28], shade), e([-.26, 4.6, 2.55], [.3, .28, .26], shade)];
  const O = [0, 6.1, -.3], ears = two(s => { const rot = [.32, 0, -s * .3]; return [ell([s * .95, 1.15, .28], [.44, 1.45, .2], white, { seg, rot }), ell([s * .95, 1.12, .16], [.27, 1.16, .17], blue, { seg, rot })]; });
  return { wing: boxesGeo([skin3(out, white, .5), skin3(inn, shade, .5), ...lines]), body: boxesGeo(body), head: boxesGeo(ears), at: [0, O[1] - y0, O[2]], sway: [.1, .05] };
}
const CHUTES = ['มังกร', 'กระต่าย'];
