// เล่นหลายเครื่อง: ทุกเครื่องประกาศสถานะของตัวเอง (presence) ข้อมูลจากเครื่องอื่นต้องตรวจก่อนใช้
const Net = {
  room: null, on: false, me: null, rank: 0, peers: [], out: {}, state: 'off', at: 0,
  code: '', async open(code) {
    this.state = 'wait'; this.code = code || '';
    const wait = new Promise(r => setTimeout(() => r(null), 15000));
    let room;
    if (WEB) { const r = new CodeRoom(code); room = await Promise.race([r.ready.then(() => r, () => null), wait]); if (!room || this.state !== 'wait') r.leave(); }
    else room = this.room || await Promise.race([Promise.resolve(window.claude?.use?.('room') ?? null).catch(() => null), wait]);
    if (this.state !== 'wait') return false;
    if (!room) { this.state = 'none'; return false; }
    if (!this.room) {
      this.room = room;
      room.onPeers(c => this.take(c.peers), () => { this.state = 'none'; });
      room.onConnection?.(ok => { this.link = ok; });
    }
    this.on = true; this.rank = 0; this.out = {};
    this.send({ on: 1 });
    // รอฟังว่ามีใครอยู่ก่อน แล้วต่อคิวเป็นคนถัดไป
    await new Promise(r => setTimeout(r, 2500));
    if (!this.on) return false;
    this.take(this.room.peers());
    if (!this.me) { this.state = 'none'; this.on = false; return false; }
    this.rank = 1 + Math.max(0, ...this.others().map(p => +p.presence.rk || 0));
    this.send({ rk: this.rank }); this.state = 'ready';
    return true;
  },
  take(list) {
    this.peers = list.filter(p => p.kind !== 'agent');
    const m = this.peers.find(p => p.isMe && p.sameTab); if (m) this.me = m.peer;
    if (this.on) Net.onChange?.();
  },
  others() { return this.peers.filter(p => p.peer !== this.me && p.presence && p.presence.on === 1); },
  // หัวห้อง = คนที่มาก่อนและยังเปิดหน้าจออยู่
  host() {
    const l = this.others().filter(p => +p.presence.rk > 0 && !p.presence.bg).map(p => [+p.presence.rk, p.peer]);
    if (this.rank && !document.hidden) l.push([this.rank, this.me]);
    l.sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1));
    return l[0]?.[1] ?? null;
  },
  isHost() { return this.on && this.me != null && this.host() === this.me; },
  send(p) { if (this.room) this.room.presence(p).catch(() => {}); },
  close() {
    if (this.room && this.on) this.send({ on: null, rk: null, m: null, b: null, s: null, d: null, fe: null, tk: null, bx: null, sh: null, mid: null, cs: null });
    this.on = false; this.rank = 0; this.state = 'off'; if (WEB && this.room) { this.room.leave(); this.room = null; this.me = null; this.peers = []; }
  },
};
const num = (v, a, b, d = 0) => typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : d;
const cleanName = v => String(v ?? '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').slice(0, 12) || 'ผู้เล่น';
