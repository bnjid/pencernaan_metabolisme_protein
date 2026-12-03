/* Duel Enzim — kuis & game dua grup real-time (host = otoritas, pemain = ponsel)
 * Transport: PeerJS (WebRTC, tanpa server sendiri). Tambahkan ?local=1 untuk mode uji
 * antar-tab di satu peramban (BroadcastChannel), tanpa internet.
 */
(() => {
'use strict';

/* ───────────────────────── helper ───────────────────────── */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const rnd = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rid = () => [...crypto.getRandomValues(new Uint8Array(9))].map(b => b.toString(16).padStart(2, '0')).join('');
const mk = (kind) => ({
  get(k, d) { try { const v = window[kind].getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { window[kind].setItem(k, JSON.stringify(v)); } catch { /* abaikan */ } },
  del(k) { try { window[kind].removeItem(k); } catch { /* abaikan */ } }
});
const store = mk('localStorage'), sstore = mk('sessionStorage');
const app = $('#app');
const mount = html => { app.innerHTML = html; window.scrollTo(0, 0); };
let toastT;
function toast(msg, ms = 2600) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), ms);
}

const PREFIX = 'duelenzim-';
const ROPE_MAX = 8;
const ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }, { urls: 'stun:global.stunprotocol.org' }] };
const QS = new URLSearchParams(location.search);
const LOCAL = QS.has('local');
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const SHAPES = ['▲', '●', '■', '◆'];
const TOPIC_KEYS = Object.keys(window.TOPICS);
const baseUrl = () => location.href.split('#')[0].split('?')[0];
const joinUrl = code => `${baseUrl()}?room=${code}${LOCAL ? '&local=1' : ''}`;
const makeCode = () => Array.from({ length: 4 }, () => CODE_CHARS[rnd(CODE_CHARS.length)]).join('');
const cleanName = s => String(s || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
const tcls = t => (t === 'A' ? 'ta' : 'tb');

/* ───────────────────────── suara ───────────────────────── */
let muted = store.get('duel-muted', false), actx;
function beep(f = 660, d = .12, type = 'sine', vol = .05) {
  if (muted) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.value = f; g.gain.value = vol;
    o.connect(g); g.connect(actx.destination); o.start();
    g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + d); o.stop(actx.currentTime + d);
  } catch { /* abaikan */ }
}
const sfx = {
  ok() { beep(660, .12); setTimeout(() => beep(880, .18), 110); },
  bad() { beep(180, .28, 'sawtooth', .035); },
  tick() { beep(900, .05, 'square', .025); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .22), i * 140)); }
};
function syncMute() { const b = $('#muteBtn'); if (b) { b.textContent = muted ? '🔇 Suara mati' : '🔊 Suara'; b.setAttribute('aria-pressed', String(!muted)); } }

/* ───────────────────────── transport ───────────────────────── */
function peerHostHub(code, h) {
  return new Promise((resolve, reject) => {
    if (typeof Peer === 'undefined') return reject({ type: 'nolib' });
    let opened = false;
    const peer = new Peer(PREFIX + code, { config: ICE, debug: 0 });
    const conns = new Map();
    const hub = {
      send(pid, m) { const c = conns.get(pid); if (c && c.open) { try { c.send(m); } catch { /* abaikan */ } } },
      broadcast(m) { conns.forEach(c => { if (c.open) { try { c.send(m); } catch { /* abaikan */ } } }); },
      close() { try { peer.destroy(); } catch { /* abaikan */ } }
    };
    peer.on('open', () => { opened = true; resolve(hub); });
    peer.on('error', e => { if (!opened) { try { peer.destroy(); } catch { /* abaikan */ } reject(e); } else console.warn('peer error', e.type); });
    peer.on('disconnected', () => { if (opened && !peer.destroyed) setTimeout(() => { try { peer.reconnect(); } catch { /* abaikan */ } }, 1500); });
    peer.on('connection', conn => {
      conn.on('data', m => {
        if (!m || typeof m !== 'object' || typeof m.pid !== 'string' || m.pid.length > 40) return;
        if (conn.__pid !== m.pid) {
          const old = conns.get(m.pid);
          if (old && old !== conn) { old.__pid = null; try { old.close(); } catch { /* abaikan */ } }
          conn.__pid = m.pid; conns.set(m.pid, conn);
        }
        h.onMsg(m.pid, m);
      });
      conn.on('close', () => { const pid = conn.__pid; if (pid && conns.get(pid) === conn) { conns.delete(pid); h.onGone(pid); } });
      conn.on('error', () => {});
    });
  });
}
function localHostHub(code, h) {
  return new Promise((resolve, reject) => {
    const ch = new BroadcastChannel(PREFIX + code);
    let taken = false;
    ch.onmessage = ev => { if ((ev.data || {}).to === 'probe-reply') taken = true; };
    ch.postMessage({ to: 'probe' });
    setTimeout(() => {
      if (taken) { ch.close(); return reject({ type: 'unavailable-id' }); }
      ch.onmessage = ev => {
        const d = ev.data || {};
        if (d.to === 'probe') { ch.postMessage({ to: 'probe-reply' }); return; }
        if (d.to === 'host' && d.msg && typeof d.msg.pid === 'string') h.onMsg(d.msg.pid, d.msg);
      };
      resolve({
        send(pid, m) { ch.postMessage({ to: pid, msg: m }); },
        broadcast(m) { ch.postMessage({ to: '*', msg: m }); },
        close() { ch.close(); }
      });
    }, 250);
  });
}
const hostHub = (code, h) => (LOCAL ? localHostHub(code, h) : peerHostHub(code, h));

function peerLink(code, pid, h) {
  let peer = null, conn = null, closed = false, retry = 0, timer = null, opened = false;
  const link = {
    send(m) { if (conn && conn.open) { try { conn.send(Object.assign({ pid }, m)); } catch { /* abaikan */ } } },
    close() { closed = true; clearTimeout(timer); try { peer && peer.destroy(); } catch { /* abaikan */ } }
  };
  function schedule() {
    if (closed || timer) return;
    retry++;
    timer = setTimeout(() => { timer = null; connect(); }, Math.min(1000 * retry, 5000));
  }
  function connect() {
    if (closed) return;
    if (typeof Peer === 'undefined') return h.onFail('nolib');
    if (!peer || peer.destroyed) { peer = new Peer({ config: ICE, debug: 0 }); wire(); return; }
    if (peer.disconnected) { try { peer.reconnect(); } catch { /* abaikan */ } return; }
    if (!peer.open) return;
    conn = peer.connect(PREFIX + code, { reliable: true, serialization: 'json' });
    conn.on('open', () => { retry = 0; opened = true; h.onOpen(); });
    conn.on('data', m => h.onMsg(m));
    conn.on('close', () => { if (closed) return; h.onClose(); schedule(); });
    conn.on('error', () => {});
  }
  function wire() {
    peer.on('open', () => connect());
    peer.on('error', e => {
      if (closed) return;
      if (e.type === 'peer-unavailable') { if (!opened && retry >= 2) return h.onFail('not-found'); if (opened) h.onClose(); schedule(); }
      else if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) { if (!opened && retry >= 3) return h.onFail('network'); h.onClose(); schedule(); }
      else schedule();
    });
    peer.on('disconnected', () => { if (!closed) setTimeout(() => { try { peer.reconnect(); } catch { /* abaikan */ } }, 1000); });
  }
  connect();
  return link;
}
function localLink(code, pid, h) {
  const ch = new BroadcastChannel(PREFIX + code);
  let alive = false;
  const link = { send(m) { ch.postMessage({ to: 'host', msg: Object.assign({ pid }, m) }); }, close() { ch.close(); } };
  ch.onmessage = ev => {
    const d = ev.data || {};
    if (d.to === pid || d.to === '*') { if (!alive) { alive = true; h.onOpen(); } h.onMsg(d.msg); }
  };
  let tries = 0;
  const iv = setInterval(() => {
    if (alive) return clearInterval(iv);
    if (++tries > 6) { clearInterval(iv); return h.onFail('not-found'); }
    link.send({ t: 'hello' });
  }, 400);
  link.send({ t: 'hello' });
  return link;
}
const playerLink = (code, pid, h) => (LOCAL ? localLink(code, pid, h) : peerLink(code, pid, h));

