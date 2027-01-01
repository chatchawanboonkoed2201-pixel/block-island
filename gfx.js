// ภาพสมจริง: พื้นผิว แสง ท้องฟ้า น้ำ หญ้า (สร้างเองทั้งหมด ไม่ต้องโหลดรูป)
if (window.THREE) THREE.ColorManagement.legacyMode = false;
const SUN = window.THREE && new THREE.Vector3(.56, .62, .42).normalize();
const SKYC = [{ hor: '#c4e0ea', top: '#2f8fc4', fog: '#b9d6de' }, { hor: '#dfe6dc', top: '#4a97bd', fog: '#ccd8d2' }, { hor: '#ffd9ec', top: '#7fa8ec', fog: '#dfdcf2' }, { hor: '#ffe3c2', top: '#6f9fe0', fog: '#dfe0ea' }, { hor: '#e4f0fb', top: '#6fa6dc', fog: '#dfeaf4' }, { hor: '#ffe2b0', top: '#5f9fdc', fog: '#f0d9ae' }, { hor: '#f3e3cf', top: '#6a9fda', fog: '#d5dde0' }];

/* ---------- ชนิดพื้นผิว แยกตามสีเดิมของแมพ ---------- */
const SURF = {}, surf = (t, s) => s.split(' ').forEach(c => { SURF['#' + c] = t; });
surf(1, '62c04a 5ab845 6ac850 93b04c 8aa746 9cb955 86a243 7d993e 8fac49 a3d65c');
surf(2, 'f7dc8a f3d47c fbe29a e8c98f e2c186 edd09a b39668 c9a545 c19d3e d1ae4d b7a06e c6af7c');
surf(3, '858b93');
surf(4, 'a58d6d 8a5a33 b98a57 d9a05b d9973f a8692a 9c6b3c b07c48 c78b52 a8764a 9b6b40 7a4f2d b9854e 7a4a21 e3bd55 f1efe8');
surf(5, 'e8542f c9421f 2b7fc4 1f659f a5452f 8c3826 50759a 456686 6b7076 5c6167 46806f 3b6e5f ffb01f a8703f e3b550');
surf(6, '8a4640 d19a76 c9563c b9805c 8c4a38 ffd6a5 ffe0c2');
surf(7, '8fb2cc e2d3ae a9c2d2 d8c7a4 ffe9b3 ffd98a a5e3d8 ffc2d1 fff3b0 cdb4f6 b9e4ff e4d6b8 c3cdd1 b3c2a2 e6bf8f d8d3c8 f3ede0 e4e8ea 7f9db3');
surf(8, 'd8cfbb cbbfa6 d8d2c4 c9c2b2 b8b0a0 8d99a6 9aa6b2 a7b3be 7b8794 a7abb0 969ba1 9a8f7e a3a8ae b3b8bd');
surf(9, '2f9e44 51b848 46b34a 3f7d47 356e3e c3b13c d1c04a c9e265 d9b44a f0d070');
// สีจริงของธรรมชาติ ผสมกับสีเดิมตามน้ำหนัก
const NAT = { 1: ['#5f703c', .88], 2: ['#b89a68', .45], 3: ['#4c4f54', .85], 4: ['#8a6238', .4], 5: ['#7d4a38', .22], 6: ['#a86a4c', .45], 7: ['#d6cbb6', .42], 8: ['#98958c', .5], 9: ['#48622c', .76], 11: ['#5f703c', .88], 12: ['#8f8c94', .3] };
const LEAF2 = new Set(['#c3b13c', '#d1c04a', '#d9b44a', '#f0d070']);
function surfOf(b) {
  let t = SURF[b.c] || 0; const flat = b.h < 1 && b.w > 3;
  if (b.c === '#2f9e44' && b.w !== b.d && b.h > .3) t = 0; // ตู้สินค้าและของสีเขียวที่ไม่ใช่ใบไม้
  if (b.c === '#c9a545' && !flat && b.h !== 3) t = 0; return t;
}
function natural(hex, t) { const c = new THREE.Color(hex), n = NAT[t]; return n ? c.lerp(new THREE.Color(LEAF2.has(hex) ? '#a99a45' : n[0]), n[1]) : c.lerp(new THREE.Color('#8b8b88'), .12); }

