// ห้องแบบรหัส 5 ตัวเลข ไม่ต้องมีบัญชี: นัดเจอกันผ่าน Supabase Realtime แล้วต่อตรงหากันถ้าทำได้
const WEB = !!window.ROOMCFG && location.protocol !== 'file:';
class CodeRoom {
  constructor(code) {
    this.code = code; this.id = 'p' + Array.from(crypto.getRandomValues(new Uint8Array(6)), b => b.toString(16).padStart(2, '0')).join('');
    this.me = {}; this.P = new Map(); this.subs = []; this.ref = 0; this.topic = 'realtime:blockgame-' + code; this.up = false; this.relayAt = 0; this.p2pAt = 0; this.kick = true; this.dead = false;
    this.ready = new Promise((ok, no) => { this.ok = ok; this.no = no; }); this.ready.catch(() => {});
    this.dial(); this.timer = setInterval(() => this.tick(), 60); this.beat = setInterval(() => this.push('phoenix', 'heartbeat', {}), 20000);
    this.bye = () => this.cast({ bye: 1 }); addEventListener('pagehide', this.bye);
  }
  dial() {
    const { url, key } = window.ROOMCFG; let ws;
    try { ws = this.ws = new WebSocket(`${url}/realtime/v1/websocket?apikey=${encodeURIComponent(key)}&vsn=1.0.0`); } catch (e) { return this.no(e); }
    ws.onopen = () => { this.joinRef = String(++this.ref); ws.send(JSON.stringify({ topic: this.topic, event: 'phx_join', ref: this.joinRef, join_ref: this.joinRef, payload: { config: { broadcast: { ack: false, self: false }, presence: { key: '', enabled: false }, postgres_changes: [], private: false } } })); };
    ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (!m || m.topic !== this.topic) return; if (m.event === 'phx_reply' && m.ref === this.joinRef) { if (m.payload?.status === 'ok') { this.up = true; this.kick = true; this.tries = 0; this.ok(); this.cast({ hi: 1, s: this.me }); } else this.no(new Error('join')); } else if (m.event === 'broadcast' && m.payload?.event === 'g') this.hear(m.payload.payload); };
    ws.onclose = () => { this.up = false; if (this.dead) return; this.tries = (this.tries || 0) + 1; if (this.tries > 6) return this.no(new Error('closed')); setTimeout(() => this.dead || this.dial(), 500 * this.tries); };
  }
  push(topic, event, payload) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify({ topic, event, payload, ref: String(++this.ref), join_ref: topic === 'phoenix' ? undefined : this.joinRef })); }
  cast(d) { if (this.up) this.push(this.topic, 'broadcast', { type: 'broadcast', event: 'g', payload: { f: this.id, ...d } }); }
  hear(d) {
    if (!d || typeof d !== 'object' || typeof d.f !== 'string' || !/^p[0-9a-f]{12}$/.test(d.f) || d.f === this.id) return;
    let p = this.P.get(d.f); if (d.bye) { if (p) this.drop(d.f); return; }
    if (!p) { if (this.P.size >= 7) return; this.P.set(d.f, p = { id: d.f, s: {}, q: [] }); this.kick = true; if (this.id < d.f) this.link(p, true); }
    p.at = performance.now(); if (d.hi) this.kick = true;
    if (d.to === this.id && d.sig) this.signal(p, d.sig).catch(() => {});
    if (d.s && typeof d.s === 'object' && !Array.isArray(d.s)) { if (!(d.n <= p.n)) { p.n = d.n; p.s = d.s; this.fire(); } }
  }
  // ต่อตรงระหว่างเครื่อง ลดความหน่วง ถ้าต่อไม่ได้ก็ส่งผ่านตัวกลางต่อไป
  link(p, lead) {
    if (!window.RTCPeerConnection || p.pc) return; const pc = p.pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
    pc.onicecandidate = e => { if (e.candidate) this.cast({ to: p.id, sig: { c: e.candidate.toJSON() } }); };
    const use = c => { p.dc = c; c.onmessage = e => { if (typeof e.data === 'string' && e.data.length < 20000) try { const d = JSON.parse(e.data); if (d.f === p.id) this.hear(d); } catch {} }; };
    if (lead) { use(pc.createDataChannel('g', { ordered: false, maxRetransmits: 0 })); pc.createOffer().then(o => pc.setLocalDescription(o)).then(() => this.cast({ to: p.id, sig: { d: pc.localDescription } })).catch(() => {}); } else pc.ondatachannel = e => use(e.channel);
  }
  async signal(p, s) {
    if (!p.pc) this.link(p, false); const pc = p.pc; if (!pc) return;
    if (s.d) { await pc.setRemoteDescription(s.d); for (const c of p.q.splice(0)) await pc.addIceCandidate(c).catch(() => {}); if (s.d.type === 'offer') { await pc.setLocalDescription(await pc.createAnswer()); this.cast({ to: p.id, sig: { d: pc.localDescription } }); } }
    else if (s.c) { if (pc.remoteDescription) await pc.addIceCandidate(s.c); else p.q.push(s.c); }
  }
  tick() {
    const t = performance.now(); for (const p of [...this.P.values()]) if (t - p.at > 9000) this.drop(p.id);
    const all = [...this.P.values()], open = all.filter(p => p.dc?.readyState === 'open'), n = all.length + 1, pack = () => ({ s: this.me, n: this.n = (this.n || 0) + 1 });
    let d; if (open.length && t - this.p2pAt > 60) { this.p2pAt = t; d = pack(); const j = JSON.stringify({ f: this.id, ...d }); for (const p of open) if (p.dc.bufferedAmount < 60000) try { p.dc.send(j); } catch {} }
    // ยิ่งคนเยอะ ยิ่งส่งผ่านตัวกลางถี่น้อยลง เพื่อไม่ให้เกินโควตาฟรี
    const gap = all.length && open.length < all.length ? Math.max(110, n * n * 13) : 2500;
    if (this.up && (this.kick && t - this.relayAt > 150 || t - this.relayAt > gap)) { this.relayAt = t; this.kick = false; this.cast(d || pack()); }
  }
  drop(id) { const p = this.P.get(id); if (!p) return; try { p.pc?.close(); } catch {} this.P.delete(id); this.fire(); }
  peers() { return [{ peer: this.id, isMe: true, sameTab: true, kind: 'viewer', presence: this.me }, ...[...this.P.values()].map(p => ({ peer: p.id, isMe: false, sameTab: false, kind: 'viewer', presence: p.s }))]; }
  onPeers(f) { this.subs.push(f); }
  fire() { for (const f of this.subs) f({ peers: this.peers() }); }
  presence(x) { this.me = { ...this.me }; for (const k in x) if (x[k] === null || x[k] === undefined) delete this.me[k]; else this.me[k] = x[k]; return Promise.resolve(); }
  leave() { this.cast({ bye: 1 }); this.dead = true; clearInterval(this.timer); clearInterval(this.beat); removeEventListener('pagehide', this.bye); for (const id of [...this.P.keys()]) this.drop(id); this.subs = []; setTimeout(() => this.ws?.close(), 200); }
}
const newCode = () => String(10000 + crypto.getRandomValues(new Uint32Array(1))[0] % 90000);