/* ───────────────────────── model permainan (host) ───────────────────────── */
const H = {
  code: '', hub: null, view: '',
  S: { mode: 'duel', topics: TOPIC_KEYS.slice(), count: 15, time: 20, scoring: 'avg', names: store.get('duel-names', { A: 'Tim Pepsin', B: 'Tim Tripsin' }) },
  players: new Map(), nextId: 1, phase: 'lobby', qs: [], qi: -1, q: null, qStart: 0, qEnd: 0,
  answers: new Map(), eligible: new Set(), rope: 0, prevRope: 0, rev: null, winner: null,
  ticker: null, bcT: null, presT: null, resumeFrom: null, gid: 0
};

function poolFor(topics) { return window.QUESTIONS.filter(q => topics.includes(q.k)); }

function buildQ(raw) {
  const base = { src: window.QUESTIONS.indexOf(raw), type: raw.t, topic: raw.k, text: raw.q, x: raw.x, time: 0 };
  if (raw.t === 'mcq') {
    const opts = shuffle(raw.o.map((text, i) => ({ text, ok: i === 0 })));
    return Object.assign(base, { opts: opts.map(o => o.text), correct: opts.findIndex(o => o.ok) });
  }
  if (raw.t === 'tf') return Object.assign(base, { opts: ['Benar', 'Salah'], correct: raw.a ? 0 : 1 });
  const items = shuffle(raw.o.map((text, i) => ({ text, i })));
  return Object.assign(base, { opts: items.map(o => o.text), correct: raw.o.map((_, s) => items.findIndex(o => o.i === s)) });
}
function withTime(q) { q.time = H.S.time + (q.type === 'order' ? 10 : 0); return q; }

function isRight(q, a) {
  if (q.type === 'order') return Array.isArray(a) && a.length === q.correct.length && a.every((v, i) => v === q.correct[i]);
  return a === q.correct;
}
function validAns(q, a) {
  if (q.type === 'order') {
    return Array.isArray(a) && a.length === q.opts.length && new Set(a).size === a.length && a.every(v => Number.isInteger(v) && v >= 0 && v < q.opts.length);
  }
  return Number.isInteger(a) && a >= 0 && a < q.opts.length;
}

const teamMembers = t => [...H.players.values()].filter(p => p.team === t);
function teamStats() {
  const o = {};
  for (const t of ['A', 'B']) {
    const m = teamMembers(t), sum = m.reduce((a, p) => a + p.score, 0);
    o[t] = { name: H.S.names[t], members: m.length, online: m.filter(p => p.online).length, sum, avg: m.length ? Math.round(sum / m.length) : 0 };
    o[t].score = H.S.scoring === 'sum' ? o[t].sum : o[t].avg;
  }
  return o;
}
function autoTeam() {
  const a = teamMembers('A').length, b = teamMembers('B').length;
  return a === b ? (rnd(2) ? 'A' : 'B') : (a < b ? 'A' : 'B');
}

function pubState() {
  const ts = teamStats(), live = H.phase === 'question' || H.phase === 'reveal';
  const ans = { A: 0, B: 0 }, elig = { A: 0, B: 0 };
  if (live) {
    for (const pid of H.eligible) { const p = H.players.get(pid); if (p) elig[p.team]++; }
    for (const pid of H.answers.keys()) { const p = H.players.get(pid); if (p) ans[p.team]++; }
  }
  return {
    t: 'state', gid: H.gid, phase: H.phase, code: H.code, mode: H.S.mode, scoring: H.S.scoring, names: H.S.names,
    total: H.qs.length, qi: H.qi,
    q: live && H.q ? { type: H.q.type, topic: H.q.topic, text: H.q.text, opts: H.q.opts, time: H.q.time } : null,
    remain: H.phase === 'question' ? Math.max(0, H.qEnd - Date.now()) : 0,
    teams: ts, ans, elig, rope: H.rope, ropeMax: ROPE_MAX, rev: H.rev, winner: H.winner,
    players: [...H.players.values()].map(p => ({ id: p.id, name: p.name, team: p.team, score: p.score, right: p.right, online: p.online }))
  };
}
function bcast() { if (H.hub) H.hub.broadcast(pubState()); }
function scheduleBcast() { if (H.bcT) return; H.bcT = setTimeout(() => { H.bcT = null; bcast(); }, 250); }

function save() {
  if (!H.code) return;
  store.set('duel-host', {
    code: H.code, at: Date.now(), S: H.S, phase: H.phase, qs: H.qs, qi: H.qi, rope: H.rope, nextId: H.nextId,
    players: [...H.players.values()].map(p => ({ pid: p.pid, id: p.id, name: p.name, team: p.team, score: p.score, right: p.right, streak: p.streak }))
  });
}

/* ---- pesan dari pemain ---- */
function hostOnMsg(pid, m) {
  let p = H.players.get(pid);
  if (p) { p.seen = Date.now(); if (!p.online) { p.online = true; uiPlayers(); scheduleBcast(); } }
  switch (m.t) {
    case 'hello': H.hub.send(pid, pubState()); break;
    case 'hb': break;
    case 'bye': if (p) { p.online = false; uiPlayers(); scheduleBcast(); maybeAllAnswered(); } break;
    case 'join': hostJoin(pid, m); break;
    case 'ans': hostAnswer(pid, m); break;
  }
}
function hostGone(pid) { const p = H.players.get(pid); if (p) { p.online = false; uiPlayers(); scheduleBcast(); maybeAllAnswered(); } }

function hostJoin(pid, m) {
  let p = H.players.get(pid);
  let name = cleanName(m.name) || 'Pemain';
  if (!p) {
    if (H.players.size >= 80) return H.hub.send(pid, { t: 'full' });
    const used = new Set([...H.players.values()].map(x => x.name.toLowerCase()));
    let n = name, i = 2; while (used.has(n.toLowerCase())) n = `${name} ${i++}`;
    p = { pid, id: H.nextId++, name: n, team: (m.team === 'A' || m.team === 'B') ? m.team : autoTeam(), score: 0, right: 0, streak: 0, online: true, seen: Date.now(), last: null };
    H.players.set(pid, p);
  } else { p.online = true; p.seen = Date.now(); }
  H.hub.send(pid, { t: 'welcome', me: p.id, team: p.team, name: p.name });
  H.hub.send(pid, pubState());
  if (H.phase === 'question' && H.answers.has(pid)) H.hub.send(pid, { t: 'ack', qi: H.qi, a: H.answers.get(pid).a });
  if (H.phase === 'reveal') H.hub.send(pid, Object.assign({ t: 'res' }, p.last && p.last.qi === H.qi ? p.last : { qi: H.qi, right: null, pts: 0, streak: p.streak, score: p.score }));
  scheduleBcast(); uiPlayers(); save();
}

function hostAnswer(pid, m) {
  const p = H.players.get(pid);
  if (!p || H.phase !== 'question' || m.qi !== H.qi || H.answers.has(pid)) return;
  if (Date.now() > H.qEnd + 700 || !validAns(H.q, m.a)) return;
  H.answers.set(pid, { a: m.a, t: Math.max(0, Date.now() - H.qStart) });
  H.hub.send(pid, { t: 'ack', qi: H.qi, a: m.a });
  uiLive(); scheduleBcast(); maybeAllAnswered();
}
function maybeAllAnswered() {
  if (H.phase !== 'question') return;
  const on = [...H.players.values()].filter(p => p.online);
  if (on.length && on.every(p => H.answers.has(p.pid))) setTimeout(hostReveal, 700);
}