/* ---------- พื้นผิวละเอียด 10 แบบ ในรูปชุดเดียว: RG = ความนูน, B = ความเข้ม, A = ความด้าน ---------- */
function detailTexture() {
  const N = 256, L = 10, out = new Uint8Array(N * N * 4 * L), rn = rngOf(41);
  const grid = n => { const g = new Float32Array(n * n); for (let i = 0; i < g.length; i++) g[i] = rn(); return (u, v) => { const x = u * n, y = v * n, a = Math.floor(x), b = Math.floor(y), s = x - a, t = y - b, p = s * s * (3 - 2 * s), q = t * t * (3 - 2 * t), A = (a % n + n) % n, B = (b % n + n) % n, C = (A + 1) % n, D = (B + 1) % n; return (g[B * n + A] * (1 - p) + g[B * n + C] * p) * (1 - q) + (g[D * n + A] * (1 - p) + g[D * n + C] * p) * q; }; };
  const g4 = grid(4), g8 = grid(8), g16 = grid(16), g32 = grid(32), g64 = grid(64), g128 = grid(128);
  const fbm = (u, v) => g4(u, v) * .4 + g8(u, v) * .25 + g16(u, v) * .16 + g32(u, v) * .11 + g64(u, v) * .08;
  const cells = n => { const p = Array.from({ length: n * n }, () => [rn(), rn(), rn()]); return (u, v) => { const x = u * n, y = v * n, a = Math.floor(x), b = Math.floor(y); let d1 = 9, d2 = 9, id = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = p[((b + j + n) % n) * n + (a + i + n) % n], d = Math.hypot(a + i + q[0] - x, b + j + q[1] - y); if (d < d1) { d2 = d1; d1 = d; id = q[2]; } else if (d < d2) d2 = d; } return [d1, d2 - d1, id]; }; };
  const c7 = cells(7), c14 = cells(14), c24 = cells(24), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, fr = x => x - Math.floor(x);
  // คืน [ความสูง, ความเข้ม, ความด้าน]
  const F = [
    (u, v) => { const f = fbm(u, v); return [f * .12, .94 + f * .12, .5]; },
    (u, v) => { const b = g128(u, fr(v * .5)) * .5 + g64(fr(u + v), v) * .5, c = c24(u, v), f = fbm(u, v); return [b * .7 + (1 - c[0]) * .5, .5 + b * .5 + f * .3 + (c[2] - .5) * .16, .95]; },
    (u, v) => { const f = fbm(u, v), g = g128(u, v), c = c14(u, v), peb = c[2] > .72 ? sm(.32, .1, c[0]) : 0; return [f * .7 + g * .22 + peb * .5, .72 + f * .42 + (g - .5) * .16 + peb * .12, .95]; },
    (u, v) => { const g = g128(u, v), c = c24(u, v), k = c7(u, v), cr = sm(.035, .0, k[1]) * sm(.5, .62, g4(u, v)); return [g * .35 + (1 - c[0]) * .35 - cr * .8, .78 + g * .24 + fbm(u, v) * .16 - cr * .4, .85]; },
    (u, v) => { const y = v * 5, r = Math.floor(y), e = Math.abs(fr(y) - .5) * 2, x = fr(u + r * .37), j = sm(.012, .002, Math.abs(x - .5)), gr = g64(fr(u * .12 + r * .2), v) * .5 + g128(fr(u * .1), fr(v * 1)) * .5, w = Math.sin((v * 40 + g8(u, v) * 7) * TAU * .5) * .5 + .5, gap = sm(.9, 1, e); return [(1 - gap) * (1 - j) * .9 + gr * .16, (.74 + gr * .3 + w * .12 + (fr(r * .618) - .5) * .16) * (1 - gap * .55) * (1 - j * .4), .72]; },
    (u, v) => { const R = 8, y = v * R, r = Math.floor(y), fy = fr(y), x = u * 8 + (r % 2) * .5, c = Math.floor(x) % 8, fx = fr(x), arch = Math.sqrt(Math.max(0, 1 - (fx * 2 - 1) ** 2)), id = fr(Math.sin(c * 12.9 + r * 78.2) * 43758.5); return [arch * .7 + fy * .6, (.62 + arch * .24 + fy * .16 + (id - .5) * .2 + (g32(u, v) - .5) * .12), .7]; },
    (u, v) => { const R = 12, y = v * R, r = Math.floor(y), x = u * 5 + (r % 2) * .5, c = Math.floor(x) % 5, fx = Math.min(fr(x), 1 - fr(x)) * 5, fy = Math.min(fr(y), 1 - fr(y)) * 2.2, m = sm(.1, .3, Math.min(fx, fy)), id = fr(Math.sin(c * 41.3 + r * 17.7) * 9758.5), g = g64(u, v); return [m * .8 + g * .22, m > .5 ? .74 + id * .26 + g * .12 : 1.12 + g * .1, .9]; },
    (u, v) => { const f = fbm(u, v), g = g64(u, v) * .6 + g128(u, v) * .4, st = sm(.62, .78, g8(u, fr(v * .25))); return [g * .28 + f * .2, .86 + f * .2 + (g - .5) * .07 - st * .09, .92]; },
    (u, v) => { const c = c7(u, v), f = fbm(u, v), g = g64(u, v), k = sm(0, .07, c[1]); return [k * .35 + f * .9 + g * .18, .62 + f * .5 + (g - .5) * .14 + (c[2] - .5) * .1 - (1 - k) * .16, .9]; },
    (u, v) => { const a = c14(u, v), b = c24(u, v), l = (1 - a[0]) * .6 + (1 - b[0]) * .7; return [l, .28 + l * .62 + (b[2] - .5) * .3, .8]; },
  ], bump = [.4, 1.5, 1.3, 1.1, 1.4, 2.2, 1.6, .7, 2.2, 2.2];
  for (let l = 0; l < L; l++) {
    const hh = new Float32Array(N * N), base = l * N * N * 4;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const [h, a, r] = F[l](x / N, y / N), i = y * N + x; hh[i] = h; out[base + i * 4 + 2] = clamp(a, 0, 1.25) / 1.25 * 255; out[base + i * 4 + 3] = r * 255; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, dx = hh[y * N + (x + 1) % N] - hh[y * N + (x + N - 1) % N], dy = hh[((y + 1) % N) * N + x] - hh[((y + N - 1) % N) * N + x]; out[base + i * 4] = clamp(.5 - dx * bump[l], 0, 1) * 255; out[base + i * 4 + 1] = clamp(.5 - dy * bump[l], 0, 1) * 255; }
  }
  const t = new THREE.DataArrayTexture(out, N, N, L); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = matchMedia('(pointer:coarse)').matches ? 2 : 4; t.needsUpdate = true; return t;
}
// เงาจางที่โคนตึกและต้นไม้ คำนวณจากผังของแมพ
function groundShade(solid, dirt) {
  const N = 256, a = new Float32Array(N * N), k = N / 200;
  for (const b of solid) if (b[1] < .6 && b[4] - b[1] > .8) for (let y = Math.max(0, (b[2] + 100) * k | 0); y <= Math.min(N - 1, (b[5] + 100) * k); y++) for (let x = Math.max(0, (b[0] + 100) * k | 0); x <= Math.min(N - 1, (b[3] + 100) * k); x++) a[y * N + x] = 1;
  const t = new Float32Array(N * N); for (let p = 0; p < 2; p++) { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0; for (let i = -2; i <= 2; i++) s += a[y * N + clamp(x + i, 0, N - 1)]; t[y * N + x] = s / 5; } for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0; for (let i = -2; i <= 2; i++) s += t[clamp(y + i, 0, N - 1) * N + x]; a[y * N + x] = s / 5; } }
  const o = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { o[i * 4] = 255 * (1 - Math.min(1, a[i] * 1.2) * .55); o[i * 4 + 1] = dirt ? 255 * dirt((i % N + .5) / k - 100, ((i / N | 0) + .5) / k - 100) : 0; o[i * 4 + 3] = 255; } const x = new THREE.DataTexture(o, N, N); x.minFilter = x.magFilter = THREE.LinearFilter; x.needsUpdate = true; return x;
}
let detailTex;
function worldMaterial(shade) {
  const m = new THREE.MeshLambertMaterial(); m.defines = { HQ: 1 }; detailTex ||= detailTexture();
  m.onBeforeCompile = s => {
    s.uniforms.det = { value: detailTex }; s.uniforms.shd = { value: shade };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute float aT;varying vec3 vW,vN,vL,vS;varying float vT;`).replace('#include <begin_vertex>', `#include <begin_vertex>
      vW=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;{mat3 q=mat3(instanceMatrix);vec3 s2=vec3(dot(q[0],q[0]),dot(q[1],q[1]),dot(q[2],q[2]));vN=normalize(q*(normal/s2));vS=sqrt(s2);}vL=position;vT=aT;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      precision highp sampler2DArray;uniform sampler2DArray det;uniform sampler2D shd;varying vec3 vW,vN,vL,vS;varying float vT;vec4 gD;vec3 gN;
      float scaleOf(float t){return t<.5?3.:t<1.5?3.2:t<2.5?4.:t<3.5?4.:t<4.5?2.:t<5.5?2.6:t<6.5?2.4:t<7.5?4.:t<8.5?4.5:1.7;}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      {float T0=floor(vT+.5),T=T0;vec3 a=abs(vN),N=normalize(vN);vec2 uv;vec3 tx,ty;
      if(a.y>=a.x&&a.y>=a.z){uv=vW.xz;tx=vec3(1.,0.,0.);ty=vec3(0.,0.,1.);}else if(a.x>a.z){uv=vW.zy;tx=vec3(0.,0.,1.);ty=vec3(0.,1.,0.);}else{uv=vW.xy;tx=vec3(1.,0.,0.);ty=vec3(0.,1.,0.);}
      if(T0>11.5)T=6.;else if(T0>10.5){T=a.y>.5?1.:8.;if(T>2.)diffuseColor.rgb=vec3(.27,.24,.2);}else if(T0>9.5)T=1.;
      uv/=T0>11.5?4.6:scaleOf(T);gD=texture(det,vec3(uv,T));
      if(T0>9.5&&T0<10.5){vec4 so=texture(det,vec3(vW.xz/4.,2.));float dm=smoothstep(.4,.62,texture2D(shd,(vW.xz+100.)/200.).g+(so.b-.55)*.7+(gD.b-.6)*.25);gD=mix(gD,so,dm);diffuseColor.rgb=mix(vec3(.15,.165,.06),vec3(.36,.262,.165),dm);T=dm>.5?2.:1.;}vec2 b=(gD.rg-.5)*2.;float tone=gD.b*1.25;
      if(T>.5&&T<3.5||T>7.5){
#ifdef HQ
float big=texture(det,vec3(uv*.137+.31,2.)).b*1.25;
#else
float big=.9;
#endif
tone*=.55+big*.52;if(T<1.5)diffuseColor.rgb*=mix(vec3(1.18,1.02,.72),vec3(.86,1.02,.92),smoothstep(.75,1.05,big));}
      float fade=clamp(1.25-length(fwidth(uv))*7.,.25,1.);
      gN=normalize(N+(tx*b.x+ty*b.y)*fade);
      if(T<.5||T>3.5&&T<8.5&&T0<10.5){vec3 e=(.5-abs(vL))*vS,n=step(.9,a);e+=n*9.;vec3 k=smoothstep(vec3(.07),vec3(0.),e)*sign(vL);gN=normalize(gN+k*.9*fade);tone*=1.+.12*max(k.y,0.)-.1*max(-k.y,0.);}
      if(a.y<.5)tone*=mix(.62,1.,smoothstep(-.1,1.3,vW.y));
      
if(vW.y<.7&&vN.y>.5)tone*=texture2D(shd,(vW.xz+100.)/200.).r;
      diffuseColor.rgb*=tone;}`)
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(gN,0.)).xyz);');
  };
  return m;
}

/* ---------- ท้องฟ้า ทะเล ---------- */
const NOISE = `float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);}`;
const skyU = window.THREE && { t: { value: 0 }, sun: { value: SUN }, hor: { value: new THREE.Color() }, top: { value: new THREE.Color() }, fg: { value: new THREE.Color() } };
function skyDome() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',
    fragmentShader: `varying vec3 d;uniform float t;uniform vec3 sun,hor,top,fg;${NOISE}
    void main(){vec3 v=normalize(d);float h=max(v.y,0.),s=max(dot(v,sun),0.);vec3 c=mix(hor,top,1.-pow(1.-h,2.6));c=mix(fg,c,smoothstep(0.,.09,v.y));
      c+=vec3(1.,.78,.5)*(pow(s,9.)*.16+pow(s,90.)*.35);c+=vec3(1.,.95,.85)*smoothstep(.99935,.9997,s)*7.;
      if(v.y>.03){vec2 p=v.xz/(v.y+.14)*1.5+t*.006;float n=ns(p)*.5+ns(p*2.1+7.)*.26+ns(p*4.3+3.)*.14+ns(p*9.1)*.08,q=ns(p*2.1+7.+sun.xz*.35)*.5+ns(p+sun.xz*.2)*.5;
        float k=smoothstep(.46,.72,n)*smoothstep(.03,.2,v.y);vec3 cl=mix(vec3(1.05,1.02,.98),vec3(.6,.67,.76),smoothstep(.35,.85,q*.6+n*.45));c=mix(c,cl+vec3(1.,.8,.5)*pow(s,7.)*.25,k*.88);}
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
    }` }));
  m.frustumCulled = false; m.renderOrder = 5; return m;
}
function seaMaterial() {
  return new THREE.ShaderMaterial({ uniforms: skyU, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: `varying vec3 w;uniform float t;uniform vec3 sun,hor,top,fg;${NOISE}
    float wv(vec2 p){return ns(p*.35+t*vec2(.25,.17))*.6+ns(p*.9-t*vec2(.2,.35))*.28+ns(p*2.3+t*.6)*.12;}
    void main(){vec3 V=normalize(cameraPosition-w);float D=distance(w,cameraPosition),e=.12+D*.004,a=wv(w.xz),f=1./(1.+D*.022);
      vec3 N=normalize(vec3((a-wv(w.xz+vec2(e,0.)))/e*.55*f,1.,(a-wv(w.xz+vec2(0.,e)))/e*.55*f));
      float an=atan(w.z,w.x),r=length(w.xz)+sin(an*5.)*2.4,F=.03+.97*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);R.y=abs(R.y);
      vec3 deep=mix(vec3(.05,.42,.44),vec3(.008,.095,.17),smoothstep(87.,118.,r)),sky=mix(hor,top,1.-pow(1.-R.y,2.6));
      vec3 c=mix(deep*(.75+a*.5),sky,F);c+=vec3(1.,.86,.62)*pow(max(dot(R,sun),0.),220.)*3.;
      float foam=smoothstep(2.4,0.,abs(r-90.6-sin(t*.7+an*9.)*1.1-a*2.))*smoothstep(.38,.62,ns(w.xz*1.7+t*.3));c=mix(c,vec3(.95),foam*.8);
      gl_FragColor=vec4(mix(c,fg,smoothstep(90.,330.,D)),1.);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
    }` });
}

/* ---------- ใบหญ้า ---------- */
function grassField(vis, dirt, img, n) {
  const S = img.width, px = img.getContext('2d').getImageData(0, 0, S, S).data, k = S / 200, greens = new Set(['62c04a', '5ab845', '6ac850', '93b04c', '8aa746', '9cb955', '8c9150', '858b4b', '949956', 'b39c78', 'ac9470', 'baa480']);
  const isG = (x, z) => { if (dirt && Math.hypot(x + 53, z) > 18 && dirt(x, z) > .42) return false; const i = ((z + 100) * k | 0) * S + ((x + 100) * k | 0) << 2; return greens.has([px[i], px[i + 1], px[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('')); };
  const g = new THREE.BufferGeometry(), P = [], U = []; for (let i = 0; i < 5; i++) { const a = i * 2.4, x = Math.cos(a) * .16, z = Math.sin(a) * .16, c = Math.cos(a * 1.7) * .035, s = Math.sin(a * 1.7) * .035, h = .75 + (i * .37 % 1) * .5; P.push(x - c, 0, z - s, x + c, 0, z + s, x * 1.7, h, z * 1.7); U.push(0, 0, 1); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('tip', new THREE.Float32BufferAttribute(U, 1));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3));
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); m.onBeforeCompile = s => {
    s.uniforms.t = skyU.t; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float tip;uniform float t;varying float vTip;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vTip=tip;{vec3 o=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float D=distance(o.xz,cameraPosition.xz);transformed*=smoothstep(62.,38.,D);transformed.xz+=tip*vec2(sin(t*1.7+o.x*.35+o.z*.2),cos(t*1.3+o.z*.4))*.13;}`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal=normalMatrix*objectNormal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTip;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=.5+vTip*.95;')
      .replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;');
  };
  const im = new THREE.InstancedMesh(g, m, n), o = new THREE.Object3D(), c = new THREE.Color(), r = rngOf(9); let q = 0;
  for (let i = 0; i < n * 5 && q < n; i++) { const a = r() * TAU, R0 = Math.sqrt(r()) * 86, x = Math.cos(a) * R0, z = Math.sin(a) * R0; if (!isG(x, z) || !isG(x + .4, z) || !isG(x - .4, z) || !isG(x, z + .4) || !isG(x, z - .4)) continue; let y = 0; for (const b of vis) if (b.solidTop && Math.abs(x - b.x) < b.w / 2 && Math.abs(z - b.z) < b.d / 2) y = Math.max(y, b.y + b.h / 2); o.position.set(x, y, z); o.rotation.y = r() * TAU; const s = .26 + r() * .3; o.scale.set(s * 1.5, s, s * 1.5); o.updateMatrix(); im.setMatrixAt(q, o.matrix); im.setColorAt(q++, c.set(['#6c8a37', '#7d9440', '#5c7c30', '#8f9a4c'][r() * 4 | 0])); }
  im.count = q; im.receiveShadow = true; im.frustumCulled = false; return im;
}

