/* THE THINKERS SHOW — one page, three views:
   (no hash) audience phone ballot · #screen projector · #admin control desk.
   Add ?local to the URL for an offline rehearsal mode (all views in one browser). */
(() => {
'use strict';
const CFG = { url: 'https://hfkumaijxicabmqyizzl.supabase.co', key: 'sb_publishable_g9G1_pJoRnRUerfBYI0Y3A_x_Jp6fA6' };
const LOCAL = new URLSearchParams(location.search).has('local');
const VERSION = '1.8';
const VIEW = ({ admin: 'admin', screen: 'screen', regie: 'admin', ecran: 'screen', conducteur: 'cuesheet', cuesheet: 'cuesheet' })[location.hash.replace('#', '')] || 'vote';
document.body.dataset.view = VIEW;

// ---------- helpers ----------
const $ = (s, r = document) => r.querySelector(s);
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  if (props) for (const k in props) {
    const v = props[k]; if (v == null || v === false) continue;
    if (k === 'class') e.className = v; else if (k === 'style') e.style.cssText = v;
    else if (k === 'html') e.innerHTML = v; // trusted static markup only
    else if (k === 'value') e.value = v; else if (k === 'checked') e.checked = !!v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c)));
  return e;
}
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
};
const uuid = () => (crypto && crypto.randomUUID) ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
const clone = o => JSON.parse(JSON.stringify(o));
let toastT;
function toast(msg, err) {
  let t = $('.toast'); if (!t) { t = h('div', { class: 'toast' }); document.body.append(t); }
  t.textContent = msg; t.classList.toggle('err', !!err); t.classList.remove('hidden');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hidden'), err ? 4500 : 2200);
}
function errMsg(e) {
  const m = String((e && e.message) || e || '');
  if (m.includes('bad_pin')) return 'Code admin refusé.';
  if (/fetch|network|Failed|timeout/i.test(m)) return 'Pas de connexion au serveur. Réessaie.';
  return 'Erreur : ' + m.slice(0, 120);
}
function fullscreen() { const d = document.documentElement; try { (d.requestFullscreen || d.webkitRequestFullscreen || (() => { })).call(d); } catch (e) { } }
let wakeLock = null;
async function wake() { try { if ('wakeLock' in navigator) { wakeLock = await navigator.wakeLock.request('screen'); } } catch (e) { } }
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  if (wakeLock) wake();
  try { // iOS may leave the audio context "interrupted" after the screen locks: suspend + resume brings it back
    if (typeof AE !== 'undefined' && AE.ctx && AE.ctx.state !== 'running') AE.ctx.suspend().catch(() => { }).finally(() => AE.ctx.resume().catch(() => { }).finally(() => AE.emit()));
    if (typeof AE !== 'undefined' && AE.keep && AE.keep.paused) AE.keep.play().catch(() => { });
  } catch (e) { }
});

const P = {
  plato: { name: 'PLATO', fr: 'Platon', era: 'Ancient Greece · c. 428 BC', role: 'Philosopher', cls: 'plato', glow: '#ff8a3d', fact: 'Ex-wrestler. "Plato" means "broad".' },
  einstein: { name: 'EINSTEIN', fr: 'Einstein', era: 'Germany · 1879 – 1955', role: 'Physicist', cls: 'einstein', glow: '#39c6ff', fact: 'Never wore socks. Terrible sailor.' }
};
const other = p => p === 'plato' ? 'einstein' : 'plato';
const optCls = (o, i) => (o === 'TRUTH' || o === 'LIE') ? o : 'o' + (i === 1 ? 2 : i);
const optTxt = o => (o === 'TRUTH' ? '✓ ' : o === 'LIE' ? '✗ ' : '') + o; // shape + colour, readable for colour-blind viewers
const optColor = (o, i) => o === 'TRUTH' ? 'var(--truth)' : o === 'LIE' ? 'var(--lie)' : ['var(--plato)', 'var(--gold)', 'var(--einstein)', '#b18cff'][i % 4];

const PHOTO_SVG = (p, url, color) => `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><clipPath id="ph-${p}"><circle cx="80" cy="80" r="74"/></clipPath></defs><circle cx="80" cy="80" r="77" fill="#111"/><image href="${url}" x="0" y="0" width="160" height="160" preserveAspectRatio="xMidYMid slice" clip-path="url(#ph-${p})"/><circle cx="80" cy="80" r="76" fill="none" stroke="${color}" stroke-width="5"/></svg>`;
const ART = {
  box: `<svg viewBox="0 0 220 220" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="bf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a4cff"/><stop offset="1" stop-color="#2a1a8a"/></linearGradient><linearGradient id="bs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a24b8"/><stop offset="1" stop-color="#1b105e"/></linearGradient></defs><ellipse cx="110" cy="202" rx="92" ry="10" fill="#000" opacity=".35"/><polygon points="28,82 142,82 142,196 28,196" fill="url(#bf)"/><polygon points="142,82 192,60 192,172 142,196" fill="url(#bs)"/><polygon points="28,82 78,60 192,60 142,82" fill="#8a70ff"/><rect x="78" y="82" width="15" height="114" fill="#ffc531"/><polygon points="160,74 171,69 171,182 160,187" fill="#d9a21f"/><polygon points="78,82 93,82 143,60 128,60" fill="#ffd866"/><polygon points="52,71 166,71 172,68 58,68" fill="#ffd866"/><ellipse cx="96" cy="62" rx="18" ry="9" fill="#ffc531" transform="rotate(-18 96 62)"/><ellipse cx="124" cy="62" rx="18" ry="9" fill="#ffc531" transform="rotate(18 124 62)"/><circle cx="110" cy="66" r="7" fill="#e0a400"/><text x="100" y="178" font-family="Anton,Impact,sans-serif" font-size="78" fill="#fff" opacity=".92">?</text><text x="34" y="132" font-family="Anton,Impact,sans-serif" font-size="34" fill="#fff" opacity=".35">?</text></svg>`,
  plato: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="80" cy="80" r="77" fill="#2b1a10" stroke="#ff8a3d" stroke-width="5"/><path d="M18 152 Q80 98 142 152Z" fill="#f4efe6"/><path d="M44 140 Q80 110 118 136" stroke="#ff8a3d" stroke-width="9" fill="none"/><rect x="70" y="96" width="20" height="18" fill="#e3ad84"/><ellipse cx="80" cy="72" rx="26" ry="30" fill="#f0c49a"/><path d="M54 68 Q55 40 80 40 Q105 40 106 68 Q98 52 80 52 Q62 52 54 68Z" fill="#ebe7df"/><path d="M55 76 Q56 120 80 124 Q104 120 105 76 Q97 98 80 98 Q63 98 55 76Z" fill="#ebe7df"/><path d="M67 89 Q80 82 93 89 Q80 94 67 89Z" fill="#d6d1c7"/><circle cx="70" cy="71" r="3.2" fill="#2b1a10"/><circle cx="90" cy="71" r="3.2" fill="#2b1a10"/><path d="M63 63 Q70 59 76 63 M84 63 Q90 59 97 63" stroke="#cfc9bd" stroke-width="3" fill="none" stroke-linecap="round"/><g fill="#6bbf59"><ellipse rx="7" ry="3.2" transform="translate(52 60) rotate(-70)"/><ellipse rx="7" ry="3.2" transform="translate(55 50) rotate(-50)"/><ellipse rx="7" ry="3.2" transform="translate(61 42) rotate(-35)"/><ellipse rx="7" ry="3.2" transform="translate(70 37) rotate(-15)"/><ellipse rx="7" ry="3.2" transform="translate(108 60) rotate(70)"/><ellipse rx="7" ry="3.2" transform="translate(105 50) rotate(50)"/><ellipse rx="7" ry="3.2" transform="translate(99 42) rotate(35)"/><ellipse rx="7" ry="3.2" transform="translate(90 37) rotate(15)"/></g><circle cx="80" cy="36" r="3.5" fill="#ffc531"/></svg>`,
  einstein: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="80" cy="80" r="77" fill="#0e2233" stroke="#39c6ff" stroke-width="5"/><path d="M18 152 Q80 100 142 152Z" fill="#5a6072"/><path d="M68 112 L80 138 L92 112Z" fill="#fff"/><path d="M74 118 L80 130 L86 118Z" fill="#b8323f"/><rect x="70" y="96" width="20" height="18" fill="#e3ad84"/><path d="M46 74 L34 64 L46 62 L36 46 L52 50 L50 32 L64 42 L68 24 L80 38 L90 22 L96 40 L110 28 L110 46 L126 42 L116 58 L130 62 L114 72 Q110 50 80 48 Q52 50 46 74Z" fill="#f4f4f4"/><ellipse cx="80" cy="74" rx="26" ry="29" fill="#f0c49a"/><path d="M56 62 Q62 46 80 46 Q98 46 104 62 Q94 54 80 54 Q66 54 56 62Z" fill="#f4f4f4"/><path d="M60 91 Q80 80 100 91 Q93 100 80 95 Q67 100 60 91Z" fill="#eeeeee"/><circle cx="70" cy="72" r="3.2" fill="#0e2233"/><circle cx="90" cy="72" r="3.2" fill="#0e2233"/><path d="M61 64 Q69 58 77 64 M83 64 Q91 58 99 64" stroke="#e6e6e6" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M76 104 Q80 108 84 104" stroke="#8a4a3a" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`
};
const LOGO = () => h('div', { class: 'logo' }, h('span', { class: 'the' }, 'THE'), 'THINKERS SHOW');

// ---------- backends ----------
const DEFAULT_STATE = () => ({ id: 1, seq: 0, scene: 'welcome', round: 0, total_rounds: 6, teller: null, poll_id: null, poll_question: null, poll_options: ['TRUTH', 'LIE'], poll_open: false, timer_end: null, timer_seconds: null, results: null, results_visible: false, answer: null, object_name: null, scores: { plato: 0, einstein: 0 }, caption: null, vote_url: null, extra: {}, updated_at: new Date().toISOString() });

class Base {
  constructor() { this.state = null; this.ls = []; this.cs = []; this.offset = 0; this.online = null; this.pin = ''; }
  onState(f) { this.ls.push(f); if (this.state) f(this.state); }
  onConn(f) { this.cs.push(f); f(!!this.online); }
  setConn(v) { if (v !== this.online) { this.online = v; this.cs.forEach(f => f(v)); } }
  apply(s) {
    if (!s || s.id !== 1) return;
    if (this.state && s.seq < this.state.seq) return;
    if (!Array.isArray(s.poll_options)) s.poll_options = ['TRUTH', 'LIE'];
    s.scores = s.scores || { plato: 0, einstein: 0 }; s.extra = s.extra || {};
    this.state = s; this.ls.forEach(f => { try { f(s); } catch (e) { console.error(e); } });
  }
  now() { return Date.now() + this.offset; }
}

class Supa extends Base {
  async init() {
    this.sb = supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
    this.syncClock();
    await this.refresh();
    this.sb.channel('show-state')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'show_state' }, p => { if (p.new) this.apply(p.new); })
      .subscribe(st => { if (st === 'SUBSCRIBED') this.refresh(); });
    setInterval(() => this.refresh(), VIEW === 'vote' ? 4000 : 2500);
    setInterval(() => this.syncClock(), 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.refresh(); });
    window.addEventListener('online', () => this.refresh());
  }
  async refresh() {
    try {
      const { data, error } = await this.sb.from('show_state').select('*').eq('id', 1).maybeSingle();
      if (error) throw error; this.apply(data); this.setConn(true);
    } catch (e) { this.setConn(false); }
  }
  async syncClock() {
    try { const t0 = Date.now(); const { data, error } = await this.sb.rpc('server_now'); const t1 = Date.now(); if (!error && data) this.offset = Date.parse(data) - (t0 + t1) / 2; } catch (e) { }
  }
  async call(n, a) { const { data, error } = await this.sb.rpc(n, a); if (error) throw new Error(error.message || 'error'); return data; }
  async adm(n, a = {}) { const r = await this.call(n, Object.assign({ p_pin: this.pin }, a)); if (r && r.id === 1) this.apply(r); return r; }
  castVote(poll, voter, choice) { return this.call('cast_vote', { p_poll: poll, p_voter: voter, p_choice: choice }); }
  voteCount(poll) { return this.call('vote_count', { p_poll: poll }); }
  async pollLive(poll) { const r = await this.call('poll_live', { p_poll: poll }); return { total: r.total || 0, counts: r.counts || {} }; }
  check(pin) { return this.call('admin_check', { p_pin: pin }); }
  update(patch) { return this.adm('admin_update', { p_patch: patch }); }
  openVote(q, o, sec) { return this.adm('admin_open_vote', { p_question: q, p_options: o, p_seconds: sec || 0 }); }
  closeVote() { return this.adm('admin_close_vote'); }
  tally() { return this.adm('admin_tally'); }
  showResults() { return this.adm('admin_show_results'); }
  reset() { return this.adm('admin_reset'); }
  setPin(n) { return this.adm('admin_set_pin', { p_new: n }); }
  onReaction(f) { // only the projector screen subscribes; phones send over HTTP (no fan-out)
    (this.rxl = this.rxl || []).push(f);
    if (!this.rxSub) this.rxSub = this.sb.channel('reactions').on('broadcast', { event: 'r' }, m => this.rxl.forEach(g => g(m.payload))).subscribe();
  }
  sendReaction(e) { if (!this.rxOut) this.rxOut = this.sb.channel('reactions'); return this.rxOut.httpSend('r', { e }); }
}

class Local extends Base { // rehearsal mode: shared through localStorage + BroadcastChannel (same browser)
  async init() {
    this.bc = ('BroadcastChannel' in window) ? new BroadcastChannel('thinkers-local') : null;
    if (this.bc) this.bc.onmessage = e => this.apply(e.data);
    window.addEventListener('storage', e => { if (e.key === 'ts_local_state') this.apply(this.load()); });
    this.apply(this.load()); this.setConn(true);
    setInterval(() => this.apply(this.load()), 1000);
  }
  load() { return store.get('ts_local_state', null) || DEFAULT_STATE(); }
  votes() { return store.get('ts_local_votes', {}); }
  save(s) { s.id = 1; s.seq = (this.load().seq || 0) + 1; s.updated_at = new Date().toISOString(); store.set('ts_local_state', s); if (this.bc) this.bc.postMessage(s); this.apply(clone(s)); return s; }
  tallyOf(poll) { const v = this.votes()[poll] || {}; const counts = {}; let total = 0; for (const k in v) { counts[v[k]] = (counts[v[k]] || 0) + 1; total++; } return { counts, total }; }
  async castVote(poll, voter, choice) {
    const s = this.load();
    if (!s.poll_id || s.poll_id !== poll || !s.poll_open) return 'closed';
    if (s.timer_end && Date.now() > Date.parse(s.timer_end) + 1500) return 'closed';
    if (!s.poll_options.includes(choice)) return 'invalid';
    const v = this.votes(); (v[poll] = v[poll] || {})[voter] = choice; store.set('ts_local_votes', v); return 'ok';
  }
  async voteCount(poll) { return this.tallyOf(poll).total; }
  async pollLive(poll) { return this.tallyOf(poll); }
  async check(pin) { return !!pin; }
  async update(p) { p = Object.assign({}, p); delete p.poll_id; delete p.seq; delete p.id; return this.save(Object.assign(this.load(), p)); }
  async openVote(q, o, sec) {
    const s = this.load();
    Object.assign(s, { scene: 'vote', poll_id: uuid(), poll_question: q || 'TRUTH or LIE?', poll_options: o || ['TRUTH', 'LIE'], poll_open: true, timer_seconds: sec > 0 ? sec : null, timer_end: sec > 0 ? new Date(Date.now() + sec * 1000).toISOString() : null, results: null, results_visible: false, answer: null, object_name: null });
    return this.save(s);
  }
  async closeVote() { const s = this.load(); s.poll_open = false; if (s.timer_end && Date.parse(s.timer_end) > Date.now()) s.timer_end = new Date().toISOString(); return this.save(s); }
  async tally() { return this.tallyOf(this.load().poll_id); }
  async showResults() { const s = this.load(); s.poll_open = false; if (s.timer_end && Date.parse(s.timer_end) > Date.now()) s.timer_end = new Date().toISOString(); s.results = s.poll_id ? this.tallyOf(s.poll_id) : null; s.results_visible = true; s.scene = 'results'; return this.save(s); }
  async reset() { store.set('ts_local_votes', {}); const keep = this.load().vote_url; return this.save(Object.assign(DEFAULT_STATE(), { vote_url: keep })); }
  async setPin() { return true; }
  onReaction(f) { if (!this.rxc && 'BroadcastChannel' in window) this.rxc = new BroadcastChannel('thinkers-rx'); if (this.rxc) this.rxc.addEventListener('message', e => f(e.data)); }
  async sendReaction(e) { if (!this.rxs && 'BroadcastChannel' in window) this.rxs = new BroadcastChannel('thinkers-rx'); if (this.rxs) this.rxs.postMessage({ e }); }
}