/* ---- alur permainan ---- */
function hostStart() {
  const pool = poolFor(H.S.topics);
  if (!pool.length) return toast('Pilih minimal satu topik.');
  if (!teamMembers('A').length || !teamMembers('B').length) return toast('Setiap tim butuh minimal satu pemain.');
  H.qs = shuffle(pool).slice(0, Math.min(H.S.count, pool.length)).map(buildQ).map(withTime);
  for (const p of H.players.values()) { p.score = 0; p.right = 0; p.streak = 0; p.last = null; }
  H.qi = -1; H.rope = 0; H.prevRope = 0; H.rev = null; H.winner = null; H.gid++;
  store.set('duel-names', H.S.names);
  hostNext();
}
function hostNext() {
  H.qi++;
  if (H.qi >= H.qs.length) return hostFinish();
  H.q = H.qs[H.qi]; H.answers.clear();
  H.eligible = new Set([...H.players.values()].filter(p => p.online).map(p => p.pid));
  H.qStart = Date.now(); H.qEnd = H.qStart + H.q.time * 1000; H.phase = 'question'; H.rev = null;
  bcast(); renderHost(); startTicker(); save();
}
function startTicker() {
  clearInterval(H.ticker);
  H.ticker = setInterval(() => {
    const left = H.qEnd - Date.now();
    uiTimer(left);
    if (left > 0 && left <= 5000 && Math.ceil(left / 1000) !== H.lastTick) { H.lastTick = Math.ceil(left / 1000); sfx.tick(); }
    if (left <= 0) hostReveal();
  }, 200);
}
function hostReveal() {
  if (H.phase !== 'question') return;
  clearInterval(H.ticker);
  const q = H.q, T = q.time * 1000;
  const ts = { A: { n: 0, right: 0, none: 0, tsum: 0 }, B: { n: 0, right: 0, none: 0, tsum: 0 } };
  const involved = new Set(H.eligible); for (const pid of H.answers.keys()) involved.add(pid);
  for (const pid of involved) {
    const p = H.players.get(pid); if (!p) continue;
    const a = H.answers.get(pid), o = ts[p.team]; o.n++;
    let right = false, pts = 0;
    if (a) {
      right = isRight(q, a.a);
      if (right) {
        p.streak++; p.right++; o.right++; o.tsum += a.t;
        pts = 100 + Math.round(100 * Math.max(0, 1 - a.t / T)) + Math.min(p.streak - 1, 4) * 10;
        p.score += pts;
      } else p.streak = 0;
    } else { o.none++; p.streak = 0; }
    p.last = { qi: H.qi, right: a ? right : null, pts, streak: p.streak, score: p.score };
  }
  let delta = 0;
  H.prevRope = H.rope;
  if (H.S.mode === 'tug') {
    const acc = t => (ts[t].n ? ts[t].right / ts[t].n : 0);
    delta = Math.round((acc('A') - acc('B')) * 3);
    if (delta === 0 && ts.A.right > 0 && ts.B.right > 0) {
      const ta = ts.A.tsum / ts.A.right, tb = ts.B.tsum / ts.B.right;
      if (ta < tb - 300) delta = 1; else if (tb < ta - 300) delta = -1;
    }
    H.rope = Math.max(-ROPE_MAX, Math.min(ROPE_MAX, H.rope + delta));
  }
  const slim = t => ({ n: ts[t].n, right: ts[t].right, none: ts[t].none });
  H.rev = { correct: q.correct, x: q.x, ts: { A: slim('A'), B: slim('B') }, delta, prevRope: H.prevRope, tug: H.S.mode === 'tug' && Math.abs(H.rope) >= ROPE_MAX };
  H.phase = 'reveal';
  for (const p of H.players.values()) {
    H.hub.send(p.pid, Object.assign({ t: 'res' }, p.last && p.last.qi === H.qi ? p.last : { qi: H.qi, right: null, pts: 0, streak: p.streak, score: p.score }));
  }
  bcast(); renderHost(); save();
}
function hostAdvance() {
  if (H.phase === 'question') return hostReveal();
  if (H.phase === 'reveal') return (H.rev && H.rev.tug) ? hostFinish() : hostNext();
}
function computeWinner() {
  const ts = teamStats();
  if (H.S.mode === 'tug') return H.rope > 0 ? 'A' : H.rope < 0 ? 'B' : 'T';
  return ts.A.score > ts.B.score ? 'A' : ts.A.score < ts.B.score ? 'B' : 'T';
}
function hostFinish() {
  clearInterval(H.ticker);
  H.winner = computeWinner(); H.phase = H.winner === 'T' ? 'tie' : 'final';
  bcast(); renderHost(); save();
  if (H.winner !== 'T') sfx.win();
}
function hostSuddenDeath() {
  const used = new Set(H.qs.map(q => q.src));
  let pool = poolFor(H.S.topics).filter(q => !used.has(window.QUESTIONS.indexOf(q)));
  if (!pool.length) pool = window.QUESTIONS.filter(q => !used.has(window.QUESTIONS.indexOf(q)));
  if (!pool.length) return toast('Soal habis, seri dibiarkan.');
  H.qs.push(withTime(buildQ(shuffle(pool)[0])));
  hostNext();
}
function hostRematch() {
  clearInterval(H.ticker);
  for (const p of H.players.values()) { p.score = 0; p.right = 0; p.streak = 0; p.last = null; }
  H.qs = []; H.qi = -1; H.q = null; H.rope = 0; H.prevRope = 0; H.rev = null; H.winner = null; H.phase = 'lobby';
  bcast(); renderHost(); save();
}
function hostResume() {
  const from = H.resumeFrom; H.resumeFrom = null;
  if (from === 'question') H.qi--;
  hostNext();
}
function hostClose() {
  if (!confirm('Tutup ruangan? Semua pemain akan terputus.')) return;
  clearInterval(H.ticker); clearInterval(H.presT);
  if (H.hub) { H.hub.broadcast({ t: 'closed' }); setTimeout(() => H.hub.close(), 300); }
  store.del('duel-host');
  H.code = ''; H.hub = null; H.players.clear(); H.phase = 'lobby';
  history.replaceState(null, '', baseUrl());
  mountHome();
}

function presenceSweep() {
  let changed = false; const now = Date.now();
  for (const p of H.players.values()) if (p.online && now - p.seen > 16000) { p.online = false; changed = true; }
  if (changed) { uiPlayers(); scheduleBcast(); maybeAllAnswered(); }
}

async function createRoom(restore) {
  mount(`<div class="center"><div class="spin" aria-hidden="true"></div><p>Membuat ruangan…</p></div>`);
  const handlers = { onMsg: hostOnMsg, onGone: hostGone };
  let hub = null, code = '';
  for (let i = 0; i < 8 && !hub; i++) {
    code = restore ? restore.code : makeCode();
    try { hub = await hostHub(code, handlers); }
    catch (e) {
      if (e && e.type === 'unavailable-id') { await new Promise(r => setTimeout(r, restore ? 2500 : 50)); continue; }
      return hostError(e);
    }
  }
  if (!hub) return hostError({ type: 'unavailable-id' });
  H.hub = hub; H.code = code;
  if (restore) {
    H.S = Object.assign(H.S, restore.S); H.qs = restore.qs || []; H.qi = restore.qi; H.rope = restore.rope || 0; H.nextId = restore.nextId || 1;
    H.players = new Map((restore.players || []).map(p => [p.pid, Object.assign({}, p, { online: false, seen: 0, last: null })]));
    if (restore.phase === 'lobby') H.phase = 'lobby';
    else if (restore.phase === 'final' || restore.phase === 'tie') { H.phase = restore.phase; H.winner = computeWinner(); }
    else { H.phase = 'paused'; H.resumeFrom = restore.phase; H.q = H.qs[H.qi] || null; }
  }
  clearInterval(H.presT); H.presT = setInterval(presenceSweep, 3000);
  history.replaceState(null, '', baseUrl() + (LOCAL ? '?local=1' : ''));
  save(); renderHost();
}
function hostError(e) {
  const t = e && e.type;
  const msg = t === 'nolib' ? 'Pustaka PeerJS gagal dimuat.'
    : t === 'unavailable-id' ? 'Kode ruangan sedang dipakai. Coba lagi.'
    : 'Tidak dapat terhubung ke server perantara PeerJS. Periksa koneksi internet, lalu coba lagi.';
  mount(`<div class="center"><h2>Gagal membuat ruangan</h2><p class="muted" style="max-width:32em">${esc(msg)}</p>
    <p class="muted" style="max-width:32em">Jaringan kampus yang memblokir WebRTC juga bisa menyebabkan ini. Untuk uji coba tanpa internet, buka halaman ini dengan <code>?local=1</code> di beberapa tab.</p>
    <button class="btn primary" data-act="home">Kembali</button></div>`);
}