/* ---------- รูปทรงฉาก: กล่อง พุ่มไม้ สน หลังคาจั่ว ---------- */
const SHAPES = {
  box: () => new THREE.BoxGeometry(1, 1, 1),
  blob: () => { const g = new THREE.IcosahedronGeometry(.5, 2), p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize(), k = 1.2 + .17 * Math.sin(n.x * 5.1 + n.y * 3.3) * Math.cos(n.z * 4.7 + n.x * 2.) + .07 * Math.sin(n.y * 11 + n.z * 9); v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); const q = g.attributes.normal; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); q.setXYZ(i, q.getX(i) * .45 + v.x * .55, q.getY(i) * .45 + v.y * .55, q.getZ(i) * .45 + v.z * .55); } return g; },
  cone: () => { const g = new THREE.CylinderGeometry(.08, .68, 1.5, 9, 1); g.translate(0, .12, 0); return g; },
  wheat: () => { const P = [], N = []; for (let i = 0; i < 11; i++) { const a = i * 2.4, q = .12 + (i % 4) * .13, x = Math.cos(a) * q, z = Math.sin(a) * q, h = .75 + (i * .37 % 1) * .4, lx = Math.cos(a) * .12, lz = Math.sin(a) * .12, r = [[1, 0], [-.5, .87], [-.5, -.87]]; for (const [y0, r0, y1, r1] of [[0, .014, h * .72, .014], [h * .72, .045, h, .012]]) for (let k = 0; k < 3; k++) { const A = r[k], B = r[(k + 1) % 3], p = (y, w, u) => [x + lx * y + u[0] * w, y - .5, z + lz * y + u[1] * w], a0 = p(y0, r0, A), b0 = p(y0, r0, B), a1 = p(y1, r1, A), b1 = p(y1, r1, B); P.push(...a0, ...a1, ...b0, ...b0, ...a1, ...b1); for (let j = 0; j < 6; j++) N.push(A[0] + B[0], 1.2, A[1] + B[1]); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g; },
  hip: () => { const g = new THREE.BufferGeometry(), a = [-.5, -.5, -.5], b = [.5, -.5, -.5], c = [.5, -.5, .5], d = [-.5, -.5, .5], e = [-.19, .5, 0], f = [.19, .5, 0]; g.setAttribute('position', new THREE.Float32BufferAttribute([d, c, f, d, f, e, b, a, e, b, e, f, a, d, e, c, b, f, a, b, c, a, c, d].flat(), 3)); g.computeVertexNormals(); return g; },
  cyl: () => new THREE.CylinderGeometry(.541, .541, 1, 8).rotateY(TAU / 16).toNonIndexed(),
  dome: () => new THREE.CylinderGeometry(.06, .541, 1, 8).rotateY(TAU / 16),
  spire: () => { const g = new THREE.CylinderGeometry(0, .707, 1, 4).rotateY(TAU / 8).toNonIndexed(); g.computeVertexNormals(); return g; },
  gable: () => { const g = new THREE.BufferGeometry(), a = [-.5, -.5, -.5], b = [.5, -.5, -.5], c = [.5, -.5, .5], d = [-.5, -.5, .5], e = [-.5, .5, 0], f = [.5, .5, 0]; g.setAttribute('position', new THREE.Float32BufferAttribute([d, c, f, d, f, e, b, a, e, b, e, f, a, d, e, c, b, f, a, b, c, a, c, d].flat(), 3)); g.computeVertexNormals(); return g; },
};
function sceneryMeshes(vis, solid, dirt) {
  const mat = worldMaterial(groundShade(solid, dirt)), o = new THREE.Object3D(), out = [];
  for (const kind in SHAPES) {
    const l = vis.filter(b => !b.hide && (b.shape || 'box') === kind); if (!l.length) continue; const g = SHAPES[kind](), im = new THREE.InstancedMesh(g, mat, l.length), T = new Float32Array(l.length);
    l.forEach((b, i) => { const t = T[i] = b.surf ?? surfOf(b); o.position.set(b.x, b.y, b.z); o.rotation.set(0, b.ry + (kind === 'blob' || kind === 'cone' || kind === 'wheat' ? b.x * 7 : 0), b.rz, 'YXZ'); o.scale.set(b.w, b.h, b.d); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, natural(b.c, t)); });
    g.setAttribute('aT', new THREE.InstancedBufferAttribute(T, 1)); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.world = 1; out.push(im);
  }
  return out;
}
// จัดรูปทรงให้ของในแมพหลังสร้างเสร็จ: ใบไม้เป็นพุ่ม สนเป็นกรวย เนินไกลเป็นเขามน
function shapeUp(vis) {
  for (const b of vis) {
    if (['#2f9e44', '#46b34a', '#c3b13c', '#d1c04a'].includes(b.c) && b.w === b.d && b.w > 1.2 && b.h < 4) { b.shape = 'blob'; b.h *= 1.25; b.surf = 9; }
    else if (['#3f7d47', '#356e3e'].includes(b.c)) { b.shape = 'cone'; b.surf = 9; }
    else if (['#86a243', '#7d993e', '#8fac49'].includes(b.c)) { if (b.y > 2) b.hide = true; else { b.shape = 'blob'; b.h = 24; b.y = -5; b.surf = 10; } }
    if (b.c === '#d9b44a' || b.c === '#c9e265') { b.shape = 'wheat'; b.surf = 0; b.w = b.d = 1.5; b.h *= 1.25; b.y += .1; } if (b.c === '#f0d070') b.hide = true;
    b.solidTop = b.h === 1 && b.w > 15 && ['#8aa746', '#93b04c'].includes(b.c);
  }
}