const B = LOCAL ? new Local() : new Supa();
const baseUrl = () => location.origin + location.pathname;
const voteUrl = s => (s && s.vote_url) || (baseUrl() + (LOCAL ? '?local' : ''));
function qrSvg(text) { try { const q = qrcode(0, 'L'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) { return ''; } }
function prettyUrl(u) { return u.replace(/^https?:\/\//, '').replace(/\/$/, ''); }

// ================= AUDIENCE PHONE =================
function Phone() {
  const root = $('#v-vote');
  // rehearsal mode: one voter per browser tab, so several tabs can vote
  const vs = LOCAL ? { get(k, d) { try { const v = sessionStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } } : store;
  let voter = vs.get('ts_voter', null); if (!voter) { voter = uuid(); vs.set('ts_voter', voter); }
  const my = vs.get('ts_myvotes', {}), rec = vs.get('ts_record', {});
  let S = null, sending = false, status = '', lastKey = '', refs = {};
  const net = h('div', { class: 'ph-net' });
  const main = h('div', { class: 'ph-main' });
  root.append(h('div', { class: 'ph-head' }, LOGO(), net), main, h('div', { class: 'ph-foot' }, 'PLATO vs EINSTEIN · English class live show'));
  B.onConn(v => net.replaceChildren(h('span', { class: 'dot' + (v ? '' : ' off') }), v ? 'Live' : 'Reconnecting…'));

  function scoreLine() {
    const ks = Object.keys(rec); if (!ks.length) return null;
    const ok = ks.filter(k => rec[k]).length;
    let streak = 0; for (let i = ks.length - 1; i >= 0 && rec[ks[i]]; i--) streak++;
    return h('div', { class: 'ph-score' }, h('span', null, 'Your guesses ', streak >= 2 ? h('span', { class: 'streak' }, streak + ' in a row!') : null), h('b', null, ok + ' / ' + ks.length));
  }
  function tier() {
    const ks = Object.keys(rec); if (!ks.length) return null;
    const r = ks.filter(k => rec[k]).length / ks.length;
    return r >= 0.8 ? 'Genius level. Einstein is proud of you!' : r >= 0.5 ? 'Philosopher level. Not bad at all!' : 'Still in the cave... Plato will explain.';
  }
  // live reactions (sent to the projector screen)
  const REACTS = ['👏', '😂', '😮', '🔥'];
  let lastReact = 0;
  const reactBar = h('div', { class: 'react-bar' }, REACTS.map(e => h('button', { class: 'react', 'aria-label': 'React ' + e, onclick: ev => {
    const now = Date.now(); if (now - lastReact < 1200) return; lastReact = now;
    const b = ev.currentTarget; b.classList.add('sent'); setTimeout(() => b.classList.remove('sent'), 1200);
    try { B.sendReaction(e); } catch (x) { }
  } }, e)));
  function resultBars(s) {
    const c = (s.results && s.results.counts) || {}, tot = (s.results && s.results.total) || 0;
    return h('div', { class: 'bars' }, s.poll_options.map((o, i) => { const n = c[o] || 0, pc = tot ? Math.round(100 * n / tot) : 0; return h('div', { class: 'bar' }, h('i', { style: `width:${pc}%;background:${optColor(o, i)}` }), h('span', null, optTxt(o)), h('span', null, pc + '%')); }));
  }
  function mode(s) {
    if (!s) return 'loading';
    if (s.scene === 'winner') return 'winner';
    if (s.scene === 'end') return 'end';
    if (s.poll_id && s.answer && s.scene === 'reveal' && s.extra.pollKey === (s.round || 0) + (s.extra.sudden ? ':sd' : '')) return 'verdict';
    if (s.answer && s.scene === 'reveal') return 'waiting';
    if (s.poll_id && s.poll_open) return 'voting';
    if (s.poll_id && s.results_visible && s.results && ['results', 'box', 'reveal', 'vote'].includes(s.scene)) return 'results';
    if (s.poll_id && !s.poll_open && ['vote', 'box'].includes(s.scene)) return 'closed';
    return 'waiting';
  }
  function render(s, force) {
    S = s;
    if (s && s.extra && s.extra.session && vs.get('ts_session', null) !== s.extra.session) { // show was reset: forget old guesses
      for (const k in my) delete my[k]; for (const k in rec) delete rec[k];
      vs.set('ts_myvotes', my); vs.set('ts_record', rec); vs.set('ts_session', s.extra.session);
    }
    const m = mode(s);
    if (m === 'verdict' && my[s.poll_id] && !(s.poll_id in rec)) { rec[s.poll_id] = my[s.poll_id] === s.answer; vs.set('ts_record', rec); }
    const key = [m, s && s.poll_id, s && s.answer, s && s.results_visible, s && my[s.poll_id], status, sending, s && s.scene, s && JSON.stringify(s.scores), s && s.poll_question, s && s.extra && s.extra.session, s && s.extra && s.extra.reactions].join('|');
    if (key === lastKey && !force) return; lastKey = key; refs = {};
    let card;
    if (m === 'loading') card = h('div', { class: 'card' }, h('p', { class: 'ph-title' }, 'Connecting…'), h('p', { class: 'ph-sub' }, 'Make sure you are connected to the internet.'));
    else if (m === 'voting') {
      const mine = my[s.poll_id];
      refs.bar = h('i', { style: 'width:100%' }); refs.secs = h('span');
      card = h('div', { class: 'card' },
        h('p', { class: 'ph-title' }, s.poll_question || 'TRUTH or LIE?'),
        h('p', { class: 'ph-sub' }, mine ? 'You can change your vote until time is up.' : 'Tap your answer!'),
        h('div', { class: 'ph-opts' }, s.poll_options.map((o, i) => h('button', { class: 'opt ' + optCls(o, i) + (mine === o ? ' sel' : mine ? ' dim' : ''), onclick: () => vote(o) }, optTxt(o), mine === o ? h('span', { class: 'tick' }, '✓') : null))),
        s.timer_end ? h('div', { class: 'tbar' }, refs.bar) : null,
        h('div', { class: 'ph-status' }, status || (s.timer_end ? refs.secs : '')));
    } else if (m === 'closed') {
      card = h('div', { class: 'card' }, h('p', { class: 'ph-title' }, 'Voting closed'), h('p', { class: 'ph-sub' }, my[s.poll_id] ? 'Your vote: ' + my[s.poll_id] + '. Eyes on the screen!' : 'Eyes on the screen!'));
    } else if (m === 'results') {
      card = h('div', { class: 'card' }, h('p', { class: 'ph-title' }, 'The audience says…'), resultBars(s), my[s.poll_id] ? h('p', { class: 'ph-sub' }, 'Your vote: ' + my[s.poll_id]) : null);
    } else if (m === 'verdict') {
      const mine = my[s.poll_id], ok = mine && mine === s.answer;
      card = h('div', { class: 'card', style: 'text-align:center' },
        h('div', { class: 'verdict', style: 'color:' + (s.answer === 'TRUTH' ? 'var(--truth)' : 'var(--lie)') }, s.answer === 'TRUTH' ? '✓ Truth!' : s.answer === 'LIE' ? '✗ Lie!' : s.answer),
        s.object_name ? h('p', { class: 'ph-sub' }, 'It was: ', h('b', null, s.object_name)) : null,
        h('p', { class: 'ph-title', style: 'font-size:28px;margin-top:10px' }, mine ? (ok ? 'You got it right!' : 'You got fooled!') : 'You did not vote this time.'));
      if (mine) try { navigator.vibrate && navigator.vibrate(ok ? [40, 60, 40] : 200); } catch (e) { }
    } else if (m === 'winner') {
      const sc = s.scores, w = sc.plato === sc.einstein ? null : (sc.plato > sc.einstein ? 'plato' : 'einstein');
      card = h('div', { class: 'card', style: 'text-align:center' }, h('p', { class: 'ph-sub' }, 'And the winner is…'), h('div', { class: 'verdict', style: 'color:' + (w ? P[w].glow : 'var(--gold)') }, w ? P[w].name : "It's a tie!"), h('p', { class: 'ph-sub' }, `PLATO ${sc.plato} – ${sc.einstein} EINSTEIN`));
    } else if (m === 'end') {
      card = h('div', { class: 'card', style: 'text-align:center' }, h('p', { class: 'ph-title' }, 'Thanks for playing!'), tier() ? h('p', { class: 'ph-title', style: 'font-size:24px;color:var(--gold)' }, tier()) : null, h('p', { class: 'ph-sub' }, 'You can close this page.'));
    } else {
      card = h('div', { class: 'card', style: 'text-align:center' }, h('div', { class: 'wait-anim', html: ART.box }), h('p', { class: 'ph-title' }, "You're in!"), h('p', { class: 'ph-sub' }, 'Keep this page open. The next vote will appear here automatically.'));
    }
    const showReacts = s && s.extra && s.extra.reactions !== false && m !== 'loading';
    main.replaceChildren(card, scoreLine() || '', showReacts ? reactBar : '');
    tick();
  }
  async function vote(choice) {
    const s = S; if (sending || !s || !s.poll_open) return;
    const pid = s.poll_id, prev = my[pid];
    if (prev === choice) return;
    my[pid] = choice; sending = true; status = 'Sending…'; render(S, true);
    try {
      const r = await B.castVote(pid, voter, choice);
      if (r === 'ok') { status = 'Vote saved!'; vs.set('ts_myvotes', my); try { navigator.vibrate && navigator.vibrate(30); } catch (e) { } }
      else { if (prev) my[pid] = prev; else delete my[pid]; status = r === 'closed' ? 'Too late, voting is closed.' : 'Something went wrong. Try again.'; }
    } catch (e) { if (prev) my[pid] = prev; else delete my[pid]; status = 'Network problem. Tap again.'; }
    sending = false; render(S, true);
    setTimeout(() => { if (!sending && status) { status = ''; render(S, true); } }, 3500);
  }
  function tick() {
    if (!S || !refs.bar || !S.timer_end) return;
    const rem = Math.max(0, Date.parse(S.timer_end) - B.now()), tot = (S.timer_seconds || 20) * 1000;
    refs.bar.style.width = (100 * rem / tot) + '%';
    if (refs.secs) refs.secs.textContent = Math.ceil(rem / 1000) + ' s left';
  }
  setInterval(tick, 250);
  B.onState(s => render(s));
  render(null);
}

// ================= PROJECTOR SCREEN =================
function Screen() {
  const root = $('#v-screen');
  const top = h('div', { class: 's-top' }), body = h('div', { class: 's-body' }), ticker = h('div', { class: 's-ticker hidden' }), net = h('div', { class: 's-net' }), conf = h('div', { class: 'confetti hidden' });
  const cueEl = h('div', { class: 'cue-ov hidden' }), rxLayer = h('div', { class: 'rx-layer' });
  const stage = h('div', { class: 'stage' }, h('div', { class: 'beams', html: '<i></i><i></i><i></i>' }), top, body, ticker, conf, rxLayer, cueEl, net);
  let lastCue = null, cueT;
  function showCue(s) {
    const c = s.extra && s.extra.cue; if (!c || c.id === lastCue) return;
    const first = lastCue === null; lastCue = c.id;
    if (first && B.now() - (c.t || 0) > 6000) return; // old cue from before this page opened
    cueEl.textContent = String(c.text || '').slice(0, 24); cueEl.classList.remove('hidden'); cueEl.classList.remove('go'); void cueEl.offsetWidth; cueEl.classList.add('go');
    clearTimeout(cueT); cueT = setTimeout(() => cueEl.classList.add('hidden'), 3400);
  }
  const RX = ['👏', '😂', '😮', '🔥'];
  B.onReaction && B.onReaction(p => {
    if (!S || S.extra.reactions === false || !p || !RX.includes(p.e) || rxLayer.childElementCount > 40) return;
    const el = h('span', { class: 'rx', style: `left:${4 + Math.random() * 88}%;animation-duration:${2.6 + Math.random() * 1.4}s` }, p.e);
    rxLayer.append(el); setTimeout(() => el.remove(), 4200);
  });
  const ov = h('div', { class: 'start-ov' }, LOGO(), h('button', { onclick: () => { ov.remove(); fullscreen(); wake(); } }, 'Start the show — full screen'),
    h('p', null, 'This screen follows the control desk automatically. Keys: F = full screen, H = hide the mouse.'));
  root.append(stage, ov);
  document.addEventListener('keydown', e => { if (e.key === 'f' || e.key === 'F') fullscreen(); if (e.key === 'h' || e.key === 'H') root.classList.toggle('nocursor'); });
  B.onConn(v => net.replaceChildren(h('span', { class: 'dot' + (v ? '' : ' off') }), v ? 'Live' : 'Reconnecting…'));
  let S = null, lastScene = '', refs = {}, lastKey = '';

  for (let i = 0; i < 70; i++) conf.append(h('i', { style: `left:${Math.random() * 100}%;background:${['#ffc531', '#ff8a3d', '#39c6ff', '#2fe089', '#ff3d6a', '#fff'][i % 6]};animation-duration:${3 + Math.random() * 4}s;animation-delay:${-Math.random() * 6}s;transform:rotate(${Math.random() * 360}deg)` }));

  const mini = s => h('div', { class: 'mini' }, h('span', { class: 'p-c' }, 'PLATO'), h('span', { class: 'n' }, s.scores.plato || 0), h('small', null, 'vs'), h('span', { class: 'n' }, s.scores.einstein || 0), h('span', { class: 'e-c' }, 'EINSTEIN'));
  const portrait = p => h('div', { html: ART[p] });
  function qrBlock(s, corner) {
    const u = voteUrl(s);
    if (corner) return h('div', { class: 'qr-corner' }, h('div', { html: qrSvg(u) }), 'Scan to vote');
    return h('div', { class: 'qr-panel' }, h('h3', null, 'Scan to play'), h('div', { class: 'qr', html: qrSvg(u) }), h('p', null, prettyUrl(u)));
  }
  function winnerOf(s) { const a = s.scores.plato || 0, b = s.scores.einstein || 0; return a === b ? null : a > b ? 'plato' : 'einstein'; }

  function donut(pc) {
    const C = 2 * Math.PI * 40, el = h('div', { class: 'donut', html: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="none" stroke="#ff3d6a55" stroke-width="14"/><circle class="arc" cx="50" cy="50" r="40" fill="none" stroke="var(--truth)" stroke-width="14" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 50 50)"/></svg>` }, h('span', null, pc + '%'));
    setTimeout(() => { const a = el.querySelector('.arc'); if (a) a.style.strokeDashoffset = String(C * (1 - pc / 100)); }, 80);
    return el;
  }
  function statsChart(H) {
    H = H.map(x => ({ total: +x.total || 0, right: +x.right || 0, round: +x.round || 0, sd: !!x.sudden }));
    const W = 1000, Ht = 380, top = 40, base = 320, max = Math.max(1, ...H.map(x => x.total)), gw = W / H.length, bw = Math.min(70, gw * 0.3);
    let g = `<line x1="0" y1="${base}" x2="${W}" y2="${base}" stroke="#ffffff33" stroke-width="2"/>`;
    H.forEach((x, i) => {
      const cx = gw * i + gw / 2, ht = (base - top) * x.total / max, hr = (base - top) * x.right / max, d = (0.15 + i * 0.12).toFixed(2);
      g += `<rect class="cb" style="animation-delay:${d}s" x="${cx - bw - 4}" y="${base - ht}" width="${bw}" height="${ht}" rx="8" fill="#ffc531"/>`;
      g += `<rect class="cb" style="animation-delay:${(+d + 0.2).toFixed(2)}s" x="${cx + 4}" y="${base - hr}" width="${bw}" height="${hr}" rx="8" fill="#2fe089"/>`;
      g += `<text x="${cx - bw / 2 - 4}" y="${base - ht - 10}" text-anchor="middle" font-size="30" font-weight="800" fill="#f6f2ff">${x.total}</text>`;
      g += `<text x="${cx + bw / 2 + 4}" y="${base - hr - 10}" text-anchor="middle" font-size="30" font-weight="800" fill="#2fe089">${x.right}</text>`;
      g += `<text x="${cx}" y="${base + 44}" text-anchor="middle" font-size="30" font-weight="800" fill="#a9a0d6">${x.sd ? 'SD' : 'R' + (+x.round || i + 1)}</text>`;
    });
    return h('div', { class: 'chart' }, h('div', { html: `<svg viewBox="0 0 ${W} ${Ht}" font-family="Outfit,system-ui,sans-serif">${g}</svg>` }),
      h('div', { class: 'legend' }, h('span', null, h('i', { style: 'background:#ffc531' }), 'Votes'), h('span', null, h('i', { style: 'background:#2fe089' }), 'Right answers')));
  }
  const scenes = {
    welcome: s => h('div', { class: 'welcome' }, h('div', null, LOGO(), h('div', { class: 'big-logo' }, h('div', { class: 'duo', style: 'text-align:left' }, h('span', { class: 'p-c' }, 'Plato'), h('span', { class: 'vs' }, ' vs '), h('span', { class: 'e-c' }, 'Einstein'))), h('div', { class: 'slogan' }, 'Two geniuses. One stage. Zero common sense.')), qrBlock(s)),
    title: s => h('div', { class: 'big-logo' }, LOGO(), h('div', { class: 'duo' }, h('span', { class: 'p-c' }, 'Plato'), h('span', { class: 'vs' }, ' vs '), h('span', { class: 'e-c' }, 'Einstein')), h('div', { class: 'slogan' }, 'Two geniuses. One stage. Zero common sense.')),
    contestants: s => {
      const hl = s.extra.highlight;
      const card = p => h('div', { class: `pcard ${p}` + (hl ? (hl === p ? ' on' : ' off') : ''), style: `--glow:${P[p].glow}` }, portrait(p), h('h2', { class: p === 'plato' ? 'p-c' : 'e-c' }, P[p].name), h('p', null, P[p].role), h('p', null, P[p].era), h('p', { class: 'fact' }, P[p].fact));
      return h('div', { class: 'duel' }, card('plato'), h('div', { class: 'vs-big' }, 'VS'), card('einstein'));
    },
    rules: s => h('div', { class: 'rules' }, h('h2', null, 'How to play'), h('ol', null,
      [['1', 'One player opens a mystery box.'], ['2', 'He describes the object. Truth… or lie?'], ['3', 'The other player asks 2 questions, then says TRUTH or LIE.'], ['4', 'You vote too! Scan the QR code.']].map(([n, t]) => h('li', null, h('b', null, n), t)))),
    round: s => {
      const t = s.teller, g = t ? other(t) : null;
      return h('div', { class: 'round-scene' }, h('div', null, s.extra.sudden ? h('div', { class: 'rn' }, h('small', null, 'Tie!'), 'Sudden death') : h('div', { class: 'rn' }, h('small', null, 'Round'), `${s.round || 1} / ${s.total_rounds || 6}`),
        t ? h('div', { class: 'who' }, h('span', { class: t === 'plato' ? 'p-c' : 'e-c' }, P[t].name), ' opens the box') : null,
        g ? h('div', { class: 'who2' }, P[g].name + ' must guess: truth or lie?') : null),
        h('div', { class: 'boxart', html: ART.box }));
    },
    vote: s => {
      refs.num = h('span', { class: 'tm' }); refs.cnt = h('b', null, '0'); refs.live = {};
      const C = 2 * Math.PI * 42;
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 100 100');
      const mk = (col, w) => { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); [['cx', 50], ['cy', 50], ['r', 42], ['fill', 'none'], ['stroke', col], ['stroke-width', w], ['stroke-dasharray', `0 ${C}`]].forEach(([k, v]) => c.setAttribute(k, v)); c.style.transition = 'stroke-dasharray .8s cubic-bezier(.2,.8,.2,1), stroke-dashoffset .8s cubic-bezier(.2,.8,.2,1)'; svg.append(c); return c; };
      const base = mk('#ffffff1f', 12); base.setAttribute('stroke-dasharray', `${C} 0`); base.style.transition = 'none';
      refs.seg = s.poll_options.map((o, i) => mk(optColor(o, i), 12));
      refs.arc = null; refs.C = C;
      const ring = h('div', { class: 'ring live' }); ring.append(svg, h('div', { class: 'num' }, refs.cnt, h('small', null, 'votes'), refs.num)); refs.ring = ring;
      const rows = s.poll_options.map((o, i) => { const fill = h('i', { style: `width:0%;background:${optColor(o, i)}` }), pc = h('span', { class: 'pc' }, '0%'), n = h('span', { class: 'n' }, '0'); refs.live[o] = { fill, pc, n }; return h('div', { class: 'lbar' }, fill, h('span', { class: 'lb' }, optTxt(o)), h('span', { class: 'rt' }, pc, n)); });
      return h('div', { class: 'vote-scene live' }, h('div', null, h('h2', null, s.poll_question || 'TRUTH or LIE?'),
        h('div', { class: 'lbars' }, rows),
        s.poll_open ? h('div', { class: 'live-tag' }, h('span', { class: 'dot' }), 'LIVE — vote now on your phone!') : (s.poll_id ? h('div', { class: 'closed-tag' }, 'Voting closed') : null)), ring);
    },
    results: s => {
      const c = (s.results && s.results.counts) || {}, tot = (s.results && s.results.total) || 0;
      let best = null, bn = -1, tie = false; s.poll_options.forEach(o => { const n = c[o] || 0; if (n > bn) { best = o; bn = n; tie = false; } else if (n === bn) tie = true; });
      const bars = s.poll_options.map((o, i) => { const n = c[o] || 0, pc = tot ? Math.round(100 * n / tot) : 0; const fill = h('i', { style: `width:0%;background:${optColor(o, i)}` }); setTimeout(() => fill.style.width = pc + '%', 60); return h('div', { class: 'bar' }, fill, h('span', null, optTxt(o)), h('span', null, pc + '%  ·  ' + n)); });
      return h('div', { class: 'res-scene' }, h('h2', null, 'The audience says…'), bars, h('div', { class: 'say' }, tot ? (tie ? `${tot} votes. The audience is divided!` : `${tot} votes. Majority: ${best}`) : 'No votes this time.'));
    },
    box: s => h('div', { class: 'round-scene' }, h('div', null, h('div', { class: 'rn' }, h('small', null, 'Moment of truth'), "What's in the box?")), h('div', { class: 'boxart shake', html: ART.box })),
    reveal: s => {
      const hi = (s.extra.history || []).find(x => x.poll === (s.poll_id || 'nopoll') + ':' + (s.round || 0) + (s.extra.sudden ? ':sd' : ''));
      const c = (s.results && s.results.counts) || {}, tot = hi ? hi.total : ((s.results && s.results.total) || 0), right = hi ? hi.right : (c[s.answer] || 0);
      const col = s.answer === 'TRUTH' ? 'var(--truth)' : s.answer === 'LIE' ? 'var(--lie)' : 'var(--gold)';
      const pc = tot ? Math.round(100 * right / tot) : 0;
      return h('div', { class: 'reveal-scene' }, h('div', { class: 'ans', style: 'color:' + col }, s.answer === 'TRUTH' ? '✓ Truth!' : s.answer === 'LIE' ? '✗ Lie!' : (s.answer || '?')),
        s.object_name ? h('div', { class: 'obj' }, 'It was: ', h('span', null, s.object_name)) : null,
        hi && hi.winner ? h('div', { class: 'pts', style: 'color:' + P[hi.winner].glow }, hi.winner === hi.guesser ? `${P[hi.guesser].name} guessed right! +1` : `${P[hi.winner].name} fooled ${P[other(hi.winner)].name}! +1`) : null,
        tot ? h('div', { class: 'aud-row' }, donut(pc), h('div', { class: 'aud-txt' }, h('b', null, right + ' / ' + tot), h('span', null, tot === 1 ? 'voter got it right' : 'voters got it right'))) : null);
    },
    call: s => {
      const t = s.teller, g = t ? other(t) : null, c = s.extra.call && s.extra.call.key === (s.round || 0) + (s.extra.sudden ? ':sd' : '') ? s.extra.call.choice : null;
      return h('div', { class: 'call-scene' }, g ? h('div', { class: 'port', html: ART[g] }) : null, h('div', null,
        h('div', { class: 'who ' + (g === 'plato' ? 'p-c' : 'e-c') }, g ? P[g].name : ''),
        c ? h('div', { class: 'call-ans', style: 'color:' + (c === 'TRUTH' ? 'var(--truth)' : 'var(--lie)') }, c === 'TRUTH' ? 'says TRUTH!' : 'says LIE!') : h('div', { class: 'call-wait' }, 'Truth... or lie?')));
    },
    qr: s => { const u = voteUrl(s); return h('div', { class: 'qr-big' }, h('div', { class: 'qrw', html: qrSvg(u) }), h('div', null, h('h2', null, 'Scan to play'), h('p', null, prettyUrl(u)), h('p', { class: 'slogan' }, 'Vote TRUTH or LIE from your phone.'))); 
    },
    intro: s => {
      const word = 'THINKERS SHOW'.split('').map((ch, i) => h('span', { class: 'ch', style: `animation-delay:${0.5 + i * 0.09}s` }, ch === ' ' ? '\u00a0' : ch));
      return h('div', { class: 'intro' }, h('div', { class: 'flash' }), h('div', { class: 'l1' }, 'THE'), h('div', { class: 'word' }, word),
        h('div', { class: 'duo' }, h('span', { class: 'left p-c' }, 'Plato'), h('span', { class: 'vsi vs' }, ' vs '), h('span', { class: 'right e-c' }, 'Einstein')),
        h('div', { class: 'slogan' }, 'Two geniuses. One stage. Zero common sense.'));
    },
    stats: s => {
      const H = (s.extra.history || []).filter(x => x.total > 0).sort((a, b) => a.round - b.round);
      const T = H.reduce((a, x) => a + x.total, 0), R = H.reduce((a, x) => a + x.right, 0);
      const kpi = (n, l, c) => h('div', { class: 'kpi' }, h('b', { style: c ? 'color:' + c : '' }, n), h('span', null, l));
      return h('div', { class: 'stats-scene' }, h('h2', null, 'The audience in numbers'),
        h('div', { class: 'kpis' }, kpi(T, 'votes'), kpi(R, 'right answers', 'var(--truth)'), kpi(T ? Math.round(100 * R / T) + '%' : '–', 'accuracy', 'var(--gold)')),
        H.length ? statsChart(H) : h('p', { class: 'slogan' }, 'No votes recorded yet.'));
    },
    slide: s => {
      const d = s.extra.slide || { title: '', lines: [] };
      return h('div', { class: 'slide-scene' }, h('h2', null, d.title || ''), h('ul', null, (d.lines || []).map((l, i) => h('li', { style: `animation-delay:${0.25 + i * 0.35}s` }, l))));
    },
    scores: s => {
      const w = winnerOf(s);
      const col = p => h('div', { class: 'scol' + (w === p ? ' lead' : '') }, h('div', { class: 'crown' }, w === p ? 'IN THE LEAD' : ''), h('h2', { class: p === 'plato' ? 'p-c' : 'e-c' }, P[p].name), h('div', { class: 'n' }, s.scores[p] || 0));
      return h('div', { class: 'scores-scene' }, col('plato'), col('einstein'));
    },
    winner: s => {
      const w = winnerOf(s);
      return h('div', { class: 'winner-scene' }, h('div', { class: 'pre' }, w ? 'And the winner is…' : 'Final score'), w ? h('div', { class: 'port', html: ART[w] }) : null, h('div', { class: 'name', style: 'color:' + (w ? P[w].glow : 'var(--gold)') }, w ? P[w].name : "It's a tie!"), h('div', { class: 'slogan' }, `PLATO ${s.scores.plato || 0} – ${s.scores.einstein || 0} EINSTEIN`));
    },
    end: s => h('div', { class: 'big-logo' }, h('div', { class: 'duo' }, 'Thank you!'), LOGO(), h('div', { class: 'slogan' }, 'Two geniuses. One stage. Zero common sense.'), s.extra.credits ? h('div', { class: 'credits' }, s.extra.credits) : null),
    blank: s => h('div')
  };

  function render(s) {
    S = s;
    const sc = scenes[s.scene] ? s.scene : 'welcome';
    const key = JSON.stringify([sc, s.round, s.teller, s.poll_id, s.poll_open, s.poll_question, s.poll_options, s.results_visible, s.results, s.answer, s.object_name, s.scores, s.extra, s.total_rounds, s.vote_url, s.timer_end]);
    stage.classList.toggle('blank', sc === 'blank');
    ticker.textContent = s.caption || ''; ticker.classList.toggle('hidden', !s.caption);
    conf.classList.toggle('hidden', !(sc === 'winner' && winnerOf(s)));
    showCue(s);
    if (key === lastKey) return; lastKey = key;
    refs = {};
    const showTop = !['welcome', 'title', 'intro', 'blank', 'end', 'winner', 'slide', 'qr'].includes(sc);
    top.replaceChildren(...(showTop ? [LOGO(), s.extra.sudden ? h('div', { class: 's-round' }, 'SUDDEN DEATH') : s.round ? h('div', { class: 's-round' }, `ROUND ${s.round} / ${s.total_rounds}`) : h('span'), mini(s)] : []));
    const node = scenes[sc](s);
    if (sc !== lastScene) node.classList.add('enter');
    body.replaceChildren(node);
    const withQr = sc === 'vote' || sc === 'rules'; body.classList.toggle('with-qr', withQr);
    if (withQr) body.append(qrBlock(s, true));
    lastScene = sc; tick(); pollCount();
  }
  function tick() {
    if (!S || !refs.num) return;
    if (!S.timer_end) { refs.num.textContent = ''; return; }
    const rem = Math.max(0, Date.parse(S.timer_end) - B.now());
    if (refs.ring) refs.ring.classList.toggle('hurry', S.poll_open && rem > 0 && rem < 5000);
    refs.num.textContent = S.poll_open ? Math.ceil(rem / 1000) + ' s' : '';
  }
  let counting = false;
  async function pollCount() {
    if (counting || !S || !refs.cnt || !S.poll_id) return; counting = true;
    try {
      const t = await B.pollLive(S.poll_id); if (!refs.cnt) return;
      refs.cnt.textContent = t.total;
      let acc = 0;
      S.poll_options.forEach((o, i) => {
        const n = t.counts[o] || 0, f = t.total ? n / t.total : 0, pc = Math.round(100 * f), r = refs.live && refs.live[o];
        if (r) { r.fill.style.width = pc + '%'; r.pc.textContent = pc + '%'; r.n.textContent = n + (n === 1 ? ' vote' : ' votes'); }
        const seg = refs.seg && refs.seg[i]; if (seg) { const len = refs.C * f, gap = f > 0 && f < 1 ? 1.2 : 0; seg.setAttribute('stroke-dasharray', `${Math.max(0, len - gap)} ${refs.C}`); seg.setAttribute('stroke-dashoffset', String(-refs.C * acc)); }
        acc += f;
      });
    } catch (e) { } finally { counting = false; }
  }
  setInterval(tick, 200); setInterval(pollCount, 1000);
  B.onState(render);
}

// ================= SOUND ENGINE (control desk) =================
const SLOTS = [
  { id: 'intro', name: "Générique d'ouverture", music: 1, loop: 1 }, { id: 'bed', name: 'Musique calme (fond)', music: 1, loop: 1, vol: 0.35 },
  { id: 'plato', name: 'Entrée de Platon', music: 1 }, { id: 'einstein', name: "Entrée d'Einstein", music: 1 },
  { id: 'round', name: 'Début de manche', music: 1, loop: 1 }, { id: 'suspense', name: 'Suspense (vote)', music: 1, loop: 1, vol: 0.6 },
  { id: 'timeup', name: 'Fin du temps', vol: 0.7 }, { id: 'tick', name: 'Tic-tac (5 dernières s)', vol: 0.8 }, { id: 'whoosh', name: 'Transition' },
  { id: 'drumroll', name: 'Roulement de tambour', music: 1, loop: 1 }, { id: 'chest', name: 'Ouverture du coffre', dip: 1 }, { id: 'truth', name: 'Vérité ! (ding)' }, { id: 'lie', name: 'Mensonge ! (trombone)' },
  { id: 'applause', name: 'Applaudissements', dip: 1 }, { id: 'laugh', name: 'Rires du public', dip: 1 }, { id: 'ooh', name: '« Ooooh » du public', dip: 1 },
  { id: 'winner', name: 'Victoire', music: 1, loop: 1 }, { id: 'outro', name: 'Générique de fin', music: 1, loop: 1 },
  ...[1, 2, 3, 4, 5, 6].map(n => ({ id: 'custom' + n, name: 'Perso ' + n, custom: 1, dip: 1 }))
];
const SLOT = Object.fromEntries(SLOTS.map(s => [s.id, s]));
// every sound available on the platform (files in sons/pixabay + sounds generated by the site)
const PX = { bed: ['Jazzy Piano Lounge – Loop', 'Sonican'], intro: ['TV Show Introduction Intro Music', 'APALONBeats'], plato: ['Uplifting Orchestral Triumphant Loop', 'Sonican'], einstein: ['Synthwave 80s Retro Background Music', 'lNPLUSMUSIC'], round: ['The Game Show Intro Short', 'moodmode'], suspense: ['Tension Countdown', 'leberch'], winner: ['Victory – Epic Orchestral Loop', 'Sonican'], outro: ['Talk Show', 'fatbunny_'], drumroll: ['Snare roll', 'freesound_community'], timeup: ['buzzer2', 'freesound_community'], tick: ['Tick tock', 'freesound_community'], whoosh: ['Simple Whoosh', 'DRAGON-STUDIO'], chest: ['Treasure Chest Reveal', 'Chisper'], truth: ['Correct', 'freesound_community'], lie: ['wah wah sad trombone', 'freesound_community'], applause: ['Audience applause with cheering', 'freesound_community'], laugh: ['90s Sitcom Laugh Track', 'ArtificiallyInspired'], ooh: ['ooh aah', 'freesound_community'] };
const LIB = [
  ...Object.entries(PX).map(([k, [t, a]]) => ({ key: 'px:' + k, name: t, by: a, src: 'Pixabay', type: SLOT[k].name })),
  ...SLOTS.filter(x => !x.custom).map(x => ({ key: 'dsp:' + x.id, name: x.name, by: 'créé pour le show', src: 'Son créé', type: x.name }))
];
const LIBK = Object.fromEntries(LIB.map(x => [x.key, x]));
const DEF_PICK = { ooh: 'dsp:ooh' }; // crowd sounds: the show's own versions sound more natural here
const SILENT_WAV = (() => { const n = 800, b = new Uint8Array(44 + n * 2), v = new DataView(b.buffer), w = (o, t) => [...t].forEach((c, i) => b[o + i] = c.charCodeAt(0));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  let s = ''; b.forEach(x => s += String.fromCharCode(x)); return 'data:audio/wav;base64,' + btoa(s); })();
const IDB = {
  open() { if (!this.p) this.p = new Promise((res, rej) => { const r = indexedDB.open('thinkers-show', 1); r.onupgradeneeded = () => r.result.createObjectStore('files'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); return this.p; },
  async tx(mode, fn) { const db = await this.open(); return new Promise((res, rej) => { const t = db.transaction('files', mode); const r = fn(t.objectStore('files')); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); }); },
  get(k) { return this.tx('readonly', s => s.get(k)); }, put(k, v) { return this.tx('readwrite', s => s.put(v, k)); }, del(k) { return this.tx('readwrite', s => s.delete(k)); }
};
const AE = {
  ctx: null, master: null, bufs: {}, src: {}, ls: [], cfg: store.get('ts_sound_cfg', {}), loading: true,
  on(f) { this.ls.push(f); }, emit() { this.ls.forEach(f => { try { f(); } catch (e) { console.error(e); } }); },
  c(id) { if (!this._mig) { this._mig = 1; if (!store.get('ts_snd_v14', 0)) { for (const k of Object.keys(this.cfg)) delete this.cfg[k].loop; store.set('ts_snd_v14', 1); this.save(); } } if (!store.get('ts_snd_v18', 0)) { ['plato', 'einstein'].forEach(k => { if (this.cfg[k]) delete this.cfg[k].loop; }); store.set('ts_snd_v18', 1); this.save(); }
    return this._c(id); },
  _c(id) { const s = SLOT[id] || {}; return Object.assign({ vol: s.vol != null ? s.vol : 0.9, loop: !!s.loop, name: s.name }, this.cfg[id] || {}); },
  save() { store.set('ts_sound_cfg', this.cfg); },
  setCfg(id, patch) { this.cfg[id] = Object.assign({}, this.cfg[id] || {}, patch); this.save(); this.emit(); },
  async unlock() {
    // iOS/iPadOS: Web Audio is muted by silent mode unless the page is in "playback" mode.
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
    if (!this.keep) { // a looping silent <audio> element also switches iOS to playback mode
      try { const a = document.createElement('audio'); a.setAttribute('playsinline', ''); a.loop = true; a.src = SILENT_WAV; a.volume = 0.01; this.keep = a; } catch (e) { }
    }
    try { const p = this.keep && this.keep.play(); if (p && p.catch) p.catch(() => { }); } catch (e) { }
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) { toast('Ce navigateur ne gère pas le son.', true); return; }
      this.ctx = new AC(); this.master = this.ctx.createGain(); this.master.gain.value = store.get('ts_master', 0.9); this.master.connect(this.ctx.destination);
      this.music = this.ctx.createGain(); this.music.connect(this.master);
      this.bedBus = this.ctx.createGain(); this.bedBus.connect(this.master); // calm music: lowered (not stopped) while another music or a short crowd sound plays // music bus (can be ducked under speech)
      const b = this.ctx.createBuffer(1, 1, 22050), s = this.ctx.createBufferSource(); s.buffer = b; s.connect(this.ctx.destination); s.start(0);
      this.ctx.onstatechange = () => this.emit();
    }
    if (this.ctx.state !== 'running') { try { await this.ctx.resume(); } catch (e) { } }
    if (!this.started) { this.started = true; setTimeout(() => this.loadAll(), 50); }
    this.emit();
  },
  test() { this.unlock().then(() => { if (!this.play('truth')) toast('Son impossible : touche « Activer le son ».', true); else toast('Tu dois entendre un « ding ». Sinon : volume, mode silencieux, enceinte.'); }); },
  get ready() { return !!this.ctx && this.ctx.state === 'running'; },
  async loadAll() { this.loading = true; this.emit(); for (const s of SLOTS) { await this.load(s.id); await new Promise(r => setTimeout(r, 15)); } this.loading = false; this.emit(); },
  decode(bytes) { return new Promise((res, rej) => { const p = this.ctx.decodeAudioData(bytes, res, rej); if (p && p.then) p.then(res, rej); }); },
  async load(id) {
    if (!this.ctx) return; const c = this.c(id); let b = null;
    if (c.file) { try { const bytes = await IDB.get(id); if (bytes) b = await this.decode(bytes.slice(0)); } catch (e) { console.warn(e); } }
    if (!b) { const k = this.pick(id); if (k) b = await this.libBuf(k); }
    if (!b && DSP.has(id)) { const d = DSP.render(id); b = this.ctx.createBuffer(1, d.length, DSP.SR); b.getChannelData(0).set(d); }
    this.bufs[id] = b; this.emit();
  },
  playing(id) { return !!this.src[id]; },
  pick(id) { const c = this.cfg[id] || {}; if (c.pick && LIBK[c.pick]) return c.pick; return SLOT[id] && !SLOT[id].custom ? (DEF_PICK[id] || 'px:' + id) : null; },
  label(id) { const c = this.c(id); if (c.file) return { name: c.file, src: 'Ton fichier' }; const k = this.pick(id); return k ? LIBK[k] : { name: 'Vide', src: '' }; },
  async libBuf(k) {
    this.lib = this.lib || {}; if (this.lib[k]) return this.lib[k];
    const [kind, x] = k.split(':'); let b = null;
    if (kind === 'px') { try { const r = await fetch('sons/pixabay/' + x + '.mp3', { cache: 'force-cache' }); if (r.ok) b = await this.decode(await r.arrayBuffer()); } catch (e) { console.warn('son ' + k, e); } }
    if (kind === 'dsp' && DSP.has(x)) { const d = DSP.render(x); b = this.ctx.createBuffer(1, d.length, DSP.SR); b.getChannelData(0).set(d); }
    if (b) this.lib[k] = b; return b;
  },
  async choose(id, k) { try { await IDB.del(id); } catch (e) { } const c = Object.assign({}, this.cfg[id] || {}); delete c.file; c.pick = k; if (SLOT[id].custom && LIBK[k]) c.name = LIBK[k].name.slice(0, 28); this.cfg[id] = c; this.save(); await this.load(id); toast('Son choisi : ' + LIBK[k].name); },
  async preview(k) {
    if (!this.ctx) await this.unlock(); this.stopPreview();
    const b = await this.libBuf(k); if (!b) return toast('Son introuvable.', true);
    const g = this.ctx.createGain(); g.gain.value = 0.9; const s = this.ctx.createBufferSource(); s.buffer = b; s.connect(g); g.connect(this.master); s.start();
    this.pv = { s, k }; s.onended = () => { if (this.pv && this.pv.s === s) { this.pv = null; this.emit(); } }; this.emit();
    if (b.duration > 20) setTimeout(() => { if (this.pv && this.pv.s === s) this.stopPreview(); }, 20000); // music: 20 s preview
  },
  stopPreview() { if (this.pv) { try { this.pv.s.stop(); } catch (e) { } this.pv = null; this.emit(); } },
  play(id, opt) {
    if (!this.ctx) { toast('Active le son d’abord (bouton en haut).', true); return false; }
    if (this.ctx.state !== 'running') this.ctx.resume();
    try { if (this.keep && this.keep.paused) this.keep.play().catch(() => { }); } catch (e) { }
    let b = this.bufs[id];
    if (!b && DSP.has(id) && !this.c(id).file) { const d = DSP.render(id); b = this.ctx.createBuffer(1, d.length, DSP.SR); b.getChannelData(0).set(d); this.bufs[id] = b; } // not prepared yet: render now
    if (!b) { toast('Aucun son dans « ' + this.c(id).name + ' » (importe un fichier dans l’onglet Sons).', true); return false; }
    const c = this.c(id);
    if (id === 'bed' && this.src.bed) return true; // already playing: never restart
    if (SLOT[id] && SLOT[id].music && id !== 'bed') this.stopMusic(0.6, id);
    if (this.src[id]) this.stop(id, 0.05);
    const g = this.ctx.createGain(); g.gain.value = c.vol;
    const s = this.ctx.createBufferSource(); s.buffer = b; s.loop = !!c.loop || !!(opt && opt.loop); s.connect(g); g.connect(id === 'bed' ? this.bedBus : (SLOT[id] && SLOT[id].music) || c.loop ? this.music : this.master); s.start();
    const rec = { s, g }; this.src[id] = rec;
    s.onended = () => { if (this.src[id] === rec) { delete this.src[id]; this.emit(); this.dipBed(); } };
    if (id === 'bed') this.bedStarted = true;
    this.dipBed(); this.emit(); return true;
  },
  stop(id, fade = 0.4) {
    const p = this.src[id]; if (!p) return; delete this.src[id]; this.dipBed();
    const t = this.ctx.currentTime; try { p.g.gain.cancelScheduledValues(t); p.g.gain.setValueAtTime(p.g.gain.value, t); p.g.gain.linearRampToValueAtTime(0.0001, t + fade); p.s.stop(t + fade + 0.05); } catch (e) { }
    this.emit();
  },
  toggle(id) { if (this.src[id]) this.stop(id); else this.play(id); },
  stopMusic(fade = 0.6, except) { for (const id of Object.keys(this.src)) if (id !== except && id !== 'bed' && SLOT[id] && (SLOT[id].music || this.c(id).loop)) this.stop(id, fade); }, // the calm music is never stopped here
  stopAll(fade = 0.3) { this.setBedAuto(false); for (const id of Object.keys(this.src)) this.stop(id, fade); },
  // calm music H24: whenever another music stops (or ends), the calm background music comes back
  bedAuto: store.get('ts_bedauto', true), bedStarted: false,
  anyMusic() { return Object.keys(this.src).some(k => k !== 'bed' && SLOT[k] && SLOT[k].music); },
  dipBed() {
    if (!this.bedBus) return;
    const busy = Object.keys(this.src).some(k => k !== 'bed' && SLOT[k] && (SLOT[k].music || SLOT[k].dip || this.c(k).loop));
    if (busy !== this._dip) { this._dip = busy; this.bedBus.gain.setTargetAtTime(busy ? 0.05 : 1, this.ctx.currentTime, 0.35); }
  },
  setBedAuto(v) { this.bedAuto = !!v; store.set('ts_bedauto', this.bedAuto); if (v) { this.bedStarted = true; if (this.ctx) this.play('bed'); } else this.stop('bed', 1); this.emit(); },
  setVol(id, v) { this.setCfg(id, { vol: v }); const p = this.src[id]; if (p) p.g.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05); },
  ducked: false,
  duck(on) { this.ducked = !!on; if (this.music) this.music.gain.setTargetAtTime(on ? 0.12 : 1, this.ctx.currentTime, 0.25); this.emit(); },
  setMaster(v) { store.set('ts_master', v); if (this.master) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05); },
  async importFile(id, file) {
    if (!file) return; if (file.size > 25e6) { toast('Fichier trop lourd (25 Mo max).', true); return; }
    const bytes = await file.arrayBuffer();
    if (this.ctx) { try { await this.decode(bytes.slice(0)); } catch (e) { toast('Format audio non reconnu (essaie MP3 ou M4A).', true); return; } }
    await IDB.put(id, bytes); this.setCfg(id, { file: file.name }); await this.load(id); toast('Son importé : ' + file.name);
  },
  async resetSlot(id) { try { await IDB.del(id); } catch (e) { } const c = Object.assign({}, this.cfg[id] || {}); delete c.file; delete c.pick; this.cfg[id] = c; this.save(); await this.load(id); }
};

// ================= CONTROL DESK =================
const DEF_ROUNDS = [ // script « Time-Travel Tonight — Box of Lies » (document de l'équipe)
  { teller: 'einstein', object: 'A roll of toilet paper', answer: 'TRUTH', notes: 'Script : Platon répond TRUTH → point Platon (1–0).' },
  { teller: 'plato', object: 'A Kinder Surprise egg', answer: 'TRUTH', notes: 'Script : Einstein répond TRUTH → point Einstein (1–1).' },
  { teller: 'einstein', object: 'A photo of Einstein sticking out his tongue', answer: 'LIE', notes: 'Einstein MENT. Script : Platon répond TRUTH → point Einstein (1–2).' },
  { teller: 'plato', object: 'A colander', answer: 'TRUTH', notes: 'Script : Einstein répond LIE → point Platon (2–2).' },
  { teller: 'einstein', object: 'A deodorant', answer: 'TRUTH', notes: 'Action : Einstein vaporise. Script : Platon répond LIE → point Einstein (2–3).' },
  { teller: 'plato', object: 'An alarm clock', answer: 'TRUTH', notes: 'Le réveil sonne pendant la révélation (minuteur de 60 s en secours). Script : Einstein répond LIE → point Platon (3–3).' },
  ...[7, 8, 9, 10].map(n => ({ teller: n % 2 ? 'plato' : 'einstein', object: '', answer: n % 2 ? 'TRUTH' : 'LIE', notes: '' }))
];
const DEF_CFG = { v: 3, suddenDeath: false, teaser: 'Next week: Napoleon vs Cleopatra!', total: 6, voteSec: 0, autoSound: true, autoClose: true, rounds: DEF_ROUNDS, slides: [], tiebreak: { teller: 'plato', object: '', answer: 'LIVE', notes: '' }, credits: '' };
const VOTE_DUR = [0, 30, 45, 60, 90, 120, 180, 20, 15, 10];
const durOpts = () => VOTE_DUR.map(v => h('option', { value: v }, v ? (v >= 60 ? (v / 60) + ' min' + (v % 60 ? ' ' + v % 60 + ' s' : '') : v + ' s') : 'Sans chrono (tu fermes)'));
const SLIDE_POS = n => [['start', 'Après l’entrée des candidats'], ['rules', 'Après les règles'], ...Array.from({ length: n }, (_, i) => ['r' + (i + 1), 'Après la manche ' + (i + 1)]), ['end', 'Avant le classement final']];

function buildSteps(cfg) {
  const st = [], add = o => st.push(o);
  add({ title: 'Avant le show', note: 'Musique d’ambiance. L’écran affiche le QR code : le public se connecte.', scene: 'welcome', sound: 'bed', highlight: null, patch: { round: 0, caption: null }, extraPatch: { sudden: false } });
  add({ title: 'Générique d’ouverture', note: 'Animation du titre + générique. Le présentateur entre à la fin.', scene: 'intro', sound: 'intro' });
  add({ title: 'Accueil du présentateur', note: '« Good evening and welcome to THE THINKERS SHOW! » (afficher « APPLAUSE! » si la salle est timide)', scene: 'title', sound: 'applause', bed: true });
  add({ title: 'Entrée de Platon', note: 'Platon entre côté gauche et salue le public.', scene: 'contestants', highlight: 'plato', sound: 'plato' });
  add({ title: 'Entrée d’Einstein', note: 'Einstein entre côté droit.', scene: 'contestants', highlight: 'einstein', sound: 'einstein' });
  add({ title: 'Face à face', note: 'Les deux candidats se toisent. Petite pique entre eux.', scene: 'contestants', highlight: null, sound: 'ooh', bed: true });
  const slides = pos => (cfg.slides || []).filter(d => d.pos === pos && (d.title || d.text)).forEach(d => add({ title: 'Diapo · ' + (d.title || 'sans titre'), note: 'Diapo affichée à l’écran. ' + (d.text || '').split('\n').filter(Boolean).length + ' ligne(s).', scene: 'slide', slide: { title: d.title || '', lines: (d.text || '').split('\n').map(x => x.trim()).filter(Boolean) }, sound: d.sound || null, stop: !!d.sound, duck: true }));
  slides('start');
  add({ title: 'Les règles', note: 'Le présentateur explique les règles (30 s max). La musique passe en fond, le QR code reste affiché.', scene: 'rules', sound: 'bed', duck: true });
  const roundSteps = (r, n, L, tieOnly) => {
    const t = r.teller === 'einstein' ? 'einstein' : 'plato', g = other(t), obj = r.object || '(objet non défini)';
    const ans = r.answer === 'TRUTH' ? 'TRUTH' : r.answer === 'LIE' ? 'LIE' : null; // null = decided live on stage
    const base = { round: n, tieOnly };
    add(Object.assign({}, base, { title: `${L} · Annonce`, note: `${P[t].fr} ouvre la boîte. Objet secret : ${obj} — ` + (ans ? `il va ${ans === 'TRUTH' ? 'dire la VÉRITÉ' : 'MENTIR'}.` : 'il décide sur scène : vérité ou mensonge.'), scene: 'round', sound: 'round', bed: true, patch: { round: n, teller: t, total_rounds: cfg.total, caption: null }, extraPatch: { sudden: !!tieOnly } }));
    add(Object.assign({}, base, { title: `${L} · Description + vote`, note: `${P[t].fr} décrit l’objet, ${P[g].fr} pose ses questions. Le vote est OUVERT : le public vote pendant qu’ils parlent. Musique calme en fond.` + (cfg.voteSec ? ` Chrono : ${cfg.voteSec} s.` : ' Pas de chrono : c’est toi qui décides quand passer à la suite.') + (r.notes ? ' Idée : ' + r.notes : ''), action: 'open', question: `${P[t].name}: TRUTH or LIE?`, scene: 'vote', bed: true }));
    add(Object.assign({}, base, { title: `${L} · Musique de suspense`, note: 'Derniers instants pour voter : la musique stressante remplace la musique calme. Le vote reste ouvert.', sound: 'suspense', duck: false, vbox: true }));
    add(Object.assign({}, base, { title: `${L} · Fin du vote`, note: 'Le vote se ferme et la musique de suspense s’arrête.', action: 'close', sound: 'timeup', stop: true }));
    if (!tieOnly) add(Object.assign({}, base, { title: `${L} · Avis du public`, note: 'Le présentateur lit le résultat du vote du public.', action: 'results', sound: 'whoosh', bed: true }));
    add(Object.assign({}, base, { title: `${L} · Choix de ${P[g].fr}`, note: `${P[g].fr} annonce sa réponse. Touche ce qu’il dit : l’écran l’affiche en grand et les points seront comptés tout seuls au verdict.`, action: 'call', scene: 'call', guesser: g, bed: true }));
    add(Object.assign({}, base, { title: `${L} · On ouvre la boîte`, note: `Suspense… ${P[t].fr} ouvre la boîte et sort l’objet sur le « ta-da ».`, scene: 'box', sound: 'chest', stop: true }));
    add(Object.assign({}, base, { title: `${L} · Verdict`, note: ans ? `C’était ${ans === 'TRUTH' ? 'la VÉRITÉ' : 'un MENSONGE'} : ${obj}.` : 'Décidé sur scène : touche VRAI ou FAUX selon ce qu’a fait le candidat.', action: 'reveal', answer: ans, object: r.object || null, sound: ans ? (ans === 'TRUTH' ? 'truth' : 'lie') : null, stop: true, bed: !!ans }));
    add(Object.assign({}, base, { title: `${L} · Scores`, note: 'Les points ont été comptés au verdict. Boutons de correction si besoin.', scene: 'scores', sound: 'applause', scoring: { teller: t, guesser: g }, bed: true }));
  };
  cfg.rounds.slice(0, cfg.total).forEach((r, i) => {
    if (i === 0) slides('rules');
    roundSteps(r, i + 1, 'M' + (i + 1), false);
    slides('r' + (i + 1));
  });
  slides('end');
  add({ title: 'Le public en chiffres', note: 'Graphique : votants et bonnes réponses du public, manche par manche.', scene: 'stats', sound: 'whoosh', bed: true });
  add({ title: 'Classement final', note: 'Le présentateur compte les points avec le public.' + (cfg.suddenDeath ? ' En cas d’égalité, SUIVANT lance la mort subite.' : ''), scene: 'scores', sound: 'drumroll', stop: true, patch: { caption: null } });
  if (cfg.suddenDeath) roundSteps(cfg.tiebreak || { teller: 'plato', object: '', answer: 'LIVE' }, cfg.total + 1, 'Mort subite', true);
  add({ title: 'Résultat final', note: 'Annonce du score (égalité 3–3 dans le script) ou du vainqueur, applaudissements.', scene: 'winner', sound: 'winner', extraPatch: { sudden: false } });
  add({ title: 'Le mot de la fin', note: 'Einstein et Platon échangent quelques mots, se serrent la main, chacun dit une dernière phrase (Platon garde la passoire sur la tête).', scene: 'contestants', highlight: null, sound: 'applause', bed: true });
  if (cfg.teaser) add({ title: 'La semaine prochaine…', note: 'Le présentateur remercie le public et annonce les invités de la semaine prochaine.', scene: 'slide', slide: { title: 'Next week…', lines: [cfg.teaser] }, sound: 'ooh', bed: true });
  add({ title: 'Fin de l’émission', note: '« Thank you and good night! » Les invités saluent ensemble. Générique de fin.', scene: 'end', sound: 'outro', extraPatch: { credits: cfg.credits || null } });
  return st;
}

function Admin() {
  const root = $('#v-admin');
  let cfg = Object.assign(clone(DEF_CFG), store.get('ts_cfg', {}));
  if ((cfg.v || 1) < 2) { cfg.voteSec = 0; cfg.v = 2; store.set('ts_cfg', cfg); }
  if (cfg.v < 3) { store.set('ts_cfg_backup_v2', cfg); cfg.rounds = clone(DEF_ROUNDS); cfg.total = 6; cfg.suddenDeath = false; cfg.teaser = DEF_CFG.teaser; cfg.v = 3; store.set('ts_cfg', cfg); } // load the team's script once
  if (!Array.isArray(cfg.slides)) cfg.slides = [];
  if (!Array.isArray(cfg.rounds) || cfg.rounds.length < 10) cfg.rounds = (cfg.rounds || []).concat(DEF_ROUNDS.slice((cfg.rounds || []).length));
  let steps = buildSteps(cfg), cur = Math.min(store.get('ts_cur', -1), steps.length - 1), tab = 'desk', S = null, tallyData = null, closing = 0;
  const saveCfg = () => { store.set('ts_cfg', cfg); steps = buildSteps(cfg); if (cur >= steps.length) cur = steps.length - 1; };
  B.pin = LOCAL ? 'local' : store.get('ts_pin', '');

  // --- login ---
  function lockScreen(msg) {
    const inp = h('input', { type: 'password', placeholder: 'Code admin', autocomplete: 'current-password', autocapitalize: 'characters' });
    const go = async () => {
      const p = inp.value.trim().toUpperCase(); if (!p) return;
      btn.disabled = true; btn.textContent = 'Vérification…';
      try { if (await B.check(p)) { B.pin = p; store.set('ts_pin', p); start(); return; } toast('Code incorrect.', true); }
      catch (e) { toast(errMsg(e), true); }
      btn.disabled = false; btn.textContent = 'Entrer en régie';
    };
    const btn = h('button', { class: 'btn gold', onclick: go }, 'Entrer en régie');
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    root.replaceChildren(h('div', { class: 'lock card' }, LOGO(), h('p', { class: 'help', style: 'text-align:center' }, msg || 'Régie de l’émission — réservée à l’équipe.'), inp, btn,
      h('p', { class: 'help' }, 'Pour répéter sans connexion, ouvre la version locale : ', h('a', { href: baseUrl() + '?local#admin', style: 'color:var(--gold)' }, 'mode répétition'), '.')));
    setTimeout(() => inp.focus(), 50);
  }

  // --- main ---
  let started = false, elapsedEl = null;
  function start() {
    if (started) return; started = true;
    const top = h('div', { class: 'a-top' });
    const tabs = h('div', { class: 'tabs' });
    const content = h('div');
    root.replaceChildren(top, tabs, content);
    const netPill = h('span', { class: 'pill' }); B.onConn(v => netPill.replaceChildren(h('span', { class: 'dot' + (v ? '' : ' off') }), v ? (LOCAL ? 'Répétition' : 'En ligne') : 'Hors ligne'));
    const sndBtn = h('button', { class: 'btn sm', onclick: () => AE.unlock() });
    const stopBtn = h('button', { class: 'btn sm red', onclick: () => AE.stopAll(0.5) }, '■ Stop sons');
    elapsedEl = h('span', { class: 'pill' }, 'Show 0:00');
    document.addEventListener('keydown', e => { // presentation clickers send PageDown/PageUp
      const tg = e.target && e.target.tagName; if (/INPUT|TEXTAREA|SELECT/.test(tg || '')) return;
      if (['PageDown', 'ArrowRight', ' '].includes(e.key)) { e.preventDefault(); if (tab === 'desk') goNext(); }
      else if (['PageUp', 'ArrowLeft'].includes(e.key)) { e.preventDefault(); if (tab === 'desk') runStep(Math.max(0, cur - 1)); }
      else if (e.key === 'Escape') AE.stopAll(0.4);
    });
    const bedBtn = h('button', { class: 'btn sm', onclick: () => AE.setBedAuto(!AE.bedAuto) });
    const updBed = () => { bedBtn.textContent = '🎵 Musique calme : ' + (AE.bedAuto ? 'ON' : 'OFF'); bedBtn.className = 'btn sm ' + (AE.bedAuto ? 'blue' : ''); };
    AE.on(updBed); updBed();
    top.append(LOGO(), netPill, elapsedEl, sndBtn, bedBtn, stopBtn);
    const updSnd = () => { sndBtn.textContent = AE.ready ? (AE.loading ? 'Sons : chargement…' : 'Son actif') : 'Activer le son'; sndBtn.className = 'btn sm ' + (AE.ready ? 'green' : 'gold'); };
    AE.on(updSnd); updSnd();
    const TABS = [['desk', '🎬 Show'], ['prep', 'Préparer'], ['sounds', 'Sons'], ['settings', 'Réglages']];
    const drawTabs = () => tabs.replaceChildren(...TABS.map(([k, l]) => h('button', { class: 'tab' + (tab === k ? ' on' : ''), onclick: () => { tab = k; drawTabs(); draw(); } }, l)));
    drawTabs();
    function draw() { content.replaceChildren(({ desk: Desk, sounds: Sounds, prep: () => h('div', { class: 'grid' }, Rounds(), Slides()), settings: Settings })[tab]()); }
    draw();
    // audio + wake overlay
    const ov = h('div', { class: 'ov' }, h('div', { class: 'card' }, LOGO(), h('p', null, 'Touche pour démarrer la régie : le son s’active et l’écran de l’iPad reste allumé.'), h('button', { class: 'btn gold', style: 'width:100%;min-height:60px;font-size:20px', onclick: () => { AE.unlock().then(() => AE.play('whoosh')); wake(); ov.remove(); } }, 'Démarrer la régie'),
      h('p', { class: 'help' }, 'Branche l’iPad aux enceintes (câble jack/USB-C ou Bluetooth) et coupe le mode silencieux.')));
    root.append(ov);
    B.onState(s => { S = s; if (tab === 'desk' && deskUpd) deskUpd(); });
    setInterval(adminTick, 250);
    setInterval(pollTally, 1000);
  }

  async function act(fn, okMsg) { try { const r = await fn(); if (okMsg) toast(okMsg); return r; } catch (e) { toast(errMsg(e), true); if (String(e.message).includes('bad_pin')) { store.set('ts_pin', ''); } } }
  const withExtra = patch => Object.assign({}, patch, { extra: Object.assign({}, (S && S.extra) || {}, patch.extra || {}) });

  function revealPatch(answer, object) {
    const s = S || {}, ex = Object.assign({}, s.extra || {});
    const key = (s.poll_id || 'nopoll') + ':' + (s.round || 0) + (ex.sudden ? ':sd' : '');
    const pollIsThisRound = !!s.poll_id && ex.pollKey === (s.round || 0) + (ex.sudden ? ':sd' : ''); // ignore a vote left over from an earlier round
    const res0 = (s.results && s.results.counts) ? s.results : (tallyData && tallyData.poll === s.poll_id ? tallyData : null), res = pollIsThisRound ? res0 : null;
    const hist = (ex.history || []).slice(), prev = hist.find(x => x.poll === key);
    const teller = s.teller || null, guesser = teller ? other(teller) : null;
    const call = ex.call && ex.call.key === (s.round || 0) + (ex.sudden ? ':sd' : '') ? ex.call.choice : null;
    const scores = Object.assign({ plato: 0, einstein: 0 }, s.scores || {});
    let winner = prev ? prev.winner : null, scored = prev ? !!prev.scored : false;
    if (call && teller && !scored) { winner = call === answer ? guesser : teller; scores[winner] = (scores[winner] || 0) + 1; scored = true; } // Box of Lies rule: right guess = +1 guesser, else +1 describer
    const entry = { poll: key, round: s.round || hist.length + 1, total: res ? (res.total || 0) : (prev ? prev.total : 0), right: res ? ((res.counts || {})[answer] || 0) : (prev ? prev.right : 0), answer, teller, guesser, winner, scored, sudden: !!ex.sudden };
    ex.history = hist.filter(x => x.poll !== key).concat([entry]).slice(-14);
    return { scene: 'reveal', answer, object_name: object || null, extra: ex, scores };
  }
  const markPoll = () => B.update(withExtra({ extra: { pollKey: ((S && S.round) || 0) + (S && S.extra.sudden ? ':sd' : '') } }));
  const isTie = () => { const sc = (S && S.scores) || {}; return (sc.plato || 0) === (sc.einstein || 0); };
  function goNext() { let j = cur + 1; while (steps[j] && steps[j].tieOnly && !isTie()) j++; if (steps[j]) runStep(j); }
  function setCall(choice) {
    if (!S) return; if (cfg.autoSound !== false) AE.play('whoosh');
    return act(() => B.update(withExtra({ scene: 'call', extra: { call: { poll: S.poll_id, key: (S.round || 0) + (S.extra.sudden ? ':sd' : ''), choice } } })));
  }
  function liveReveal(answer, object) {
    if (cfg.autoSound !== false) { AE.stopMusic(0.3); AE.play(answer === 'TRUTH' ? 'truth' : 'lie'); }
    return act(() => B.update(revealPatch(answer, object)));
  }
  async function runStep(i) {
    const st = steps[i]; if (!st) return;
    cur = i; store.set('ts_cur', i);
    if (i >= 1 && !store.get('ts_t0', 0)) store.set('ts_t0', Date.now());
    if (deskUpd) deskUpd();
    if (cfg.autoSound !== false) {
      if (st.stop || st.bed) AE.stopMusic(0.6); // stops the other musics; the calm music keeps playing
      if (st.sound) AE.play(st.sound);
      if (AE.bedAuto && AE.ctx && !AE.playing('bed')) AE.play('bed');
    }
    await act(async () => {
      if (st.action === 'open') { await B.openVote(st.question, ['TRUTH', 'LIE'], cfg.voteSec || 0); await markPoll(); }
      else if (st.action === 'close') await B.closeVote();
      else if (st.action === 'results') await B.showResults();
      else if (st.action === 'reveal' && st.answer) await B.update(revealPatch(st.answer, st.object));
      if (st.scene || st.patch || 'highlight' in st || st.extraPatch) {
        const p = Object.assign({}, st.scene ? { scene: st.scene } : {}, st.patch || {});
        if ('highlight' in st) p.extra = { highlight: st.highlight };
        if (st.slide) p.extra = Object.assign(p.extra || {}, { slide: st.slide });
        if (st.extraPatch) p.extra = Object.assign(p.extra || {}, st.extraPatch);
        await B.update(withExtra(p));
      }
    });
  }
  let lastTick = 0;
  async function adminTick() {
    const s = S; if (!s) return;
    if (tab === 'desk' && deskTimer) deskTimer();
    if (elapsedEl) { const t0 = store.get('ts_t0', 0); if (t0) { const e = Math.floor((Date.now() - t0) / 1000); elapsedEl.textContent = 'Show ' + Math.floor(e / 60) + ':' + String(e % 60).padStart(2, '0'); } else elapsedEl.textContent = 'Show 0:00'; }
    if (s.poll_open && s.timer_end) { // tick-tock for the last 5 seconds
      const rem = Math.ceil((Date.parse(s.timer_end) - B.now()) / 1000);
      if (rem >= 1 && rem <= 5 && rem !== lastTick) { lastTick = rem; if (cfg.autoSound !== false) AE.play('tick'); }
    }
    if (s.poll_open && s.timer_end && cfg.autoClose !== false && B.now() > Date.parse(s.timer_end) && Date.now() - closing > 4000) {
      closing = Date.now();
      const ci = [cur + 1, cur + 2].find(j => steps[j] && steps[j].action === 'close' && steps[cur].round === steps[j].round); if (ci !== undefined && steps[cur] && steps[cur].round) await runStep(ci);
      else { if (cfg.autoSound !== false) { AE.stopMusic(0.4); AE.play('timeup'); } await act(() => B.closeVote()); }
    }
  }
  let tallying = false;
  async function pollTally() {
    const s = S; if (tallying || !s || !s.poll_id || tab !== 'desk') return;
    if (!s.poll_open && tallyData && tallyData.poll === s.poll_id && tallyData.final) return;
    tallying = true;
    try { const t = await B.tally(); tallyData = { poll: s.poll_id, counts: (t && t.counts) || {}, total: (t && t.total) || 0, final: !s.poll_open }; if (deskTally) deskTally(); } catch (e) { }
    tallying = false;
  }

  // ---------- Régie tab ----------
  let deskUpd = null, deskTimer = null, deskTally = null;
  function Desk() {
    // ---- 1. the big "now" card + SUIVANT ----
    const curBox = h('div'), voteBox = h('div', { class: 'vbox' }), list = h('div', { class: 'steps' });
    const prevB = h('button', { class: 'btn', onclick: () => runStep(Math.max(0, cur - 1)) }, '◀ Retour');
    const nextB = h('button', { class: 'btn gold', onclick: () => goNext() }, 'SUIVANT ▶');
    const nextInfo = h('div', { class: 'next-prev' });
    const stepBtns = steps.map((st, i) => h('button', { class: 'step', onclick: () => runStep(i) }, h('span', { class: 'i' }, i + 1), h('span', null, st.title, st.tieOnly ? h('small', { class: 'tie' }, ' si égalité') : null), st.sound ? h('span', { class: 'snd' }, '♪ ' + AE.c(st.sound).name) : null));
    list.append(...stepBtns);
    const voteTgl = h('button', { class: 'btn', style: 'min-height:56px;font-size:18px;width:100%;margin-top:10px', onclick: () => {
      if (S && S.poll_open) { if (cfg.autoSound !== false) { AE.stopMusic(0.4); AE.play('timeup'); } act(() => B.closeVote()); }
      else { const t = (S && S.teller) || 'plato'; act(async () => { await B.openVote(`${P[t].name}: TRUTH or LIE?`, ['TRUTH', 'LIE'], cfg.voteSec || 0); await markPoll(); }); }
    } });
    const main = h('div', { class: 'd-main' }, curBox, voteTgl, voteBox, h('div', { class: 'navrow' }, prevB, nextB), nextInfo);

    // ---- 2. always visible on the side: scores + 3 audience signs ----
    const scoreN = { plato: h('div', { class: 'n p-c' }), einstein: h('div', { class: 'n e-c' }) };
    const addScore = (p, d) => act(() => { const sc = Object.assign({ plato: 0, einstein: 0 }, (S && S.scores) || {}); sc[p] = Math.max(0, (sc[p] || 0) + d); return B.update({ scores: sc }); });
    const sb = p => h('div', { class: 'sb' }, h('div', { style: 'font-weight:800' }, P[p].fr), scoreN[p], h('div', { class: 'g2' }, h('button', { class: 'btn sm', onclick: () => addScore(p, -1), 'aria-label': '−1 ' + P[p].fr }, '−1'), h('button', { class: 'btn sm gold', onclick: () => addScore(p, 1), 'aria-label': '+1 ' + P[p].fr }, '+1')));
    const cue = t => act(() => B.update(withExtra({ extra: { cue: { text: t, id: uuid(), t: B.now() } } })));
    const mkCue = t => h('button', { class: 'btn sm', onclick: () => cue(t) }, t);
    const SIGNS = [['APPLAUSE!', 'applause', '👏'], ['LAUGH!', 'laugh', '😂'], ['OOOH!', 'ooh', '😮'], ['OPEN THE BOX!', 'chest', '🎁']];
    const signBtns = SIGNS.map(([t, snd, ic]) => h('button', { class: 'btn sign', onclick: () => { AE.play(snd); cue(t); } }, h('span', null, ic), t));
    const quick = h('div', { class: 'pads quick' });
    const QUICK = ['drumroll', 'truth', 'lie', 'timeup', 'whoosh', 'suspense'];
    const addFile = h('input', { type: 'file', accept: 'audio/*,.mp3,.m4a,.wav,.aac,.ogg', class: 'hidden', onchange: async e => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      const slot = SLOTS.find(x => x.custom && !AE.c(x.id).file && !(AE.cfg[x.id] || {}).pick); if (!slot) return toast('Les 6 emplacements perso sont pris : retire un son dans l’onglet Sons.', true);
      if (!AE.ctx) await AE.unlock();
      await AE.importFile(slot.id, f); if (AE.c(slot.id).file) AE.setCfg(slot.id, { name: f.name.replace(/\.[^.]+$/, '').slice(0, 28) });
    } });
    const drawQuick = () => quick.replaceChildren(...SLOTS.filter(x => !x.custom || AE.c(x.id).file || (AE.cfg[x.id] || {}).pick).map(x => x.id).map(id => {
      const on = AE.playing(id); return h('button', { class: 'pad' + (on ? ' play' : '') + (SLOT[id].custom ? ' mine' : ''), onclick: () => AE.toggle(id) }, on ? h('span', { class: 'lvl' }) : null, AE.c(id).name, h('small', null, SLOT[id].custom ? 'mon son' : on ? 'stop' : (SLOT[id].music ? 'musique' : '')));
    }), h('button', { class: 'pad add', onclick: () => addFile.click() }, '+ Ajouter mon son', h('small', null, 'MP3 / M4A')), addFile);
    AE.ls = AE.ls.filter(f => !f._quick); const qf = () => drawQuick(); qf._quick = 1; AE.on(qf); drawQuick();
    const rxBtn = h('button', { class: 'btn sm', style: 'width:100%', onclick: () => act(() => B.update(withExtra({ extra: { reactions: !(S && S.extra.reactions !== false) } }))) });
    const side = h('div', { class: 'panel d-side' }, h('h3', null, 'Scores'), h('div', { class: 'scorebox' }, sb('plato'), sb('einstein')),
      h('h3', { style: 'margin-top:14px' }, 'Panneaux + son pour le public'), h('div', { class: 'g2' }, signBtns), h('div', { class: 'row', style: 'margin-top:6px;gap:6px;flex-wrap:wrap' }, h('small', { class: 'help', style: 'margin:0' }, 'Changer le son :'), SIGNS.map(([t, snd, ic]) => h('button', { class: 'btn sm ghost', onclick: () => openPicker(snd, () => AE.emit()), 'aria-label': 'Changer le son de ' + t }, ic + ' ✎'))), h('div', { style: 'margin-top:8px' }, rxBtn),
      h('h3', { style: 'margin-top:14px' }, 'Sons (toucher = jouer / arrêter)'), quick);

    // ---- 3. drawers: everything else, closed by default ----
    const drawer = (id, title, hint, ...kids) => h('div', { class: 'panel' }, h('h3', null, title), ...kids);
    // sounds
    const pads = h('div', { class: 'pads' });
    const drawPads = () => pads.replaceChildren(...SLOTS.filter(s => !s.custom || AE.c(s.id).file).map(s => {
      const c = AE.c(s.id), on = AE.playing(s.id), has = !!AE.bufs[s.id];
      return h('button', { class: 'pad' + (s.music ? ' music' : '') + (on ? ' play' : '') + (!has && AE.ready && !AE.loading ? ' missing' : ''), onclick: () => AE.toggle(s.id) }, on ? h('span', { class: 'lvl' }) : null, c.name, h('small', null, (c.loop ? 'boucle · ' : '') + (c.file ? 'ton fichier' : AE.label(s.id).src)));
    }));
    AE.ls = AE.ls.filter(f => !f._pads); const pf = () => drawPads(); pf._pads = 1; AE.on(pf); drawPads();
    const master = h('input', { type: 'range', min: 0, max: 1, step: 0.01, value: store.get('ts_master', 0.9), style: 'width:140px', oninput: e => AE.setMaster(+e.target.value), 'aria-label': 'Volume général' });
    const duckBtn = h('button', { class: 'btn sm', onclick: () => AE.duck(!AE.ducked) });
    const updDuck = () => { duckBtn.textContent = AE.ducked ? 'Musique : basse (parole)' : 'Musique : normale'; duckBtn.className = 'btn sm ' + (AE.ducked ? 'blue' : ''); };
    AE.ls = AE.ls.filter(f => !f._duck); updDuck._duck = 1; AE.on(updDuck); updDuck();
    const dSounds = h('div', null,
      h('div', { class: 'row', style: 'margin-top:10px' }, h('span', { class: 'pill' }, 'Volume', master), duckBtn, h('button', { class: 'btn sm', onclick: () => AE.test() }, 'Tester le son'), h('button', { class: 'btn sm', onclick: () => AE.stopMusic(1.2) }, 'Couper la musique en cours')));
    // screen
    const sceneBtns = [['welcome', 'Accueil + QR'], ['intro', 'Intro animée'], ['title', 'Logo'], ['contestants', 'Candidats'], ['rules', 'Règles'], ['round', 'Manche'], ['vote', 'Vote'], ['results', 'Résultats'], ['box', 'Boîte'], ['reveal', 'Révélation'], ['call', 'Choix candidat'], ['scores', 'Scores'], ['stats', 'Stats public'], ['qr', 'QR plein écran'], ['winner', 'Gagnant'], ['end', 'Fin'], ['blank', 'Écran noir']]
      .map(([k, l]) => h('button', { class: 'btn sm', 'data-k': k, onclick: () => act(() => B.update({ scene: k })) }, l));
    const hlBtns = [['plato', 'Focus Platon', 'orange'], ['einstein', 'Focus Einstein', 'blue'], [null, 'Les deux', '']].map(([k, l, c]) => h('button', { class: 'btn sm ' + c, onclick: () => act(() => B.update(withExtra({ scene: 'contestants', extra: { highlight: k } }))) }, l));
    const cap = h('input', { type: 'text', placeholder: 'Texte du bandeau (ex. : Next round after the break!)', 'aria-label': 'Bandeau' });
    const dScreen = drawer('screen', 'Écran projeté', 'changer l’écran, bandeau, réactions',
      h('div', { class: 'g3' }, sceneBtns), h('div', { class: 'g3', style: 'margin-top:8px' }, hlBtns),
      h('div', { class: 'g3', style: 'margin-top:8px' }, ['CHEER!', 'SILENCE...'].map(mkCue)),
      h('div', { class: 'row', style: 'margin-top:10px' }, h('div', { class: 'grow' }, cap), h('button', { class: 'btn sm gold', onclick: () => act(() => B.update({ caption: cap.value.trim() || null })) }, 'Afficher'), h('button', { class: 'btn sm', onclick: () => { cap.value = ''; act(() => B.update({ caption: null })); } }, 'Effacer')));
    // manual vote + verdict
    const q = h('input', { type: 'text', value: 'TRUTH or LIE?', 'aria-label': 'Question du vote' });
    const secs = h('select', { 'aria-label': 'Durée' }, durOpts()); secs.value = String(cfg.voteSec);
    const openB = h('button', { class: 'btn green', onclick: () => { if (cfg.autoSound !== false) AE.play('bed'); act(async () => { await B.openVote(q.value.trim() || 'TRUTH or LIE?', ['TRUTH', 'LIE'], +secs.value); await markPoll(); }); } }, 'Ouvrir');
    const closeB = h('button', { class: 'btn red', onclick: () => { if (cfg.autoSound !== false) { AE.stopMusic(0.4); AE.play('timeup'); } act(() => B.closeVote()); } }, 'Fermer');
    const objIn = h('input', { type: 'text', placeholder: 'Objet révélé (ex. : VR headset)', 'aria-label': 'Objet révélé' });
    const dManual = drawer('manual', 'Hors conducteur', 'vote, verdict et points à la main',
      h('label', { class: 'f' }, 'Question', q), h('div', { class: 'row', style: 'margin-top:8px' }, h('div', { class: 'grow' }, secs), openB, closeB, h('button', { class: 'btn', onclick: () => act(() => B.showResults()) }, 'Résultats')),
      h('label', { class: 'f', style: 'margin-top:12px' }, 'Verdict', objIn), h('div', { class: 'g2', style: 'margin-top:8px' },
        h('button', { class: 'btn green', onclick: () => { if (cfg.autoSound !== false) { AE.stopMusic(0.3); AE.play('truth'); } act(() => B.update(revealPatch('TRUTH', objIn.value.trim()))); } }, 'C’était VRAI'),
        h('button', { class: 'btn red', onclick: () => { if (cfg.autoSound !== false) { AE.stopMusic(0.3); AE.play('lie'); } act(() => B.update(revealPatch('LIE', objIn.value.trim()))); } }, 'C’était FAUX')));
    const dSteps = drawer('steps', 'Conducteur · ' + steps.length + ' étapes (toucher pour sauter)', '', list);
    side.append(dSounds);

    const big = (cls, label, fn) => h('button', { class: 'btn ' + cls, style: 'min-height:60px;font-size:18px', onclick: fn }, label);
    const curKey = () => S ? (S.round || 0) + (S.extra.sudden ? ':sd' : '') : '';
    deskUpd = () => {
      const st = steps[cur], nx = steps[cur + 1];
      curBox.replaceChildren(st ? h('div', { class: 'cur' }, h('div', { class: 'k' }, `Étape ${cur + 1} / ${steps.length}` + (st.round ? (st.tieOnly ? ' · Mort subite' : ` · Manche ${st.round}`) : '')), h('h2', null, st.title), h('p', null, st.note),
        st.sound ? h('div', { class: 'meta' }, h('span', { class: 'tag' }, '♪ ' + AE.c(st.sound).name)) : null,
        st.action === 'call' ? h('div', { class: 'g2', style: 'margin-top:12px' }, big('green', `${P[st.guesser].fr} dit TRUTH`, () => setCall('TRUTH')), big('red', `${P[st.guesser].fr} dit LIE`, () => setCall('LIE'))) : null,
        st.action === 'call' && S && S.extra.call && S.extra.call.key === curKey() ? h('p', { class: 'ok-line' }, '✓ Réponse enregistrée : ' + S.extra.call.choice) : null,
        st.action === 'reveal' && !st.answer ? h('div', { class: 'g2', style: 'margin-top:12px' }, big('green', 'C’était VRAI', () => liveReveal('TRUTH', st.object)), big('red', 'C’était FAUX', () => liveReveal('LIE', st.object))) : null,
        st.scoring ? h('details', { class: 'fix' }, h('summary', null, 'Corriger les points'), h('div', { class: 'g2', style: 'margin-top:8px' }, h('button', { class: 'btn sm', onclick: () => addScore(st.scoring.guesser, 1) }, `+1 ${P[st.scoring.guesser].fr}`), h('button', { class: 'btn sm', onclick: () => addScore(st.scoring.teller, 1) }, `+1 ${P[st.scoring.teller].fr}`))) : null)
        : h('div', { class: 'cur' }, h('div', { class: 'k' }, 'Prêt'), h('h2', null, 'Appuie sur SUIVANT pour commencer'), h('p', null, steps[0].note)));
      nextInfo.textContent = nx ? 'Ensuite : ' + nx.title : 'Dernière étape.';
      nextB.disabled = !nx;
      stepBtns.forEach((b, i) => { b.classList.toggle('now', i === cur); b.classList.toggle('done', i < cur); });
      const nowB = stepBtns[cur]; if (nowB && list.isConnected) { const lr = list.getBoundingClientRect(), br = nowB.getBoundingClientRect(); if (br.top < lr.top || br.bottom > lr.bottom) list.scrollTop += br.top - lr.top - 60; }
      if (S) {
        sceneBtns.forEach(b => b.classList.toggle('on', b.dataset.k === S.scene));
        scoreN.plato.textContent = S.scores.plato || 0; scoreN.einstein.textContent = S.scores.einstein || 0;
        closeB.disabled = !S.poll_open;
        voteTgl.textContent = S.poll_open ? '■ Fermer le vote' : '▶ Ouvrir le vote'; voteTgl.className = 'btn ' + (S.poll_open ? 'red' : 'green');
        const rxOn = S.extra.reactions !== false; rxBtn.textContent = 'Réactions du public 😂👏 : ' + (rxOn ? 'ON' : 'OFF'); rxBtn.className = 'btn sm ' + (rxOn ? 'green' : '');
        deskTally(); deskTimer();
      }
    };
    const showVote = () => { const st = steps[cur]; return !!S && !!S.poll_id && (S.poll_open || (st && st.round && ['open', 'close', 'call', 'results'].includes(st.action)) || (st && st.vbox)); };
    deskTimer = () => {
      if (!S) return;
      const chip = voteBox.querySelector('.vstat'); if (!chip) return;
      chip.replaceChildren(...[h('span', { class: 'tag ' + (S.poll_open ? 'live' : '') }, S.poll_open ? '● VOTE OUVERT' : 'Vote fermé'),
        S.poll_open && S.timer_end ? h('span', { class: 'timer-chip' }, Math.max(0, Math.ceil((Date.parse(S.timer_end) - B.now()) / 1000)) + ' s') : null,
        S.results_visible ? h('span', { class: 'tag' }, 'Résultats à l’écran') : null].filter(Boolean));
    };
    deskTally = () => {
      if (!showVote()) { voteBox.replaceChildren(); return; }
      const t = tallyData && tallyData.poll === S.poll_id ? tallyData : { counts: {}, total: 0 };
      voteBox.replaceChildren(h('div', { class: 'row' }, h('span', { class: 'big-n' }, t.total), h('span', { class: 'help', style: 'margin:0' }, t.total > 1 ? 'votes' : 'vote'), h('div', { class: 'vstat row', style: 'margin-left:auto' })),
        ...S.poll_options.map((o, i) => { const n = t.counts[o] || 0, pc = t.total ? Math.round(100 * n / t.total) : 0; return h('div', { class: 'bar' }, h('i', { style: `width:${pc}%;background:${optColor(o, i)}` }), h('span', null, optTxt(o)), h('span', null, n + ' · ' + pc + '%')); }));
      deskTimer();
    };
    setTimeout(deskUpd, 0);
    return h('div', { class: 'desk3' }, h('div', { class: 'col' }, main, dSteps), h('div', { class: 'col' }, side), h('div', { class: 'col' }, dScreen, dManual));
  }

  // ---------- Sons tab ----------
  let picker = null, pickerDone = null;
  function openPicker(id, done) {
    pickerDone = done;
    const fileIn = h('input', { type: 'file', accept: 'audio/*,.mp3,.m4a,.wav,.aac,.ogg', class: 'hidden', onchange: async e => { const f = e.target.files[0]; if (!f) return; if (!AE.ctx) await AE.unlock(); await AE.importFile(id, f); if (SLOT[id].custom && AE.c(id).file) AE.setCfg(id, { name: f.name.replace(/\.[^.]+$/, '').slice(0, 28) }); close(); } });
    const close = () => { AE.stopPreview(); if (picker) picker.remove(); picker = null; if (pickerDone) pickerDone(); };
    const cur = AE.c(id).file ? null : AE.pick(id);
    const item = x => h('div', { class: 'pk-it' + (x.key === cur ? ' cur' : '') },
      h('button', { class: 'btn sm pv', 'data-k': x.key, onclick: () => (AE.pv && AE.pv.k === x.key) ? AE.stopPreview() : AE.preview(x.key), 'aria-label': 'Écouter ' + x.name }, '▶'),
      h('div', { class: 'grow' }, h('div', { class: 'nm' }, x.name), h('div', { class: 'src' }, x.src + ' · ' + x.by + (x.src === 'Pixabay' ? ' · prévu pour : ' + x.type : ''))),
      x.key === cur ? h('span', { class: 'tag' }, 'actuel') : h('button', { class: 'btn sm gold', onclick: async () => { AE.stopPreview(); if (!AE.ctx) await AE.unlock(); await AE.choose(id, x.key); close(); } }, 'Choisir'));
    const mine = LIB.filter(x => x.key === 'px:' + id || x.key === 'dsp:' + id);
    picker = h('div', { class: 'pk-ov', onclick: e => { if (e.target === picker) close(); } }, h('div', { class: 'pk' },
      h('div', { class: 'row' }, h('h3', { style: 'margin:0' }, 'Remplacer : ' + AE.c(id).name), h('button', { class: 'btn sm', style: 'margin-left:auto', onclick: close }, 'Fermer')),
      h('button', { class: 'btn blue', style: 'width:100%;margin:10px 0', onclick: () => fileIn.click() }, '📁 Importer un fichier depuis l’appareil (MP3, M4A…)'), fileIn,
      mine.length ? h('h4', null, 'Sons prévus pour cet emplacement') : null, ...mine.map(item),
      h('h4', null, 'Sons Pixabay du site (' + LIB.filter(x => x.src === 'Pixabay').length + ')'), ...LIB.filter(x => x.src === 'Pixabay').map(item),
      h('h4', null, 'Sons créés pour le show (' + LIB.filter(x => x.src === 'Son créé').length + ')'), ...LIB.filter(x => x.src === 'Son créé').map(item)));
    document.body.append(picker); AE.emit();
  }

  AE.on(() => { if (picker) picker.querySelectorAll('.pv').forEach(b => { const p = AE.pv && AE.pv.k === b.dataset.k; b.textContent = p ? '■' : '▶'; b.classList.toggle('gold', p); }); });
  function Sounds() {
    const wrap = h('div', { class: 'lib' });
    const draw = () => wrap.replaceChildren(
      h('div', { class: 'warnbox' }, 'Chaque emplacement joue le son indiqué en dessous. « Changer » ouvre tous les sons du site (Pixabay et sons créés) : écoute avec ▶, puis « Choisir ». Tu peux aussi importer ton propre fichier. Les choix restent enregistrés sur CET appareil.'),
      ...SLOTS.filter(x => !x.custom || AE.c(x.id).file || (AE.cfg[x.id] || {}).pick).concat(SLOTS.filter(x => x.custom && !AE.c(x.id).file && !(AE.cfg[x.id] || {}).pick).slice(0, 1)).map(sl => {
        const c = AE.c(sl.id), on = AE.playing(sl.id), lb = AE.label(sl.id);
        const name = sl.custom ? h('input', { type: 'text', value: c.name, onchange: e => { AE.setCfg(sl.id, { name: e.target.value.trim() || sl.name }); } }) : h('div', { class: 'nm' }, c.name);
        return h('div', { class: 'it' },
          h('div', null, name, h('div', { class: 'src' }, '🎵 ' + lb.name + (lb.src ? ' — ' + lb.src : ''))),
          h('div', { class: 'row' }, h('button', { class: 'btn sm ' + (on ? 'gold' : ''), onclick: () => { AE.toggle(sl.id); } }, on ? 'Stop' : 'Écouter'),
            h('label', { class: 'row', style: 'font-size:13px;gap:4px' }, h('input', { type: 'checkbox', checked: c.loop, onchange: e => AE.setCfg(sl.id, { loop: e.target.checked }) }), 'boucle')),
          h('div', { class: 'vol' }, h('input', { type: 'range', min: 0, max: 1, step: 0.01, value: c.vol, oninput: e => AE.setVol(sl.id, +e.target.value), 'aria-label': 'Volume ' + c.name })),
          h('div', { class: 'row' }, h('button', { class: 'btn sm gold', onclick: () => openPicker(sl.id, draw) }, sl.custom && !c.file && !(AE.cfg[sl.id] || {}).pick ? '+ Ajouter un son' : 'Changer'),
            c.file || (AE.cfg[sl.id] || {}).pick ? h('button', { class: 'btn sm ghost', onclick: () => AE.resetSlot(sl.id).then(draw) }, sl.custom ? 'Retirer' : 'Son d’origine') : null));
      }));
    draw();
    AE.ls = AE.ls.filter(f => !f._lib); const lf = () => {
      if (picker) picker.querySelectorAll('.pv').forEach(b => { const p = AE.pv && AE.pv.k === b.dataset.k; b.textContent = p ? '■' : '▶'; b.classList.toggle('gold', p); });
      if (tab === 'sounds' && !picker && !wrap.contains(document.activeElement)) draw();
    }; lf._lib = 1; AE.on(lf);
    return h('div', { class: 'panel' }, h('h3', null, 'Bibliothèque sonore'), wrap);
  }

  // ---------- Manches tab ----------
  function Rounds() {
    const total = h('select', { onchange: e => { cfg.total = +e.target.value; saveCfg(); content(); } }, [3, 4, 5, 6, 7, 8, 9, 10].map(n => h('option', { value: n }, n + ' manches')));
    const vs = h('select', { onchange: e => { cfg.voteSec = +e.target.value; saveCfg(); } }, durOpts());
    const box = h('div', { class: 'rtable' });
    const content = () => {
      total.value = String(cfg.total); vs.value = String(cfg.voteSec);
      box.replaceChildren(...cfg.rounds.slice(0, cfg.total).map((r, i) => {
        const upd = (k, v) => { r[k] = v; saveCfg(); };
        return h('div', { class: 'rrow' }, h('div', { class: 'n' }, i + 1),
          h('select', { onchange: e => upd('teller', e.target.value), 'aria-label': 'Qui ouvre la boîte' }, h('option', { value: 'plato' }, 'Platon ouvre'), h('option', { value: 'einstein' }, 'Einstein ouvre')),
          h('input', { type: 'text', value: r.object, placeholder: 'Objet, en anglais (affiché à l’écran)', onchange: e => upd('object', e.target.value.trim()), 'aria-label': 'Objet' }),
          h('select', { onchange: e => upd('answer', e.target.value), 'aria-label': 'Vérité ou mensonge' }, h('option', { value: 'TRUTH' }, 'dit la VÉRITÉ'), h('option', { value: 'LIE' }, 'MENT'), h('option', { value: 'LIVE' }, 'décide sur scène')),
          h('input', { class: 'notes', type: 'text', value: r.notes, placeholder: 'Idée de description / mensonge (aide-mémoire)', onchange: e => upd('notes', e.target.value.trim()), 'aria-label': 'Notes' }));
      }));
      [...box.children].forEach((row, i) => { const sel = row.querySelectorAll('select'); sel[0].value = cfg.rounds[i].teller; sel[1].value = cfg.rounds[i].answer; });
    };
    content();
    return h('div', { class: 'panel' }, h('h3', null, 'Préparation des manches (secret — visible seulement en régie)'),
      h('div', { class: 'g2', style: 'max-width:520px;margin-bottom:12px' }, h('label', { class: 'f' }, 'Nombre de manches', total), h('label', { class: 'f' }, 'Durée du vote', vs)), box,
      h('p', { class: 'help' }, 'Ces réglages construisent le conducteur (onglet Régie) et sont enregistrés sur cet appareil. Le nom de l’objet s’affiche à l’écran au moment du verdict. « Décide sur scène » = comme dans la vraie émission, le candidat choisit en direct ; tu touches VRAI ou FAUX au verdict.'),
      h('div', { class: 'row', style: 'margin-top:12px' }, h('button', { class: 'btn sm', onclick: () => { if (!confirm('Remplacer les manches par le script de l’équipe (6 boîtes) ?')) return; cfg.rounds = clone(DEF_ROUNDS); cfg.total = 6; saveCfg(); content(); toast('Script chargé'); } }, 'Recharger le script de l’équipe (6 boîtes)')),
      h('label', { class: 'row', style: 'font-weight:600;margin-top:14px' }, h('input', { type: 'checkbox', checked: !!cfg.suddenDeath, onchange: e => { cfg.suddenDeath = e.target.checked; saveCfg(); } }), 'Jouer une mort subite en cas d’égalité (le script finit sur 3–3, donc désactivé)'),
      tieBox(), creditsBox(),
      h('label', { class: 'f', style: 'margin-top:14px' }, 'Annonce de fin « la semaine prochaine » (vide = pas d’étape)', h('input', { type: 'text', value: cfg.teaser || '', onchange: e => { cfg.teaser = e.target.value.trim(); saveCfg(); } })));
    function tieBox() {
      const tb = cfg.tiebreak = cfg.tiebreak || { teller: 'plato', object: '', answer: 'LIVE', notes: '' };
      const upd = (k, v) => { tb[k] = v; saveCfg(); };
      const sel1 = h('select', { onchange: e => upd('teller', e.target.value) }, h('option', { value: 'plato' }, 'Platon ouvre'), h('option', { value: 'einstein' }, 'Einstein ouvre'));
      const sel2 = h('select', { onchange: e => upd('answer', e.target.value) }, h('option', { value: 'TRUTH' }, 'dit la VÉRITÉ'), h('option', { value: 'LIE' }, 'MENT'), h('option', { value: 'LIVE' }, 'décide sur scène'));
      sel1.value = tb.teller; sel2.value = tb.answer;
      return h('div', { class: 'rrow', style: 'margin-top:14px;border-color:var(--gold)' }, h('div', { class: 'n' }, 'MS'), sel1, h('input', { type: 'text', value: tb.object, placeholder: 'Objet de la mort subite (si égalité)', onchange: e => upd('object', e.target.value.trim()) }), sel2,
        h('p', { class: 'help notes', style: 'margin:0' }, 'Mort subite : jouée seulement si les scores sont à égalité après la dernière manche (SUIVANT la saute sinon).'));
    }
    function creditsBox() {
      return h('label', { class: 'f', style: 'margin-top:14px' }, 'Générique de fin (noms de l’équipe, affichés sur l’écran final)', h('input', { type: 'text', value: cfg.credits || '', placeholder: 'Host: … · Plato: … · Einstein: … · Régie: …', onchange: e => { cfg.credits = e.target.value.trim(); saveCfg(); } }));
    }
  }

  // ---------- Diapos tab ----------
  function Slides() {
    const box = h('div', { class: 'grid' });
    const draw = () => box.replaceChildren(...cfg.slides.map((d, i) => {
      const upd = (k, v) => { d[k] = v; saveCfg(); };
      const pos = h('select', { onchange: e => upd('pos', e.target.value), 'aria-label': 'Position' }, SLIDE_POS(cfg.total).map(([k, l]) => h('option', { value: k }, l)));
      const snd = h('select', { onchange: e => upd('sound', e.target.value || null), 'aria-label': 'Son' }, h('option', { value: '' }, 'Pas de son'), SLOTS.map(x => h('option', { value: x.id }, AE.c(x.id).name)));
      pos.value = d.pos || 'start'; snd.value = d.sound || '';
      return h('div', { class: 'rrow', style: 'grid-template-columns:44px minmax(0,1fr)' }, h('div', { class: 'n' }, i + 1),
        h('div', { class: 'grid' }, h('input', { type: 'text', value: d.title || '', placeholder: 'Titre (en anglais)', onchange: e => upd('title', e.target.value.trim()) }),
          h('textarea', { placeholder: 'Une idée par ligne (en anglais)', style: 'font-family:var(--text);font-size:16px;min-height:100px', onchange: e => upd('text', e.target.value) }, d.text || ''),
          h('div', { class: 'g2' }, h('label', { class: 'f' }, 'Place dans le show', pos), h('label', { class: 'f' }, 'Son à l’affichage', snd)),
          h('div', { class: 'row' }, h('button', { class: 'btn sm', onclick: () => { if (i) { cfg.slides.splice(i - 1, 0, cfg.slides.splice(i, 1)[0]); saveCfg(); draw(); } } }, '↑'), h('button', { class: 'btn sm', onclick: () => { if (i < cfg.slides.length - 1) { cfg.slides.splice(i + 1, 0, cfg.slides.splice(i, 1)[0]); saveCfg(); draw(); } } }, '↓'),
            h('button', { class: 'btn sm', onclick: () => act(() => B.update(withExtra({ scene: 'slide', extra: { slide: { title: d.title || '', lines: (d.text || '').split('\n').map(x => x.trim()).filter(Boolean) } } })), 'Affichée à l’écran') }, 'Afficher maintenant'),
            h('button', { class: 'btn sm ghost', onclick: () => { cfg.slides.splice(i, 1); saveCfg(); draw(); } }, 'Supprimer'))));
    }), h('button', { class: 'btn gold', onclick: () => { cfg.slides.push({ title: '', text: '', pos: 'start', sound: 'whoosh' }); saveCfg(); draw(); } }, '+ Ajouter une diapo'));
    draw();
    return h('div', { class: 'panel' }, h('h3', null, 'Diapos de présentation'), h('p', { class: 'help', style: 'margin:0 0 12px' }, 'Chaque diapo devient une étape du conducteur, à la place choisie : elle s’affiche sur l’écran projeté avec son son quand tu appuies sur SUIVANT. Les lignes apparaissent une par une.'), box);
  }

  // ---------- Réglages tab ----------
  function Settings() {
    const link = (label, url) => h('div', { class: 'row' }, h('div', { class: 'grow' }, h('div', { style: 'font-weight:800' }, label), h('code', null, url)), h('button', { class: 'btn sm', onclick: () => { try { navigator.clipboard.writeText(url).then(() => toast('Lien copié')); } catch (e) { toast(url); } } }, 'Copier'));
    const b = baseUrl(), L = LOCAL ? '?local' : '';
    const vurl = h('input', { type: 'url', value: (S && S.vote_url) || '', placeholder: 'Lien court (optionnel), ex. : https://bit.ly/thinkers' });
    const tgl = (k, label) => h('label', { class: 'row', style: 'font-weight:600' }, h('input', { type: 'checkbox', checked: cfg[k] !== false, onchange: e => { cfg[k] = e.target.checked; saveCfg(); } }), label);
    let armed = false; const resetB = h('button', { class: 'btn red', onclick: async () => { if (!armed) { armed = true; resetB.textContent = 'Confirmer : tout remettre à zéro ?'; setTimeout(() => { armed = false; resetB.textContent = 'Remettre le show à zéro'; }, 4000); return; } await act(async () => { await B.reset(); await B.update({ extra: { session: uuid() } }); }, 'Show remis à zéro'); cur = -1; store.set('ts_cur', -1); store.set('ts_t0', 0); armed = false; resetB.textContent = 'Remettre le show à zéro'; } }, 'Remettre le show à zéro');
    const newPin = h('input', { type: 'text', placeholder: 'Nouveau code (6 caractères min.)', autocapitalize: 'characters' });
    const io = h('textarea', { placeholder: 'Coller ici une configuration exportée…' });
    return h('div', { class: 'grid', style: 'max-width:900px' },
      h('div', { class: 'panel links grid' }, h('h3', null, 'Liens de l’émission'), link('Public (téléphones)', b + L), link('Écran projeté', b + L + '#screen'), link('Régie (cet écran)', b + L + '#admin'),
        !LOCAL ? link('Répétition hors ligne (même appareil)', b + '?local#admin') : null),
      h('div', { class: 'panel grid' }, h('h3', null, 'QR code'), h('label', { class: 'f' }, 'Adresse encodée dans le QR code', vurl), h('div', { class: 'row' }, h('button', { class: 'btn sm gold', onclick: () => act(() => B.update({ vote_url: vurl.value.trim() || null }), 'QR code mis à jour') }, 'Enregistrer'), h('span', { class: 'help' }, 'Vide = adresse du site.'))),
      h('div', { class: 'panel grid' }, h('h3', null, 'Conducteur imprimable'), h('p', { class: 'help', style: 'margin:0' }, 'Une feuille avec toutes les étapes, les sons et les répliques, pour l’équipe et la répétition.'), h('a', { class: 'btn sm gold', href: b + L + '#conducteur', target: '_blank', rel: 'noopener' }, 'Ouvrir le conducteur à imprimer')),
      h('div', { class: 'panel grid' }, h('h3', null, 'Automatismes'), tgl('autoSound', 'Le conducteur lance les sons automatiquement'), tgl('autoClose', 'Fermer le vote automatiquement à la fin du chrono')),
      h('div', { class: 'panel grid' }, h('h3', null, 'Sauvegarde de la préparation'), h('div', { class: 'row' }, h('button', { class: 'btn sm', onclick: () => { io.value = JSON.stringify({ cfg, sounds: AE.cfg }, null, 1); io.select(); } }, 'Exporter dans la zone'),
        h('button', { class: 'btn sm gold', onclick: () => { try { const d = JSON.parse(io.value); if (d.cfg) { cfg = Object.assign(clone(DEF_CFG), d.cfg); saveCfg(); } if (d.sounds) { AE.cfg = d.sounds; AE.save(); } toast('Configuration importée'); } catch (e) { toast('Texte invalide', true); } } }, 'Importer depuis la zone')), io,
        h('p', { class: 'help' }, 'Copie ce texte pour transférer la préparation (manches, réglages) sur un autre appareil. Les fichiers audio ne sont pas inclus.')),
      !LOCAL ? h('div', { class: 'panel grid' }, h('h3', null, 'Sécurité'), h('div', { class: 'row' }, h('div', { class: 'grow' }, newPin), h('button', { class: 'btn sm', onclick: async () => { const v = newPin.value.trim().toUpperCase(); if (v.length < 6) return toast('6 caractères minimum', true); const r = await act(() => B.setPin(v)); if (r) { B.pin = v; store.set('ts_pin', v); newPin.value = ''; toast('Code changé : ' + v); } } }, 'Changer le code admin')),
        h('button', { class: 'btn sm ghost', onclick: () => { store.set('ts_pin', ''); location.reload(); } }, 'Se déconnecter de la régie')) : null,
      h('p', { class: 'help' }, 'Version ' + VERSION + '. Raccourcis : Espace / flèche droite / PageDown = SUIVANT, flèche gauche / PageUp = retour, Échap = couper les sons. Une télécommande de présentation fonctionne aussi.'),
      h('div', { class: 'panel grid' }, h('h3', null, 'Zone sensible'), h('p', { class: 'help' }, 'Efface les votes, les scores et revient à l’écran d’accueil. À faire avant le vrai show, après les répétitions.'), resetB));
  }

  // boot
  if (LOCAL) start();
  else if (B.pin) { B.check(B.pin).then(ok => ok ? start() : lockScreen('Code enregistré refusé. Entre le code admin.'), () => start()); }
  else lockScreen();
}