/* ───────────────────────── tampilan host ───────────────────────── */
function renderHost() {
  switch (H.phase) {
    case 'lobby': if (H.view !== 'lobby') mountLobby(); else uiLobby(); break;
    case 'question': mountQuestion(); break;
    case 'reveal': mountReveal(); break;
    case 'final': case 'tie': mountFinal(); break;
    case 'paused': mountPaused(); break;
  }
}
const typeLabel = q => ({ mcq: 'Pilihan ganda', tf: 'Benar / Salah', order: 'Susun urutan' }[q.type]);
const scoreLabel = () => (H.S.scoring === 'sum' ? 'total skor tim' : 'skor rata-rata / anggota');
const modeLabel = () => (H.S.mode === 'tug' ? 'Tarik Tambang' : 'Duel Kuis');

function renderQR(url) {
  const el = $('#qr'); if (!el) return;
  try {
    const qr = qrcode(0, 'M'); qr.addData(url); qr.make();
    el.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 3, scalable: true, alt: 'QR untuk bergabung' });
  } catch { el.textContent = 'QR tidak tersedia'; }
}

function mountLobby() {
  H.view = 'lobby';
  const url = joinUrl(H.code), S = H.S;
  const opt = (arr, cur, fmt = v => v) => arr.map(v => `<option value="${v}" ${v === cur ? 'selected' : ''}>${fmt(v)}</option>`).join('');
  mount(`<div class="host">
    <div class="bar"><span class="brand">Duel Enzim</span><span class="pill">Ruangan <b>${H.code}</b></span>${LOCAL ? '<span class="pill">mode lokal</span>' : ''}
      <button class="icon-btn" id="muteBtn" data-act="mute"></button><button class="icon-btn" data-act="closeRoom">Tutup ruangan</button></div>
    <div class="wrap"><div class="lobby-grid">
      <section class="card" style="text-align:center">
        <p class="eyebrow">Kode ruangan</p><div class="code" aria-label="${H.code.split('').join(' ')}">${H.code}</div>
        <div class="qr" id="qr"></div>
        <p class="muted" style="margin-bottom:8px">Pindai QR, atau buka tautan ini di ponsel:</p>
        <div class="urlrow"><input type="text" readonly id="joinUrl" value="${esc(url)}" aria-label="Tautan bergabung"><button class="btn sm" data-act="copyUrl">Salin</button></div>
      </section>
      <section class="teams">${['A', 'B'].map(t => `
        <div class="team ${tcls(t)}"><header><span class="tbadge">${t}</span>
          <input type="text" maxlength="18" data-set="name${t}" value="${esc(S.names[t])}" aria-label="Nama tim ${t}"><span class="count" id="cnt${t}">0</span></header>
          <div class="chips" id="roster${t}"></div></div>`).join('')}</section>
      <section class="card settings">
        <div class="set-grid">
          <div><h3 style="margin-bottom:8px">Mode permainan</h3><div class="modes" role="radiogroup" aria-label="Mode permainan">
            <button class="mode" role="radio" data-act="mode" data-v="duel" aria-checked="${S.mode === 'duel'}"><b>Duel Kuis</b><span>Cepat dan benar = poin besar. Tim dengan skor tertinggi menang.</span></button>
            <button class="mode" role="radio" data-act="mode" data-v="tug" aria-checked="${S.mode === 'tug'}"><b>Tarik Tambang</b><span>Tiap jawaban benar menarik tali ke sisi timmu. Tarik sampai ujung!</span></button>
          </div></div>
          <div><h3 style="margin-bottom:8px">Topik</h3><div class="checks">${TOPIC_KEYS.map(k => `
            <label><input type="checkbox" data-set="topic" data-v="${k}" ${S.topics.includes(k) ? 'checked' : ''}><span>${esc(window.TOPICS[k].label)} <span class="muted">(${poolFor([k]).length})</span></span></label>`).join('')}</div></div>
          <div style="display:grid;gap:12px;align-content:start">
            <label class="fld">Jumlah soal<select data-set="count">${opt([10, 15, 20, 30], S.count, v => v + ' soal')}</select></label>
            <label class="fld">Waktu per soal<select data-set="time">${opt([15, 20, 30, 45], S.time, v => v + ' detik')}</select></label>
            <label class="fld" id="scoringFld">Skor tim (Duel Kuis)<select data-set="scoring">
              <option value="avg" ${S.scoring === 'avg' ? 'selected' : ''}>Rata-rata per anggota (adil bila jumlah beda)</option>
              <option value="sum" ${S.scoring === 'sum' ? 'selected' : ''}>Total semua anggota</option></select></label>
          </div>
        </div>
        <p class="muted" id="poolInfo"></p>
      </section>
    </div></div>
    <div class="startbar"><span id="startHint" class="muted"></span><button class="btn primary lg" id="startBtn" data-act="start" disabled>Mulai permainan</button></div>
  </div>`);
  renderQR(url); syncMute(); uiLobby();
}
function uiLobby() {
  for (const t of ['A', 'B']) {
    const m = teamMembers(t), el = $('#roster' + t); if (!el) return;
    el.innerHTML = m.length
      ? m.map(p => `<button class="chip ${p.online ? '' : 'off'}" data-act="move" data-pid="${esc(p.pid)}" title="Ketuk untuk pindahkan ke tim lain">${esc(p.name)}</button>`).join('')
      : '<span class="empty">Belum ada pemain…</span>';
    $('#cnt' + t).textContent = m.length;
  }
  const pool = poolFor(H.S.topics).length, n = Math.min(H.S.count, pool);
  $('#poolInfo').textContent = `Tersedia ${pool} soal dari topik terpilih — permainan memakai ${n} soal. Soal urutan otomatis mendapat +10 detik.`;
  $('#scoringFld').hidden = H.S.mode === 'tug';
  $$('.mode').forEach(b => b.setAttribute('aria-checked', String(b.dataset.v === H.S.mode)));
  const ok = teamMembers('A').length > 0 && teamMembers('B').length > 0 && pool > 0;
  $('#startBtn').disabled = !ok;
  $('#startHint').textContent = ok ? 'Siap! Ketuk nama pemain untuk memindahkan tim.' : 'Menunggu minimal 1 pemain di setiap tim…';
}
function uiPlayers() { if (H.phase === 'lobby' && H.view === 'lobby') uiLobby(); else if (H.phase === 'question') uiLive(); }

function hostOptsHTML(q, reveal) {
  if (q.type === 'order') {
    if (reveal) return `<ol class="ord ok" aria-label="Urutan benar">${q.correct.map((si, n) => `<li><span class="badge">${n + 1}</span><span>${esc(q.opts[si])}</span></li>`).join('')}</ol>`;
    return `<ol class="ord">${q.opts.map((t, i) => `<li><span class="badge">${SHAPES[i % 4]}</span><span>${esc(t)}</span></li>`).join('')}</ol>
      <p class="muted hint">Pemain mengetuk item di ponsel sesuai urutan yang benar (pertama → terakhir).</p>`;
  }
  const badge = i => (q.type === 'tf' ? (i === 0 ? '✓' : '✗') : SHAPES[i]);
  return `<div class="opts">${q.opts.map((t, i) => `<div class="opt ${reveal ? (i === q.correct ? 'ok' : 'dim') : ''}">
    <span class="badge">${reveal && i === q.correct ? '✓' : badge(i)}</span><span>${esc(t)}</span></div>`).join('')}</div>`;
}
function tcardHTML(t, ts, o = {}) {
  const x = ts[t];
  return `<div class="tcard ${tcls(t)} ${o.lead ? 'lead' : ''}"><div class="nm"><span class="tbadge">${t}</span>${esc(x.name)}</div>
    <div class="pts">${x.score}</div><div class="sub">${scoreLabel()} · ${x.members} pemain</div>
    ${o.elig != null ? `<div class="prog" aria-hidden="true"><i style="width:${o.elig ? Math.round(o.ans / o.elig * 100) : 0}%"></i></div><div class="sub">Sudah menjawab ${o.ans}/${o.elig}</div>` : ''}
    ${o.res ? `<div class="res-line">${o.res}</div>` : ''}</div>`;
}
function ropeHTML(names, rope, id = 'knot', labelRope = rope) {
  const pos = 50 - rope / ROPE_MAX * 42;
  return `<div class="rope" role="img" aria-label="Posisi tali: ${rope === 0 ? 'di tengah' : rope > 0 ? 'condong ke ' + esc(names.A) : 'condong ke ' + esc(names.B)}">
    <div class="rope-names"><span class="ta">◀ ${esc(names.A)}</span><span class="tb">${esc(names.B)} ▶</span></div>
    <div class="rope-track"><i class="zone ta"></i><i class="zone tb"></i><i class="mid"></i><i class="goal l"></i><i class="goal r"></i><b class="knot" id="${id}" style="left:${pos}%"></b></div>
    <div class="rope-scale"><span>MENANG</span><span>${labelRope === 0 ? 'seimbang' : Math.abs(labelRope) + ' langkah dari tengah'}</span><span>MENANG</span></div></div>`;
}
function hostBar(extra) {
  const q = H.q;
  return `<div class="bar"><span class="brand">Duel Enzim</span><span class="pill">Soal <b>${H.qi + 1}</b>/${H.qs.length}</span>
    <span class="pill">${esc(window.TOPICS[q.topic].label)}</span><span class="pill">${modeLabel()}</span>${extra}</div>`;
}

function mountQuestion() {
  H.view = 'q' + H.qi; H.lastTick = 0;
  const q = H.q;
  mount(`<div class="host">${hostBar(`<div class="timer" aria-hidden="true"><i id="tbar"></i></div><span class="tnum" id="tnum">${q.time}</span>`)}
    <div class="wrap"><div class="play-grid">
      <section class="card qcard"><p class="eyebrow">${typeLabel(q)}</p><h2 class="qtext">${esc(q.text)}</h2>${hostOptsHTML(q, false)}</section>
      <aside class="side" id="side"></aside></div></div>
    <div class="ctl"><span class="muted grow" id="ansCount"></span><button class="btn" data-act="advance">Buka jawaban <kbd>↵</kbd></button></div></div>`);
  uiLive(); uiTimer(H.qEnd - Date.now());
}
function uiLive() {
  const side = $('#side'); if (!side || H.phase !== 'question') return;
  const s = pubState(), ts = s.teams;
  side.innerHTML = (H.S.mode === 'tug' ? `<div class="card">${ropeHTML(H.S.names, H.rope)}</div>` : '')
    + tcardHTML('A', ts, { ans: s.ans.A, elig: s.elig.A }) + tcardHTML('B', ts, { ans: s.ans.B, elig: s.elig.B });
  const c = $('#ansCount'); if (c) c.textContent = `${s.ans.A + s.ans.B} dari ${s.elig.A + s.elig.B} pemain sudah menjawab`;
}
function uiTimer(left) {
  const bar = $('#tbar'), num = $('#tnum'); if (!bar) return;
  const f = Math.max(0, left) / (H.q.time * 1000);
  bar.style.transform = `scaleX(${f})`; bar.classList.toggle('low', f < .25);
  num.textContent = Math.ceil(Math.max(0, left) / 1000);
}

function mountReveal() {
  H.view = 'r' + H.qi;
  const q = H.q, r = H.rev, ts = teamStats();
  const line = t => `${r.ts[t].right}/${r.ts[t].n} benar${r.ts[t].none ? ` · ${r.ts[t].none} tak menjawab` : ''}`;
  const lead = H.S.mode === 'tug' ? (H.rope > 0 ? 'A' : H.rope < 0 ? 'B' : '') : (ts.A.score > ts.B.score ? 'A' : ts.A.score < ts.B.score ? 'B' : '');
  const last = H.qi + 1 >= H.qs.length || r.tug;
  const deltaTxt = H.S.mode === 'tug'
    ? (r.delta === 0 ? 'Tali tidak bergerak.' : `Tali bergerak ${Math.abs(r.delta)} langkah ke ${esc(H.S.names[r.delta > 0 ? 'A' : 'B'])}.`) + (r.tug ? ' Tali sudah mencapai ujung!' : '') : '';
  mount(`<div class="host">${hostBar('<span class="pill">Pembahasan</span>')}
    <div class="wrap"><div class="play-grid">
      <section class="card qcard"><p class="eyebrow">${typeLabel(q)}</p><h2 class="qtext">${esc(q.text)}</h2>${hostOptsHTML(q, true)}
        <div class="explain"><span class="eyebrow">Pembahasan</span>${esc(r.x)}</div></section>
      <aside class="side">${H.S.mode === 'tug' ? `<div class="card">${ropeHTML(H.S.names, H.prevRope, 'knot', H.rope)}<p style="margin-top:10px;font-weight:650">${deltaTxt}</p></div>` : ''}
        ${tcardHTML('A', ts, { lead: lead === 'A', res: line('A') })}${tcardHTML('B', ts, { lead: lead === 'B', res: line('B') })}
        ${topPlayersHTML(3)}</aside></div></div>
    <div class="ctl"><span class="muted grow">Diskusikan pembahasan, lalu lanjutkan.</span>
      <button class="btn primary" data-act="advance">${last ? 'Lihat hasil akhir' : 'Soal berikutnya'} <kbd>↵</kbd></button></div></div>`);
  if (H.S.mode === 'tug') requestAnimationFrame(() => requestAnimationFrame(() => { const k = $('#knot'); if (k) k.style.left = (50 - H.rope / ROPE_MAX * 42) + '%'; }));
}
function topPlayersHTML(n) {
  const top = [...H.players.values()].sort((a, b) => b.score - a.score).slice(0, n).filter(p => p.score > 0);
  if (!top.length) return '';
  return `<div class="card"><p class="eyebrow" style="margin-bottom:6px">Pemain teratas</p>${top.map((p, i) => `<div class="row" style="justify-content:space-between;padding:3px 0"><span><span class="tbadge ${tcls(p.team)}">${p.team}</span> ${esc(p.name)}</span><b style="font-family:var(--mono)">${p.score}</b></div>`).join('')}</div>`;
}