// ================= PRINTABLE CUE SHEET =================
function CueSheet() {
  const root = $('#v-cuesheet');
  const cfg = Object.assign(clone(DEF_CFG), store.get('ts_cfg', {}));
  if (!Array.isArray(cfg.rounds) || cfg.rounds.length < 10) cfg.rounds = (cfg.rounds || []).concat(DEF_ROUNDS.slice((cfg.rounds || []).length));
  const st = buildSteps(cfg);
  const scn = { welcome: 'Accueil + QR', intro: 'Intro animée', title: 'Logo', contestants: 'Candidats', rules: 'Règles', round: 'Manche', vote: 'Vote', results: 'Résultats', box: 'Boîte', reveal: 'Verdict', scores: 'Scores', stats: 'Stats public', winner: 'Gagnant', end: 'Fin', slide: 'Diapo', call: 'Choix candidat' };
  const act = { open: 'Ouvre le vote', close: 'Ferme le vote', results: 'Résultats public', reveal: 'Révélation', call: 'Saisir la réponse du candidat' };
  root.append(h('div', { class: 'cs-head' }, h('div', null, h('h1', null, 'The Thinkers Show — conducteur'), h('p', null, `${cfg.total} manches · vote ${cfg.voteSec ? cfg.voteSec + ' s' : 'sans chrono'} · ${st.length} étapes`)), h('button', { class: 'no-print', onclick: () => window.print() }, 'Imprimer / PDF')),
    h('table', null, h('thead', null, h('tr', null, ['#', 'Étape', 'Ce qui se passe', 'Écran', 'Son', 'Action régie'].map(x => h('th', null, x)))),
      h('tbody', null, st.map((x, i) => h('tr', { class: x.tieOnly ? 'tie' : '' }, h('td', null, i + 1), h('td', null, h('b', null, x.title), x.tieOnly ? h('div', null, '(seulement si égalité)') : null), h('td', null, x.note || ''), h('td', null, scn[x.scene] || (x.action === 'results' ? 'Résultats' : x.action === 'reveal' ? 'Verdict' : x.action === 'open' ? 'Vote' : '—')), h('td', null, x.sound ? (SLOT[x.sound] ? SLOT[x.sound].name : x.sound) : '—'), h('td', null, act[x.action] || (x.stop ? 'Couper la musique' : '')))))),
    h('p', { class: 'cs-foot' }, 'Régie : SUIVANT = espace ou télécommande. Panneaux APPLAUSE! / LAUGH! dans l’onglet Régie. En cas de souci réseau : passer au vote à main levée et continuer le conducteur.'));
}

// ---------- boot ----------
if (LOCAL) window.__AE = AE; // rehearsal mode only: lets tests inspect the sound engine
['plato', 'einstein'].forEach(p => { const im = new Image(); im.onload = () => { ART[p] = PHOTO_SVG(p, im.src, P[p].glow); }; im.src = 'img/' + p + '.jpg'; });
(async () => {
  if (VIEW === 'cuesheet') { CueSheet(); return; }
  try { await B.init(); } catch (e) { console.error(e); B.setConn(false); }
  if (VIEW === 'admin') Admin(); else if (VIEW === 'screen') Screen(); else if (VIEW === 'cuesheet') CueSheet(); else Phone();
})();
window.addEventListener('hashchange', () => location.reload());
})();