function boardHTML(players, meId) {
  const rows = [...players].sort((a, b) => b.score - a.score).slice(0, 10);
  return `<table class="board"><thead><tr><th>#</th><th>Pemain</th><th>Tim</th><th style="text-align:right">Benar</th><th style="text-align:right">Skor</th></tr></thead><tbody>
    ${rows.map((p, i) => `<tr class="${p.id === meId ? 'me' : ''}"><td class="num">${i + 1}</td><td>${esc(p.name)}</td><td><span class="tbadge ${tcls(p.team)}">${p.team}</span></td><td class="num">${p.right}</td><td class="num">${p.score}</td></tr>`).join('')}</tbody></table>`;
}
function mountFinal() {
  H.view = 'final';
  const ts = teamStats(), w = H.winner, tie = w === 'T';
  const head = tie ? 'Seri!' : `${esc(H.S.names[w])} menang!`;
  const sub = H.S.mode === 'tug'
    ? (tie ? 'Tali berhenti tepat di tengah.' : `Tali berakhir ${Math.abs(H.rope)} langkah di sisi ${esc(H.S.names[w])}.`)
    : (tie ? 'Skor kedua tim sama persis.' : `Skor ${H.S.scoring === 'sum' ? 'total' : 'rata-rata per anggota'}: ${ts[w].score} poin.`);
  mount(`<div class="host"><div class="bar"><span class="brand">Duel Enzim</span><span class="pill">${modeLabel()}</span><button class="icon-btn" id="muteBtn" data-act="mute"></button></div>
    <div class="final ${tie ? '' : tcls(w)}"><p class="eyebrow">${tie ? 'Hasil sementara' : 'Hasil akhir'}</p><h1>${head}</h1><p style="font-size:1.2rem">${sub}</p>
      <div class="scores">${tcardHTML('A', ts, { lead: w === 'A' })}${tcardHTML('B', ts, { lead: w === 'B' })}</div>
      ${boardHTML([...H.players.values()], -1)}
      <div class="row" style="justify-content:center">
        ${H.phase === 'tie' ? '<button class="btn primary lg" data-act="sudden">Soal penentu</button><button class="btn lg" data-act="endTie">Akhiri sebagai seri</button>'
              : '<button class="btn primary lg" data-act="rematch">Main lagi (pemain tetap)</button><button class="btn lg" data-act="closeRoom">Tutup ruangan</button>'}
      </div></div></div>`);
  syncMute();
}
function mountPaused() {
  H.view = 'paused';
  mount(`<div class="host"><div class="bar"><span class="brand">Duel Enzim</span><span class="pill">Ruangan <b>${H.code}</b></span></div>
    <div class="center"><h2>Sesi dipulihkan</h2><p class="muted" style="max-width:32em">Halaman dimuat ulang saat permainan berjalan. Pemain akan tersambung kembali otomatis (${H.players.size} pemain tercatat). Skor dipertahankan.</p>
    <button class="btn primary lg" data-act="resume">Lanjutkan permainan</button><button class="btn" data-act="closeRoom">Tutup ruangan</button></div></div>`);
}

/* ───────────────────────── pemain ───────────────────────── */
const P = { code: '', pid: '', link: null, state: null, joined: false, me: 0, team: '', name: '', pref: 'auto', viewKey: '', endAt: 0, answered: false, myAns: null, res: null, ord: [], closed: false, down: false };

function playerStart(code) {
  P.code = code; P.pid = sstore.get('pid:' + code) || rid(); sstore.set('pid:' + code, P.pid);
  history.replaceState(null, '', `${baseUrl()}?room=${code}${LOCAL ? '&local=1' : ''}`);
  mount(`<div class="center"><div class="spin" aria-hidden="true"></div><p>Menyambung ke ruangan <b>${esc(code)}</b>…</p></div>`);
  P.link = playerLink(code, P.pid, {
    onOpen() { P.down = false; hideBanner(); const prof = sstore.get('prof:' + code); if (prof) P.link.send({ t: 'join', name: prof.name, team: prof.team }); else P.link.send({ t: 'hello' }); },
    onMsg: playerOnMsg,
    onClose() { P.down = true; showBanner('Koneksi terputus — mencoba menyambung ulang…'); },
    onFail(why) { playerFail(why); }
  });
  setInterval(() => { if (P.link && P.joined) P.link.send({ t: 'hb' }); }, 4000);
}
function playerFail(why) {
  const msg = why === 'not-found' ? 'Ruangan tidak ditemukan. Periksa kode, atau pastikan host sudah membuat ruangan.'
    : why === 'nolib' ? 'Pustaka PeerJS gagal dimuat.' : 'Tidak dapat terhubung ke server perantara. Periksa koneksi internet Anda.';
  mount(`<div class="center"><h2>Gagal bergabung</h2><p class="muted" style="max-width:30em">${esc(msg)}</p><button class="btn primary" data-act="home">Kembali</button></div>`);
}
function showBanner(t) { let b = $('#banner'); if (!b) { b = document.createElement('div'); b.id = 'banner'; b.className = 'banner'; b.setAttribute('role', 'status'); document.body.prepend(b); } b.textContent = t; }
function hideBanner() { const b = $('#banner'); if (b) b.remove(); }

function playerOnMsg(m) {
  if (!m || typeof m !== 'object') return;
  switch (m.t) {
    case 'state': P.state = m; if (m.phase === 'question') P.endAt = Date.now() + m.remain; playerRender(); break;
    case 'welcome': P.joined = true; P.me = m.me; P.team = m.team; P.name = m.name; sstore.set('prof:' + P.code, { name: m.name, team: m.team }); store.set('duel-name', m.name); break;
    case 'ack': if (P.state && m.qi === P.state.qi) { P.answered = true; P.myAns = m.a; lockUI(); } break;
    case 'res': P.res = m; if (P.state && P.state.phase === 'reveal') playerRender(); break;
    case 'team': P.team = m.team; playerRender(); break;
    case 'full': toast('Ruangan penuh.'); break;
    case 'closed': P.closed = true; P.link.close(); mount(`<div class="center"><h2>Ruangan ditutup</h2><p class="muted">Host mengakhiri sesi ini.</p><button class="btn primary" data-act="home">Kembali</button></div>`); break;
  }
}

function plShell(inner, bar = '') {
  const s = P.state, name = s ? s.names[P.team] : '';
  return `<div class="pl"><div class="bar"><span class="brand">Duel Enzim</span>${P.team ? `<span class="pill ${tcls(P.team)}"><span class="tbadge">${P.team}</span> ${esc(name || '')}</span>` : ''}${bar}</div>${inner}</div>`;
}
function playerRender() {
  const s = P.state; if (!s || P.closed) return;
  let key;
  if (!P.joined) key = 'join';
  else if (s.phase === 'lobby') key = 'wait';
  else if (s.phase === 'question') key = 'q' + s.gid + '.' + s.qi;
  else if (s.phase === 'reveal') key = 'r' + s.gid + '.' + s.qi + ':' + (P.res && P.res.qi === s.qi ? 'y' : 'n');
  else if (s.phase === 'final' || s.phase === 'tie') key = 'f' + s.phase;
  else key = 'pause';
  const same = key === P.viewKey;
  P.viewKey = key;
  if (key === 'join') return same ? updateJoin() : mountJoin();
  if (key === 'wait') return mountWait();
  if (key[0] === 'q' && key !== 'pause') {
    if (same) return;
    P.answered = false; P.myAns = null; P.ord = []; return mountPQuestion();
  }
  if (key[0] === 'r') return mountPReveal();
  if (key[0] === 'f') return mountPFinal();
  mount(plShell(`<div class="wrap"><div class="center"><div class="spin" aria-hidden="true"></div><p>Host menjeda permainan…</p></div></div>`));
}

function teamPickHTML() {
  const s = P.state;
  const btn = (v, label, sub, cls) => `<button type="button" class="pbtn ${cls}" role="radio" data-act="pickTeam" data-v="${v}" aria-checked="${P.pref === v}"><span>${label}</span><span class="muted" style="font-size:.85rem">${sub}</span></button>`;
  return btn('auto', 'Acak (seimbang)', 'rekomendasi', '') + btn('A', `<span class="tbadge ta" style="background:var(--blue)">A</span> ${esc(s.names.A)}`, `${s.teams.A.members} pemain`, 'ta') + btn('B', `<span class="tbadge tb" style="background:var(--orange)">B</span> ${esc(s.names.B)}`, `${s.teams.B.members} pemain`, 'tb');
}
function mountJoin() {
  const s = P.state;
  mount(plShell(`<form class="wrap" id="joinForm" autocomplete="off"><div><p class="eyebrow">Ruangan ${esc(P.code)}</p><h2 style="margin-top:6px">Gabung ke permainan</h2></div>
    <label class="fld">Nama panggilan<input type="text" id="nameIn" maxlength="16" required placeholder="mis. Rani" value="${esc(store.get('duel-name', ''))}" autocomplete="nickname"></label>
    <div class="fld"><span>Pilih tim</span><div class="teampick" id="teamPick" role="radiogroup" aria-label="Pilih tim">${teamPickHTML()}</div></div>
    <button class="btn primary lg" type="submit">Masuk</button>
    <p class="muted" id="joinNote">${s.phase !== 'lobby' ? 'Permainan sedang berjalan — kamu ikut mulai dari soal berikutnya.' : ''}</p></form>`));
}
function updateJoin() { const el = $('#teamPick'); if (el && P.state) el.innerHTML = teamPickHTML(); }

function mountWait() {
  const s = P.state, t = P.team, mates = s.players.filter(p => p.team === t);
  mount(plShell(`<div class="wrap"><div class="card ${tcls(t)}" style="border:2px solid var(--tc);text-align:center;display:grid;gap:8px">
      <p class="eyebrow" style="color:var(--tc)">Kamu bergabung di</p><h2 style="color:var(--tc);font-size:clamp(1.8rem,8vw,2.6rem)">${esc(s.names[t])}</h2>
      <p class="muted">Halo, <b>${esc(P.name)}</b>!</p></div>
    <div class="card"><p class="eyebrow" style="margin-bottom:8px">Teman satu tim (${mates.length})</p><div class="chips">${mates.map(p => `<span class="chip ${tcls(t)} ${p.id === P.me ? '' : ''}" style="cursor:default">${esc(p.name)}${p.id === P.me ? ' (kamu)' : ''}</span>`).join('')}</div></div>
    <div class="status"><span class="spin" style="display:inline-block;width:18px;height:18px;border-width:3px;vertical-align:-3px;margin-right:8px"></span>Menunggu host memulai…</div></div>`));
}

function mountPQuestion() {
  const s = P.state, q = s.q;
  const body = q.type === 'order'
    ? `<div class="pbtns" id="ordList">${q.opts.map((t, i) => `<button class="pbtn" data-act="ordPick" data-i="${i}"><span class="num"></span><span>${esc(t)}</span></button>`).join('')}</div>
       <div class="row"><button class="btn" data-act="ordReset" style="flex:1">Ulangi</button><button class="btn primary" data-act="ordSend" id="ordSend" style="flex:2" disabled>Kunci jawaban</button></div>`
    : `<div class="pbtns">${q.opts.map((t, i) => `<button class="pbtn" data-act="ans" data-i="${i}"><span class="badge">${q.type === 'tf' ? (i === 0 ? '✓' : '✗') : SHAPES[i]}</span><span>${esc(t)}</span></button>`).join('')}</div>`;
  mount(plShell(`<div class="wrap"><div><p class="eyebrow">${typeLabel(q)}${q.type === 'order' ? ' · ketuk berurutan' : ''}</p><h2 class="qtext">${esc(q.text)}</h2></div>${body}<div class="status" id="pstatus" hidden></div></div>`,
    `<span class="pill">Soal <b>${s.qi + 1}</b>/${s.total}</span><div class="timer" aria-hidden="true"><i id="tbar"></i></div><span class="tnum" id="tnum">${q.time}</span>`));
  if (P.answered) lockUI();
}
function pStatus(t) { const el = $('#pstatus'); if (el) { el.hidden = !t; el.textContent = t || ''; } }
function lockUI() {
  const s = P.state; if (!s || !s.q || $('#tbar') == null) return;
  $$('.pbtn').forEach(b => { b.disabled = true; });
  $$('#ordSend,[data-act=ordReset]').forEach(b => { b.disabled = true; });
  if (s.q.type === 'order' && Array.isArray(P.myAns)) {
    $$('#ordList .pbtn').forEach(b => { const n = P.myAns.indexOf(+b.dataset.i); b.classList.toggle('sel', n >= 0); b.querySelector('.num').textContent = n >= 0 ? n + 1 : ''; });
  } else if (Number.isInteger(P.myAns)) {
    const b = $(`.pbtn[data-i="${P.myAns}"]`); if (b) b.classList.add('sel');
  }
  pStatus('Jawaban terkunci ✓ — menunggu pemain lain…');
}
function ordRefresh() {
  $$('#ordList .pbtn').forEach(b => { const n = P.ord.indexOf(+b.dataset.i); b.classList.toggle('sel', n >= 0); b.querySelector('.num').textContent = n >= 0 ? n + 1 : ''; });
  const send = $('#ordSend'); if (send) send.disabled = P.ord.length !== P.state.q.opts.length;
}
function sendAnswer(a) {
  if (P.answered || !P.state || P.state.phase !== 'question') return;
  P.answered = true; P.myAns = a; lockUI();
  P.link.send({ t: 'ans', qi: P.state.qi, a });
  if (navigator.vibrate) navigator.vibrate(30);
}
function playerTick() {
  const s = P.state; if (!s || s.phase !== 'question' || !s.q) return;
  const bar = $('#tbar'), num = $('#tnum'); if (!bar) return;
  const left = P.endAt - Date.now(), f = Math.max(0, left) / (s.q.time * 1000);
  bar.style.transform = `scaleX(${f})`; bar.classList.toggle('low', f < .25);
  num.textContent = Math.ceil(Math.max(0, left) / 1000);
  if (left <= 0 && !P.answered) { $$('.pbtn').forEach(b => { b.disabled = true; }); pStatus('Waktu habis — menunggu pembahasan…'); }
}
setInterval(playerTick, 200);

function mountPReveal() {
  const s = P.state, q = s.q, r = s.rev, res = P.res && P.res.qi === s.qi ? P.res : null;
  const right = res ? res.right : null;
  if (res && !mountPReveal.done[s.gid + '.' + s.qi]) { mountPReveal.done[s.gid + '.' + s.qi] = 1; if (right) { sfx.ok(); if (navigator.vibrate) navigator.vibrate([40, 40, 40]); } else if (right === false) sfx.bad(); }
  const correctTxt = q.type === 'order' ? `<ol style="margin:6px 0 0;padding-left:1.2em;text-align:left">${r.correct.map(i => `<li>${esc(q.opts[i])}</li>`).join('')}</ol>` : `<b>${esc(q.opts[r.correct])}</b>`;
  const verdict = right === true ? `<div class="verdict ok"><div class="big">✓ Benar!</div><div>+${res.pts} poin${res.streak > 1 ? ` · beruntun ${res.streak}×` : ''}</div></div>`
    : right === false ? `<div class="verdict no"><div class="big">✗ Kurang tepat</div><div>Jawaban benar ada di bawah</div></div>`
    : `<div class="verdict none"><div class="big">Tidak menjawab</div><div>Tetap semangat!</div></div>`;
  const ts = s.teams;
  mount(plShell(`<div class="wrap">${verdict}
    <div class="card"><p class="eyebrow" style="margin-bottom:4px">Jawaban benar</p>${correctTxt}<div class="explain" style="margin-top:12px;font-size:1rem"><span class="eyebrow">Pembahasan</span>${esc(r.x)}</div></div>
    ${s.mode === 'tug' ? `<div class="card">${ropeHTML(s.names, s.rope)}</div>` : ''}
    <div class="mini-teams">${['A', 'B'].map(t => `<div class="tcard ${tcls(t)}"><div class="nm"><span class="tbadge">${t}</span>${esc(ts[t].name)}</div><div class="pts">${ts[t].score}</div><div class="sub">${r.ts[t].right}/${r.ts[t].n} benar</div></div>`).join('')}</div>
    <div class="status">Skor kamu: <b>${res ? res.score : '—'}</b> · menunggu soal berikutnya…</div></div>`,
    `<span class="pill">Soal <b>${s.qi + 1}</b>/${s.total}</span>`));
}
mountPReveal.done = {};

function mountPFinal() {
  const s = P.state, w = s.winner, mine = w === P.team, tie = w === 'T';
  const me = s.players.find(p => p.id === P.me);
  const rank = [...s.players].sort((a, b) => b.score - a.score).findIndex(p => p.id === P.me) + 1;
  if (mountPFinal.done !== s.gid && !tie && mine) sfx.win(); mountPFinal.done = s.gid;
  mount(plShell(`<div class="wrap"><div class="verdict ${tie ? 'none' : mine ? 'ok' : 'no'}"><div class="big">${tie ? 'Seri!' : mine ? 'Timmu menang! 🎉' : 'Tim lawan menang'}</div>
      <div>${tie ? 'Skor sama kuat.' : esc(s.names[w]) + ' keluar sebagai pemenang.'}</div></div>
    <div class="mini-teams">${['A', 'B'].map(t => `<div class="tcard ${tcls(t)} ${w === t ? 'lead' : ''}"><div class="nm"><span class="tbadge">${t}</span>${esc(s.teams[t].name)}</div><div class="pts">${s.mode === 'tug' ? s.teams[t].score : s.teams[t].score}</div><div class="sub">${s.mode === 'tug' ? 'poin tim' : scoreLabel()}</div></div>`).join('')}</div>
    <div class="card"><p class="eyebrow">Hasil kamu</p><p style="font-size:1.3rem;font-weight:750;margin-top:4px">${me ? me.score : 0} poin · peringkat ${rank || '—'} · ${me ? me.right : 0} benar</p></div>
    ${boardHTML(s.players, P.me)}
    <p class="muted" style="text-align:center">Tetap di halaman ini jika host memulai ronde baru.</p></div>`));
}

/* ───────────────────────── beranda ───────────────────────── */
function mountHome() {
  H.view = ''; P.viewKey = '';
  const saved = store.get('duel-host', null);
  const resumable = saved && Date.now() - saved.at < 8 * 3600e3 && saved.phase !== undefined;
  mount(`<main class="home">
    <div><p class="eyebrow">Kuliah Biokimia · Universitas Surabaya 2026</p><h1>Duel Enzim</h1></div>
    <p class="lead">Kuis dan game dua grup secara <b>real-time</b> tentang pencernaan dan metabolisme protein — dari pepsin di lambung sampai siklus urea di hati.</p>
    <div class="vs"><span class="tbadge ta">Tim Pepsin</span><b>VS</b><span class="tbadge tb">Tim Tripsin</span></div>
    <div class="cards">
      <section class="card"><h2>Gabung sebagai pemain</h2><p>Masukkan kode 4 karakter yang tampil di layar dosen.</p>
        <form id="codeForm" class="row" autocomplete="off"><input class="code-in" id="codeIn" maxlength="4" inputmode="text" autocapitalize="characters" spellcheck="false" placeholder="KODE" aria-label="Kode ruangan" required><button class="btn primary lg" type="submit" style="flex:1 1 100%">Gabung</button></form></section>
      <section class="card"><h2>Buat ruangan (host)</h2><p>Untuk dosen atau moderator. Tampilkan layar ini ke kelas melalui proyektor.</p>
        <div class="row"><button class="btn primary lg" data-act="createRoom">Buat ruangan baru</button>
        ${resumable ? `<button class="btn lg" data-act="restoreRoom">Lanjutkan sesi ${esc(saved.code)}</button>` : ''}</div></section>
    </div>
    <details class="how"><summary>Cara bermain</summary><ul>
      <li><b>Host</b> membuat ruangan dan menampilkannya di proyektor. Pemain memindai QR atau memasukkan kode di ponsel.</li>
      <li>Pemain memilih satu dari dua tim. Soal tampil di layar host dan di ponsel; jawab secepat dan setepat mungkin.</li>
      <li><b>Duel Kuis</b>: jawaban benar + cepat = poin lebih besar, beruntun memberi bonus. <b>Tarik Tambang</b>: tiap ronde, tim dengan persentase benar lebih tinggi menarik tali ke sisinya.</li>
      <li>Ada soal pilihan ganda, benar/salah, dan <b>susun urutan</b> (mis. kaskade aktivasi enzim).</li>
    </ul></details>
    <p class="foot">Materi: Pencernaan dan Metabolisme Protein — Biokimia, Universitas Surabaya. Koneksi antarperangkat memakai WebRTC (PeerJS).</p>
  </main>`);
}

/* ───────────────────────── event global ───────────────────────── */
const actions = {
  home() { if (P.link) { P.link.close(); P.link = null; } P.state = null; P.joined = false; history.replaceState(null, '', baseUrl() + (LOCAL ? '?local=1' : '')); mountHome(); },
  createRoom() { createRoom(); },
  restoreRoom() { const s = store.get('duel-host', null); if (s) createRoom(s); },
  mute() { muted = !muted; store.set('duel-muted', muted); syncMute(); },
  copyUrl() { const i = $('#joinUrl'); if (!i) return; i.select(); (navigator.clipboard ? navigator.clipboard.writeText(i.value) : Promise.reject()).then(() => toast('Tautan disalin'), () => { document.execCommand && document.execCommand('copy'); toast('Tautan disalin'); }); },
  mode(b) { H.S.mode = b.dataset.v; uiLobby(); save(); },
  move(b) { const p = H.players.get(b.dataset.pid); if (!p) return; p.team = p.team === 'A' ? 'B' : 'A'; H.hub.send(p.pid, { t: 'team', team: p.team }); uiLobby(); bcast(); save(); },
  start() { hostStart(); },
  advance() { hostAdvance(); },
  sudden() { hostSuddenDeath(); },
  endTie() { H.phase = 'final'; H.winner = 'T'; bcast(); renderHost(); },
  rematch() { hostRematch(); },
  resume() { hostResume(); },
  closeRoom() { hostClose(); },
  pickTeam(b) { P.pref = b.dataset.v; $$('#teamPick .pbtn').forEach(x => x.setAttribute('aria-checked', String(x === b))); },
  ans(b) { sendAnswer(+b.dataset.i); },
  ordPick(b) { if (P.answered) return; const i = +b.dataset.i, at = P.ord.indexOf(i); if (at >= 0) P.ord.splice(at, 1); else P.ord.push(i); ordRefresh(); },
  ordReset() { if (!P.answered) { P.ord = []; ordRefresh(); } },
  ordSend() { if (P.ord.length === P.state.q.opts.length) sendAnswer(P.ord.slice()); }
};

document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && actions[b.dataset.act]) { e.preventDefault(); actions[b.dataset.act](b, e); } });
document.addEventListener('submit', e => {
  if (e.target.id === 'codeForm') {
    e.preventDefault();
    const c = $('#codeIn').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (c.length !== 4) return toast('Kode terdiri dari 4 karakter.');
    playerStart(c);
  } else if (e.target.id === 'joinForm') {
    e.preventDefault();
    const name = cleanName($('#nameIn').value); if (!name) return toast('Isi nama panggilan.');
    store.set('duel-name', name); sstore.set('prof:' + P.code, { name, team: P.pref === 'auto' ? undefined : P.pref });
    P.link.send({ t: 'join', name, team: P.pref === 'auto' ? undefined : P.pref });
  }
});
document.addEventListener('input', e => {
  const k = e.target.dataset && e.target.dataset.set; if (!k || H.phase !== 'lobby') return;
  if (k === 'nameA' || k === 'nameB') { H.S.names[k.slice(4)] = e.target.value.slice(0, 18) || (k === 'nameA' ? 'Tim A' : 'Tim B'); scheduleBcast(); }
});
document.addEventListener('change', e => {
  const k = e.target.dataset && e.target.dataset.set; if (!k || H.phase !== 'lobby') return;
  if (k === 'topic') {
    const on = $$('[data-set=topic]').filter(x => x.checked).map(x => x.dataset.v);
    if (!on.length) { e.target.checked = true; return toast('Pilih minimal satu topik.'); }
    H.S.topics = on;
  } else if (k === 'count' || k === 'time') H.S[k] = +e.target.value;
  else if (k === 'scoring') H.S.scoring = e.target.value;
  uiLobby(); save(); scheduleBcast();
});
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && document.activeElement === document.body && H.hub && (H.phase === 'question' || H.phase === 'reveal')) { e.preventDefault(); hostAdvance(); }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && P.link && P.joined) P.link.send({ t: 'hb' }); });
window.addEventListener('pagehide', () => { if (P.link && P.joined) P.link.send({ t: 'bye' }); });

/* ───────────────────────── mulai ───────────────────────── */
(function boot() {
  const room = (QS.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (room.length === 4) playerStart(room); else mountHome();
})();
})();
