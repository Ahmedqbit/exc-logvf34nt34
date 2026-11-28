'use strict';
/* Exc Log — offline workout tracker.
   Everything is stored on this device (localStorage). Use More → Export backup regularly. */

const APP_VERSION = '1.2.0';
const KEY = 'zellige-log-v1'; // storage key kept from the first version so existing data is not lost
const LB = 0.45359237;

const CATS = [
  { id: 'legs', name: 'Legs' },
  { id: 'push', name: 'Push' },
  { id: 'pull', name: 'Pull' },
  { id: 'core', name: 'Core' },
  { id: 'cardio', name: 'Cardio' },
];
const CAT = Object.fromEntries(CATS.map((c) => [c.id, c]));
const EQUIP = [
  ['dumbbell', 'Dumbbell'], ['barbell', 'Barbell'], ['cable', 'Cable'], ['machine', 'Machine'],
  ['kettlebell', 'Kettlebell'], ['plate', 'Plate'], ['bodyweight', 'Bodyweight'], ['cardio', 'Cardio'], ['other', 'Other'],
];
const EQ = Object.fromEntries(EQUIP);
const KINDS = [['weight', 'Weight × reps'], ['reps', 'Bodyweight reps'], ['time', 'Time (seconds)'], ['cardio', 'Cardio (minutes + km)']];
const KIND = Object.fromEntries(KINDS);
const catColor = (id) => `var(--c-${id})`;
const DEFAULT_SETTINGS = { sound: true, vibrate: true, wake: true, notify: false, lastExport: 0 };

const ICON = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  chev: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  workout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>',
  progress: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><path d="M4 16l5-5 4 3 7-8"/></svg>',
  history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  shuffle: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h4v4M4 20L20 4M20 16v4h-4M15 15l5 5M4 4l5 5"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
};

/* ---------------- small helpers ---------------- */
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = (n) => String(n).padStart(2, '0');
const localISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayISO = () => localISO(new Date());
const parseISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function fmtDate(iso) {
  const d = parseISO(iso);
  const y = d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : '';
  return `${DOW[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}${y}`;
}
const shortDate = (iso) => { const d = parseISO(iso); return `${d.getDate()} ${MON[d.getMonth()]}`; };
const daysBetween = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 86400000);
function agoText(iso) {
  const n = daysBetween(iso, todayISO());
  if (n <= 0) return 'today';
  if (n === 1) return 'yesterday';
  if (n < 7) return `${n} days ago`;
  if (n < 14) return '1 week ago';
  return `${Math.floor(n / 7)} weeks ago`;
}
function fmtClock(sec) {
  sec = Math.max(0, Math.round(sec));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}
function fmtDur(sec) {
  if (!sec) return '';
  if (sec < 60) return '<1 min';
  const m = Math.round(sec / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
}
const fmtSecs = (t) => (t < 60 ? `${t}s` : fmtClock(t));
const fmtN = (n) => (n == null || isNaN(n) ? '' : String(Math.round(n * 100) / 100));
function num(v) {
  if (v === '' || v == null) return null;
  const n = parseFloat(String(v).replace(',', '.'));
  return isNaN(n) ? null : n;
}
const convertW = (w, from, to) => (w == null || !from || !to || from === to ? w : from === 'lbs' ? w * LB : w / LB);
const toKg = (w, unit) => convertW(w, unit, 'kg');
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function grow(el) { el.style.height = 'auto'; el.style.height = `${el.scrollHeight + 2}px`; }
const hasVal = (s) => s.w != null || s.r != null || s.t != null || s.d != null;

/* ---------------- state ---------------- */
let S;
let EXMAP = new Map();
const UI = { open: {}, collapsed: {}, search: '', psearch: '', metric: {}, hfilter: 'all', editing: null, scroll: {}, prevHash: '', askResolve: null, exModalAdd: false };

function parseSets(spec) {
  const out = [];
  const part = (p) => {
    if (p[0] === 't') return { t: +p.slice(1) };
    const m = p.match(/^([\d.]*)x([\d?]+)$/);
    const o = {};
    if (m[1]) o.w = +m[1];
    o.r = m[2] === '?' ? null : +m[2];
    return o;
  };
  for (const tok of spec.trim().split(/\s+/)) {
    const [body, rep] = tok.split('*');
    const parts = body.split('>').map(part);
    for (let i = 0; i < (rep ? +rep : 1); i++) {
      const s = { ...parts[0], done: true };
      if (parts.length > 1) s.drops = parts.slice(1).map((p) => ({ ...p }));
      out.push(s);
    }
  }
  return out;
}

function seedState() {
  const exercises = window.SEED.exercises.map(([id, name, cat, eq, kind, unit, rest]) => ({ id, name, cat, eq, kind, unit, rest, archived: false }));
  const byId = Object.fromEntries(exercises.map((e) => [e.id, e]));
  const sessions = window.SEED.sessions.map(([date, cat, note, entries], i) => {
    const sid = 'seed' + i;
    return {
      id: sid, date, cat, note, start: null, end: null, dur: null, imported: true,
      entries: entries.map(([ex, spec, o = {}], j) => {
        const e = { id: `${sid}e${j}`, ex, unit: o.u || byId[ex].unit, rest: null, mode: 'normal', ss: null, note: o.n || '', orig: o.o || '', sets: parseSets(spec) };
        if (o.ss) { e.ss = `${sid}g${o.ss}`; e.mode = 'superset'; }
        if (e.sets.some((s) => s.drops)) e.mode = 'drop';
        return e;
      }),
    };
  });
  return { v: 1, exercises, sessions, active: null, settings: { ...DEFAULT_SETTINGS }, createdAt: Date.now() };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { S = JSON.parse(raw); migrate(); return; }
  } catch (e) { /* fall through to seed */ }
  S = seedState();
  save(true);
}
function migrate() {
  S.exercises = Array.isArray(S.exercises) ? S.exercises : [];
  S.sessions = Array.isArray(S.sessions) ? S.sessions : [];
  S.settings = { ...DEFAULT_SETTINGS, ...(S.settings || {}) };
  if (S.active && !Array.isArray(S.active.entries)) S.active = null;
}
let saveTimer;
function save(now) {
  clearTimeout(saveTimer);
  const write = () => {
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { toast('Could not save on this device — export a backup'); }
  };
  if (now) write(); else saveTimer = setTimeout(write, 250);
}
const reindex = () => { EXMAP = new Map(S.exercises.map((e) => [e.id, e])); };
const exName = (id) => EXMAP.get(id)?.name || 'Unknown exercise';

/* ---------------- derived data ---------------- */
const sessKey = (s) => s.date + '|' + String(s.end || s.start || 0).padStart(15, '0');
const sortedSessions = () => [...S.sessions].sort((a, b) => sessKey(b).localeCompare(sessKey(a)));
function exHistory(exId) {
  const out = [];
  for (const s of S.sessions) for (const e of s.entries) if (e.ex === exId) out.push({ s, e });
  return out.sort((a, b) => sessKey(a.s).localeCompare(sessKey(b.s)));
}
function lastDoneMap(excludeId) {
  const m = new Map();
  for (const s of S.sessions) {
    if (s.id === excludeId) continue;
    for (const e of s.entries) {
      const cur = m.get(e.ex);
      if (!cur || sessKey(cur.s) <= sessKey(s)) m.set(e.ex, { s, e });
    }
  }
  return m;
}
const lastEntryFor = (exId, excludeSid) => lastDoneMap(excludeSid).get(exId) || null;
function prevSameCat(sess) {
  return sortedSessions().find((s) => s.id !== sess.id && s.cat === sess.cat && s.date <= sess.date) || null;
}
function countSets(e) { return { done: e.sets.filter((s) => s.done).length, total: e.sets.length }; }
const ssPartner = (sess, e) => (e.ss ? sess.entries.find((x) => x.ss === e.ss && x.id !== e.id) || null : null);
const ssLeader = (sess, e) => (e.ss ? sess.entries.find((x) => x.ss === e.ss) || null : null);

function setText(s, kind) {
  if (kind === 'time') return s.t != null ? fmtSecs(s.t) : '—';
  if (kind === 'cardio') return [s.t != null ? `${fmtN(s.t / 60)} min` : null, s.d != null ? `${fmtN(s.d)} km` : null].filter(Boolean).join(' · ') || '—';
  if (s.t != null && s.r == null) return fmtSecs(s.t);
  const r = s.r == null ? '?' : s.r;
  if (s.w != null) return `${kind === 'reps' ? '+' : ''}${fmtN(s.w)}×${r}`;
  return String(r);
}
function entrySummary(e, ex) {
  const sets = e.sets;
  if (!sets.length || !ex) return '';
  if (ex.kind === 'weight') {
    const ws = sets.map((s) => s.w).filter((w) => w != null);
    const reps = sets.map((s) => (s.r == null ? '?' : s.r) + (s.drops?.length ? '+' + s.drops.map((d) => d.r ?? '?').join('+') : '')).join('·');
    if (!ws.length) return `${reps} reps`;
    const mn = Math.min(...ws), mx = Math.max(...ws);
    return `${mn === mx ? fmtN(mx) : fmtN(mn) + '–' + fmtN(mx)} ${e.unit} × ${reps}`;
  }
  if (ex.kind === 'reps') {
    if (sets.every((s) => s.t != null && s.r == null)) return sets.map((s) => fmtSecs(s.t)).join('·');
    return sets.map((s) => s.r ?? '?').join('·') + ' reps';
  }
  if (ex.kind === 'time') return sets.map((s) => fmtSecs(s.t || 0)).join('·');
  const t = sets.reduce((a, s) => a + (s.t || 0), 0), d = sets.reduce((a, s) => a + (s.d || 0), 0);
  return [t ? `${fmtN(t / 60)} min` : '', d ? `${fmtN(d)} km` : ''].filter(Boolean).join(' · ');
}
function entryMetrics(e, ex, unit) {
  const conv = (w) => convertW(w, e.unit || ex.unit, unit);
  let top = null, reps = 0, hasReps = false, vol = 0, e1rm = null, bestSet = null, time = 0, dist = 0, longest = null;
  for (const s of e.sets) {
    for (const p of [s, ...(s.drops || [])]) {
      if (p.r != null) { reps += p.r; hasReps = true; }
      const w = conv(p.w);
      if (w != null && p.r != null) vol += w * p.r;
    }
    const w = conv(s.w);
    if (w != null) {
      top = top == null ? w : Math.max(top, w);
      if (s.r) { const est = w * (1 + s.r / 30); e1rm = e1rm == null ? est : Math.max(e1rm, est); }
    }
    if (s.r != null) bestSet = bestSet == null ? s.r : Math.max(bestSet, s.r);
    if (s.t != null) { time += s.t; longest = longest == null ? s.t : Math.max(longest, s.t); }
    if (s.d != null) dist += s.d;
  }
  return { top, reps: hasReps ? reps : null, vol: vol || null, e1rm, bestSet, time: time || null, dist: dist || null, longest };
}
function bestEver(exId, sess, skipSet) {
  let kg = null, reps = null;
  const all = S.sessions.filter((s) => s.id !== sess.id).concat([sess]);
  for (const s of all) for (const e of s.entries) {
    if (e.ex !== exId) continue;
    for (const st of e.sets) {
      if (st === skipSet || (s === sess && !st.done)) continue;
      if (st.w != null) { const k = toKg(st.w, e.unit); kg = kg == null ? k : Math.max(kg, k); }
      if (st.r != null) reps = reps == null ? st.r : Math.max(reps, st.r);
    }
  }
  return { kg, reps };
}

/* ---------------- entries & sets ---------------- */
function planned(src) {
  const s = { w: null, r: null, t: null, d: null, done: false };
  if (src) {
    s.pw = src.w ?? null; s.pr = src.r ?? null; s.pt = src.t ?? null; s.pd = src.d ?? null;
    if (src.drops?.length) s.drops = src.drops.map((d) => ({ w: null, r: null, pw: d.w ?? null, pr: d.r ?? null }));
  }
  return s;
}
function addDropRow(s) {
  s.drops = s.drops || [];
  const base = s.drops.length ? s.drops[s.drops.length - 1] : s;
  const w = base.w ?? base.pw;
  s.drops.push({ w: null, r: null, pw: w != null ? Math.round(w * 0.75 * 2) / 2 : null, pr: null });
}
function makeEntry(exId, sess) {
  const ex = EXMAP.get(exId);
  const last = lastEntryFor(exId, sess.id);
  const e = { id: uid(), ex: exId, unit: last?.e.unit || ex.unit, rest: last?.e.rest ?? ex.rest ?? 90, mode: 'normal', ss: null, note: '', sets: [] };
  const src = last ? last.e.sets : null;
  const n = src ? Math.min(Math.max(src.length, 1), 20) : ex.kind === 'cardio' ? 1 : 3;
  for (let i = 0; i < n; i++) e.sets.push(planned(src ? src[i] : null));
  if (last && last.e.mode === 'drop' && (ex.kind === 'weight' || ex.kind === 'reps')) {
    e.mode = 'drop';
    e.sets.forEach((s) => { if (!s.drops?.length) addDropRow(s); });
  } else e.sets.forEach((s) => delete s.drops);
  return e;
}
function resize(e, n) {
  while (e.sets.length < n) {
    const prev = e.sets[e.sets.length - 1];
    const s = planned(prev ? { w: prev.w ?? prev.pw, r: prev.r ?? prev.pr, t: prev.t ?? prev.pt, d: prev.d ?? prev.pd } : null);
    if (e.mode === 'drop') addDropRow(s);
    e.sets.push(s);
  }
  e.sets.length = n;
}
function fillPlanned(s) {
  if (s.w == null && s.pw != null) s.w = s.pw;
  if (s.r == null && s.pr != null) s.r = s.pr;
  if (s.t == null && s.pt != null) s.t = s.pt;
  if (s.d == null && s.pd != null) s.d = s.pd;
}
function isComplete(s, kind) {
  if (kind === 'time') return s.t != null;
  if (kind === 'cardio') return s.t != null || s.d != null;
  return s.r != null || s.t != null;
}
function cleanSession(sess) {
  for (const e of sess.entries) {
    e.sets = e.sets.filter((s) => s.done || hasVal(s)).map((s) => {
      const o = {};
      for (const k of ['w', 'r', 't', 'd']) if (s[k] != null) o[k] = s[k];
      const dr = (s.drops || []).filter(hasVal).map((d) => { const x = {}; if (d.w != null) x.w = d.w; if (d.r != null) x.r = d.r; return x; });
      if (dr.length) o.drops = dr;
      o.done = true;
      return o;
    });
  }
  sess.entries = sess.entries.filter((e) => e.sets.length);
  for (const e of sess.entries) {
    if (e.ss && !sess.entries.some((x) => x !== e && x.ss === e.ss)) { e.ss = null; e.mode = 'normal'; }
    if (e.mode === 'drop' && !e.sets.some((s) => s.drops)) e.mode = 'normal';
  }
  for (const k of ['rest', 'sort', 'seed', 'showAll', 'lastRest', '_new']) delete sess[k];
  return sess;
}
const clone = (o) => JSON.parse(JSON.stringify(o));
const curSess = () => (route()[0] === 'edit' ? UI.editing : S.active);
const isEditRoute = () => route()[0] === 'edit';
function persist() { if (!isEditRoute()) save(); }
const findEntry = (id) => curSess()?.entries.find((e) => e.id === id);

function linkPartner(e, pid, sess) {
  const old = ssPartner(sess, e);
  if (old) { old.ss = null; old.mode = 'normal'; }
  if (!pid) { e.ss = null; return; }
  let p = sess.entries.find((x) => x.ex === pid);
  if (p && p.ss && p.ss !== e.ss) { const pp = ssPartner(sess, p); if (pp) { pp.ss = null; pp.mode = 'normal'; } }
  if (!p) p = makeEntry(pid, sess);
  const g = e.ss || uid();
  e.ss = g; p.ss = g; e.mode = 'superset'; p.mode = 'superset';
  sess.entries = sess.entries.filter((x) => x !== p);
  sess.entries.splice(sess.entries.indexOf(e) + 1, 0, p);
  resize(p, e.sets.length);
  [e, p].forEach((en) => en.sets.forEach((s) => delete s.drops));
  UI.open[p.id] = true;
}
function unlink(sess, e) {
  const p = ssPartner(sess, e);
  e.ss = null; e.mode = 'normal';
  if (p) { p.ss = null; p.mode = 'normal'; }
}

function addExercise(exId) {
  const sess = curSess();
  if (!sess || sess.entries.some((e) => e.ex === exId)) return;
  const e = makeEntry(exId, sess);
  sess.entries.push(e);
  UI.open[e.id] = true;
  const last = lastEntryFor(exId, sess.id);
  if (last?.e.ss) {
    const pe = last.s.entries.find((x) => x.ss === last.e.ss && x.id !== last.e.id);
    if (pe && EXMAP.has(pe.ex) && !sess.entries.some((x) => x.ex === pe.ex)) {
      linkPartner(e, pe.ex, sess);
      toast(`Added as a superset with ${exName(pe.ex)}, like last time`);
    }
  }
  persist();
  render();
}

function tickSet(e, i) {
  const sess = curSess();
  const s = e.sets[i];
  const p = e.mode === 'superset' ? ssPartner(sess, e) : null;
  const targets = [[e, s]];
  if (p && p.sets[i]) targets.push([p, p.sets[i]]);
  if (s.done) {
    targets.forEach(([, st]) => { st.done = false; });
  } else {
    for (const [en, st] of targets) {
      const ex = EXMAP.get(en.ex);
      fillPlanned(st);
      if (!isComplete(st, ex.kind)) {
        toast(`Enter ${ex.kind === 'time' ? 'seconds' : ex.kind === 'cardio' ? 'minutes or km' : 'reps'} for ${ex.name} first`);
        render();
        return;
      }
    }
    for (const [en, st] of targets) {
      st.done = true;
      if (st.drops) { st.drops.forEach(fillPlanned); st.drops = st.drops.filter(hasVal); if (!st.drops.length) delete st.drops; }
      checkPR(en, st, sess);
    }
    if (!isEditRoute()) startRest(e.rest);
  }
  persist();
  render();
}
function checkPR(en, st, sess) {
  const ex = EXMAP.get(en.ex);
  const best = bestEver(ex.id, sess, st);
  if (ex.kind === 'weight' && st.w != null && best.kg != null && toKg(st.w, en.unit) > best.kg + 1e-6) {
    toast(`New best for ${ex.name}: ${fmtN(st.w)} ${en.unit}`, 'pr');
  } else if (ex.kind === 'reps' && st.r != null && best.reps != null && st.r > best.reps) {
    toast(`New best set for ${ex.name}: ${st.r} reps`, 'pr');
  }
}

/* ---------------- timers, sound, wake lock ---------------- */
let actx = null;
function ensureAudio() {
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
  } catch (e) { /* no audio */ }
}
function beep() {
  if (!actx) return;
  const t = actx.currentTime;
  [0, 0.28, 0.56].forEach((o, i) => {
    const osc = actx.createOscillator(), g = actx.createGain();
    osc.frequency.value = i === 2 ? 1320 : 880;
    g.gain.setValueAtTime(0.0001, t + o);
    g.gain.exponentialRampToValueAtTime(0.5, t + o + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + o + 0.22);
    osc.connect(g).connect(actx.destination);
    osc.start(t + o);
    osc.stop(t + o + 0.25);
  });
}
function restAlert() {
  if (S.settings.vibrate && navigator.vibrate) navigator.vibrate([400, 150, 400, 150, 700]);
  if (S.settings.sound) beep();
  if (S.settings.notify && document.hidden && 'Notification' in window && Notification.permission === 'granted' && navigator.serviceWorker) {
    navigator.serviceWorker.ready.then((r) => r.showNotification('Rest over', {
      body: 'Time for your next set', tag: 'rest', renotify: true, vibrate: [400, 150, 400], icon: 'icons/icon-192.png', badge: 'icons/icon-192.png',
    })).catch(() => {});
  }
}
function startRest(sec) {
  const a = S.active;
  if (!a) return;
  sec = Math.max(0, Math.round(sec || 0));
  a.lastRest = sec || a.lastRest || 90;
  if (!sec) return;
  a.rest = { end: Date.now() + sec * 1000, dur: sec, alerted: false };
  save();
  renderDock();
  updateTimers();
}
let wakeLock = null;
async function updateWake() {
  const want = !!S.active && S.settings.wake && document.visibilityState === 'visible';
  try {
    if (want && !wakeLock && 'wakeLock' in navigator) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } else if (!want && wakeLock) {
      await wakeLock.release();
      wakeLock = null;
    }
  } catch (e) { wakeLock = null; }
}
function updateTimers() {
  const a = S.active;
  if (!a) return;
  const now = Date.now();
  const wk = fmtClock((now - a.start) / 1000);
  for (const id of ['wtimer', 'wtimer2', 'dock-wk']) { const el = document.getElementById(id); if (el) el.textContent = wk; }
  const r = a.rest;
  if (!r) return;
  const rem = (r.end - now) / 1000;
  const live = document.getElementById('rest-time');
  if (live) live.textContent = rem > 0 ? fmtClock(Math.ceil(rem)) : 'Go!';
  const bar = document.getElementById('dock-bar');
  if (bar) bar.style.width = `${rem > 0 ? 100 * (1 - rem / r.dur) : 100}%`;
  if (rem <= 0 && !r.alerted) {
    r.alerted = true;
    save();
    if (rem > -30) restAlert();
    document.getElementById('rest-live')?.classList.add('over');
  }
  if (rem <= -10) { a.rest = null; save(); renderDock(); }
}

/* ---------------- routing & rendering ---------------- */
const route = () => location.hash.replace(/^#\/?/, '').split('/');
const go = (h) => { location.hash = h; };
function goBack(to) {
  if (normHash(UI.prevHash) === normHash(to)) history.back(); else go(to);
}

function render() {
  reindex();
  const [p0 = '', p1] = route();
  let html;
  if (p0 === 'workout') {
    if (!S.active) { location.replace('#/'); return; }
    html = viewWorkout(S.active, false);
  } else if (p0 === 'edit') {
    const sess = getEditing(p1);
    if (!sess) { location.replace('#/history'); return; }
    html = viewWorkout(sess, true);
  } else if (p0 === 'progress') html = p1 ? viewExercise(p1) : viewProgress();
  else if (p0 === 'history') html = p1 ? viewSession(p1) : viewHistory();
  else if (p0 === 'more') html = p1 === 'exercises' ? viewExercises() : viewMore();
  else html = viewHome();
  $('#app').innerHTML = html;
  renderNav(p0);
  renderDock(p0);
  afterRender();
  updateTimers();
}
function renderNav(p0) {
  const items = [
    [S.active ? '#/workout' : '#/', 'Workout', ICON.workout, p0 === '' || p0 === 'workout'],
    ['#/progress', 'Progress', ICON.progress, p0 === 'progress'],
    ['#/history', 'History', ICON.history, p0 === 'history' || p0 === 'edit'],
    ['#/more', 'More', ICON.more, p0 === 'more'],
  ];
  $('#nav').innerHTML = `<div class="nav-in">${items.map(([h, l, ic, on]) => `<a href="${h}" class="${on ? 'on' : ''}">${ic}<span>${l}</span></a>`).join('')}</div>`;
}
function renderDock(p0 = route()[0]) {
  const a = S.active;
  const show = !!a && p0 !== 'edit';
  document.body.classList.toggle('has-dock', show);
  if (!show) { $('#dock').innerHTML = ''; return; }
  const r = a.rest;
  const def = a.lastRest || 90;
  $('#dock').innerHTML = `<div class="dock"><div class="dock-bar" id="dock-bar"></div>
    <button class="dock-wk" data-act="goto-workout"><span class="lbl">${CAT[a.cat].name} · time</span><span class="t" id="dock-wk">0:00</span></button>
    <div class="dock-rest">${r
      ? `<div class="rest-live ${r.end <= Date.now() ? 'over' : ''}" id="rest-live"><span class="lbl">Rest</span><span id="rest-time"></span></div>
         <button class="rest-btn" data-act="rest-adj" data-d="-15">−15</button><button class="rest-btn" data-act="rest-adj" data-d="15">+15</button>
         <button class="rest-btn" data-act="rest-stop" aria-label="Stop rest">✕</button>`
      : `<button class="rest-start" data-act="rest-start">Start rest · ${fmtClock(def)}</button>`}</div></div>`;
}
function backBtn(to) { return `<button class="icon-btn" data-act="back" data-to="${to}" aria-label="Back">${ICON.back}</button>`; }

/* ---------------- Home ---------------- */
function viewHome() {
  const a = S.active;
  const lastBy = {};
  for (const s of sortedSessions()) if (!lastBy[s.cat]) lastBy[s.cat] = s;
  const counts = {};
  for (const x of S.exercises) if (!x.archived) counts[x.cat] = (counts[x.cat] || 0) + 1;
  const week = S.sessions.filter((s) => daysBetween(s.date, todayISO()) < 7).length;
  const unsaved = S.sessions.filter((s) => !s.imported && (s.end || 0) > (S.settings.lastExport || 0)).length;
  const recent = sortedSessions().slice(0, 3);
  return `
  <header class="home-head zellige">
    <div class="brand">Exc Log</div>
    <h1>${a ? 'Workout running' : 'Which day is it?'}</h1>
    <p>${fmtDate(todayISO())} · ${week} workout${week === 1 ? '' : 's'} in the last 7 days</p>
  </header>
  ${a ? `<button class="resume" data-act="resume"><div><b>${CAT[a.cat].name} day</b><span class="small">${a.entries.length} exercises · ${a.entries.reduce((n, e) => n + countSets(e).done, 0)} sets done · tap to continue</span></div><span class="big" id="wtimer2">0:00</span></button>` : ''}
  ${unsaved >= 5 ? `<div class="banner"><span>${unsaved} new workouts since your last backup.</span><button class="btn btn-sm btn-teal" data-act="export-json">Back up</button></div>` : ''}
  <div class="day-grid">${CATS.map((c) => {
    const last = lastBy[c.id];
    return `<button class="day-card ${a && a.cat === c.id ? 'is-active' : ''}" style="--c:${catColor(c.id)}" data-act="start" data-cat="${c.id}">
      <span class="name">${c.name}</span>
      <span><span class="last">${last ? `Last: ${fmtDate(last.date)} · ${agoText(last.date)}` : 'Not logged yet'}</span><br><span class="count">${counts[c.id] || 0} exercises</span></span>
    </button>`;
  }).join('')}</div>
  <div class="section"><div class="section-title">Recent</div><div class="list">${recent.map(sessCard).join('') || '<div class="empty">No workouts yet</div>'}</div></div>`;
}
function sessCard(s) {
  const names = s.entries.map((e) => exName(e.ex));
  const sets = s.entries.reduce((n, e) => n + e.sets.length, 0);
  return `<a class="card sess-card" href="#/history/${s.id}" style="text-decoration:none;color:inherit">
    <div class="sess-top"><span class="chip chip-cat" style="--c:${catColor(s.cat)}">${esc(CAT[s.cat]?.name || s.cat)}</span><span class="date">${fmtDate(s.date)}</span>
    <span class="right">${s.dur ? fmtDur(s.dur) + ' · ' : ''}${sets} sets</span></div>
    <div class="sess-names">${esc(names.join(' · '))}</div></a>`;
}

/* ---------------- Workout (live and edit) ---------------- */
function getEditing(id) {
  if (UI.editing && (UI.editing.id === id || (id === 'new' && UI.editing._new))) return UI.editing;
  if (id === 'new') return null;
  const s = S.sessions.find((x) => x.id === id);
  if (!s) return null;
  UI.editing = clone(s);
  return UI.editing;
}
function orderList(list, sess, lastMap) {
  const mode = sess.sort || 'fresh';
  const arr = [...list];
  if (mode === 'az') arr.sort((a, b) => a.name.localeCompare(b.name));
  else if (mode === 'shuffle') arr.sort((a, b) => hash(sess.seed + a.id) - hash(sess.seed + b.id));
  else arr.sort((a, b) => {
    const da = lastMap.get(a.id)?.s.date || '', db = lastMap.get(b.id)?.s.date || '';
    return da.localeCompare(db) || a.name.localeCompare(b.name);
  });
  return arr;
}
function groupHead(key, label, count) {
  return `<button class="group-head ${UI.collapsed[key] ? 'closed' : ''}" data-act="collapse" data-k="${key}">${esc(label)} <span class="count">${count}</span><span class="chev">${ICON.chev}</span></button>`;
}
function viewWorkout(sess, isEdit) {
  const cat = CAT[sess.cat] || CAT.push;
  const inSess = new Set(sess.entries.map((e) => e.ex));
  const lastMap = lastDoneMap(sess.id);
  const prev = prevSameCat(sess);
  const lastIds = new Set(prev ? prev.entries.map((e) => e.ex) : []);
  const q = UI.search.trim().toLowerCase();
  let pool = S.exercises.filter((x) => !x.archived || inSess.has(x.id));
  pool = q ? pool.filter((x) => x.name.toLowerCase().includes(q)) : pool.filter((x) => sess.showAll || x.cat === sess.cat || inSess.has(x.id));
  pool = orderList(pool, sess, lastMap);
  const card = (x) => exCard(x, sess, lastMap);
  const sort = sess.sort || 'fresh';
  const doneN = sess.entries.reduce((n, e) => n + countSets(e).done, 0);
  const totalN = sess.entries.reduce((n, e) => n + e.sets.length, 0);

  let body = '';
  if (q) {
    body = `<div class="section"><div class="section-title">Results · all days (${pool.length})</div><div class="ex-list">${pool.map(card).join('')
      || `<div class="empty">No match. <button class="link-btn" data-act="new-ex">Create “${esc(UI.search)}”</button></div>`}</div></div>`;
  } else {
    const lastList = pool.filter((x) => lastIds.has(x.id));
    const rest = pool.filter((x) => !lastIds.has(x.id));
    if (prev && lastList.length) {
      body += `<div class="section"><div class="last-box">${groupHead('last', `Done last ${cat.name} day · ${fmtDate(prev.date)}`, lastList.length)}
        ${UI.collapsed.last ? '' : `<p class="hint">You did these last time. Pick different ones below to mix it up, or tap + to repeat one.</p><div class="ex-list">${lastList.map(card).join('')}</div>`}</div></div>`;
    }
    for (const [eq, label] of EQUIP) {
      const items = rest.filter((x) => x.eq === eq);
      if (!items.length) continue;
      const k = 'eq-' + eq;
      body += `<div class="section">${groupHead(k, label, items.length)}${UI.collapsed[k] ? '' : `<div class="ex-list">${items.map(card).join('')}</div>`}</div>`;
    }
    if (!pool.length) body += `<div class="empty">No exercises for ${cat.name} day yet. <button class="link-btn" data-act="new-ex">Add one</button></div>`;
  }

  return `
  <header class="wk-head zellige">
    ${backBtn(isEdit ? (sess._new ? '#/history' : '#/history/' + sess.id) : '#/')}
    <div class="head-text"><div class="eyebrow small" style="opacity:.85;text-transform:uppercase;letter-spacing:.12em">${isEdit ? (sess._new ? 'Log past workout' : 'Editing ' + fmtDate(sess.date)) : fmtDate(sess.date)}</div><h1>${cat.name} day</h1></div>
    ${isEdit ? '' : '<div class="wk-timer" id="wtimer">0:00</div>'}
    <button class="btn btn-orange btn-sm" data-act="finish">${isEdit ? 'Save' : 'Finish'}</button>
  </header>
  ${isEdit ? `<div class="wk-edit-row">
      <label class="field">Date<input type="date" class="input" data-f="edate" value="${sess.date}" max="${todayISO()}"></label>
      <label class="field">Day<select class="input" data-f="ecat">${CATS.map((c) => `<option value="${c.id}" ${c.id === sess.cat ? 'selected' : ''}>${c.name}</option>`).join('')}</select></label>
    </div>` : ''}
  <div class="wk-strip">${sess.entries.length
    ? `<div class="stats">${sess.entries.length} exercise${sess.entries.length === 1 ? '' : 's'} · ${doneN}/${totalN} sets done</div>
       <div class="chips">${sess.entries.map((e) => `<button class="chip" data-act="jump" data-ex="${e.ex}">${esc(exName(e.ex))}</button>`).join('')}</div>`
    : `<div class="stats">Tap <b style="color:var(--orange)">+</b> on an exercise to add it. Ticking a set starts the rest timer.</div>`}</div>
  <div class="toolbar">
    <div class="search">${ICON.search}<input class="input" type="search" placeholder="Search all exercises" value="${esc(UI.search)}" data-f="search" autocomplete="off"></div>
    <div class="row">
      <div class="seg" role="group" aria-label="Order">
        <button class="${sort === 'fresh' ? 'on' : ''}" data-act="sort" data-v="fresh">Least recent</button>
        <button class="${sort === 'az' ? 'on' : ''}" data-act="sort" data-v="az">A–Z</button>
        <button class="${sort === 'shuffle' ? 'on' : ''}" data-act="sort" data-v="shuffle">${ICON.shuffle} Shuffle</button>
      </div>
      <button class="toggle-chip ${sess.showAll ? 'on' : ''}" data-act="showall">All days</button>
      <button class="toggle-chip" data-act="new-ex">+ New</button>
    </div>
  </div>
  ${body}
  ${isEdit ? `<div class="section"><label class="field">Session note<textarea class="input autogrow" rows="2" data-f="snote" placeholder="Optional">${esc(sess.note || '')}</textarea></label></div>` : ''}`;
}
function exCard(x, sess, lastMap) {
  const e = sess.entries.find((en) => en.ex === x.id);
  const last = lastMap.get(x.id);
  const otherCat = x.cat !== sess.cat;
  const meta = last ? `Last: ${esc(entrySummary(last.e, x))} · ${agoText(last.s.date)}` : 'Not logged yet';
  let right, panel = '', open = false;
  if (e) {
    const leader = ssLeader(sess, e);
    const isPartner = !!leader && leader.id !== e.id;
    const c = countSets(isPartner ? leader : e);
    open = UI.open[e.id] ?? true;
    right = `<span class="status-pill ${c.total && c.done === c.total ? 'complete' : ''}">${c.done}/${c.total}</span><span class="chev-btn">${ICON.chev}</span>`;
    if (open) {
      panel = isPartner
        ? `<div class="partner-link">Logged together in a superset with <button class="link-btn" data-act="jump" data-ex="${leader.ex}">${esc(exName(leader.ex))}</button></div>`
        : entryPanel(e, x, sess, lastEntryFor(x.id, sess.id));
    }
  } else {
    right = `<button class="plus" data-act="add" data-ex="${x.id}" aria-label="Add ${esc(x.name)}">+</button>`;
  }
  return `<div class="ex-card ${e ? 'is-in' : ''} ${open ? 'is-open' : ''}" id="card-${x.id}">
    <div class="ex-row" data-act="${e ? 'toggle' : 'add'}" data-ex="${x.id}" ${e ? `data-e="${e.id}"` : ''}>
      <div class="ex-main"><div class="ex-name">${esc(x.name)}${otherCat ? ` <span class="chip chip-cat" style="--c:${catColor(x.cat)}">${CAT[x.cat]?.name || ''}</span>` : ''}</div><div class="ex-meta">${meta}</div></div>
      <button class="info-btn" data-act="info" data-ex="${x.id}" aria-label="How to do ${esc(x.name)}">?</button>
      ${right}
    </div>${panel}</div>`;
}
function partnerOptions(selfId, selected) {
  return CATS.map((c) => {
    const items = S.exercises.filter((x) => x.cat === c.id && !x.archived && x.id !== selfId && x.kind !== 'cardio' && x.kind !== 'time');
    if (!items.length) return '';
    return `<optgroup label="${c.name}">${items.map((x) => `<option value="${x.id}" ${x.id === selected ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</optgroup>`;
  }).join('');
}
function entryPanel(e, x, sess, last) {
  const modesOk = x.kind === 'weight' || x.kind === 'reps';
  const partner = e.mode === 'superset' ? ssPartner(sess, e) : null;
  const px = partner ? EXMAP.get(partner.ex) : null;
  let h = '';
  if (modesOk) {
    h += `<div class="seg">${[['normal', 'Normal'], ['drop', 'Drop set'], ['superset', 'Superset']].map(([v, l]) =>
      `<button class="${e.mode === v ? 'on' : ''}" data-act="mode" data-e="${e.id}" data-v="${v}">${l}</button>`).join('')}</div>`;
  }
  if (e.mode === 'superset') {
    h += `<label class="field">Superset with<select class="input" data-f="partner" data-e="${e.id}"><option value="">Choose an exercise…</option>${partnerOptions(x.id, partner?.ex)}</select></label>`;
  }
  h += `<div class="panel-grid">
    <div class="field">${partner ? 'Rounds' : 'Sets'}<div class="stepper"><button data-act="nsets" data-e="${e.id}" data-d="-1" aria-label="Fewer sets">−</button><input inputmode="numeric" data-f="nsets" data-e="${e.id}" value="${e.sets.length}" aria-label="Number of sets"><button data-act="nsets" data-e="${e.id}" data-d="1" aria-label="More sets">+</button></div></div>
    <div class="field">Rest<div class="rest-inputs"><input class="num" inputmode="numeric" data-f="restm" data-e="${e.id}" value="${Math.floor((e.rest || 0) / 60)}" aria-label="Rest minutes"> m <input class="num" inputmode="numeric" data-f="rests" data-e="${e.id}" value="${(e.rest || 0) % 60}" aria-label="Rest seconds"> s</div></div>
    ${x.kind === 'weight' ? `<div class="field">Unit<div class="seg">${['kg', 'lbs'].map((u) => `<button class="${e.unit === u ? 'on' : ''}" data-act="unit" data-e="${e.id}" data-v="${u}">${u}</button>`).join('')}</div></div>` : ''}
  </div>`;
  if (last) h += `<div class="lasttime">Last time · ${fmtDate(last.s.date)}: <b>${esc(entrySummary(last.e, x))}</b>${last.e.note ? ' · ' + esc(last.e.note) : ''}</div>`;
  h += setsBlock(e, x, partner, px);
  h += `<label class="field">How did it go?<textarea class="input autogrow" rows="1" placeholder="Notes on this exercise (optional)" data-f="note" data-e="${e.id}">${esc(e.note)}</textarea></label>
    <div class="panel-actions"><button class="btn btn-sm btn-ghost-clay" data-act="remove" data-e="${e.id}">Remove exercise</button></div>`;
  if (e.orig) h += `<div class="note-orig">Original sheet entry: ${esc(e.orig)}</div>`;
  return `<div class="panel">${h}</div>`;
}
function fieldsHTML(e, x, i, s, j) {
  const dj = j == null ? '' : j;
  const inp = (f, val, ph, mode, unit) => `<div class="num-wrap"><input class="num" inputmode="${mode}" data-f="${f}" data-e="${e.id}" data-i="${i}" data-j="${dj}" value="${val == null ? '' : fmtN(val)}" placeholder="${ph == null ? '' : fmtN(ph)}" aria-label="${f}">${unit ? `<span class="unit">${unit}</span>` : ''}</div>`;
  switch (x.kind) {
    case 'weight': return inp('w', s.w, s.pw, 'decimal', e.unit) + '<span class="x">×</span>' + inp('r', s.r, s.pr, 'numeric', '');
    case 'reps': return inp('r', s.r, s.pr ?? null, 'numeric', '');
    case 'time': return inp('t', s.t, s.pt, 'numeric', 's');
    default: return inp('tm', s.t != null ? s.t / 60 : null, s.pt != null ? s.pt / 60 : null, 'decimal', 'min') + '<span class="x">·</span>' + inp('d', s.d, s.pd, 'decimal', 'km');
  }
}
function setsBlock(e, x, partner, px) {
  if (partner && px) {
    let h = `<div class="ss-legend"><span><span class="ss-tag">A</span>${esc(x.name)}</span><span><span class="ss-tag">B</span>${esc(px.name)}</span></div><div class="sets">`;
    e.sets.forEach((s, i) => {
      const ps = partner.sets[i];
      h += `<div class="ss-round ${s.done && (!ps || ps.done) ? 'done' : ''}">
        <div class="ss-head">Round ${i + 1}<button class="tick" data-act="tick" data-e="${e.id}" data-i="${i}" aria-label="Round ${i + 1} done">✓</button></div>
        <div class="ss-line k-${x.kind}"><span class="ss-tag">A</span>${fieldsHTML(e, x, i, s)}</div>
        ${ps ? `<div class="ss-line k-${px.kind}"><span class="ss-tag">B</span>${fieldsHTML(partner, px, i, ps)}</div>` : ''}
      </div>`;
    });
    return h + '</div>';
  }
  const labels = {
    weight: ['Set', `Weight (${e.unit})`, '', 'Reps', ''],
    reps: ['Set', 'Reps', ''],
    time: ['Set', 'Seconds', ''],
    cardio: ['Set', 'Minutes', '', 'Km', ''],
  }[x.kind];
  let h = `<div class="sets"><div class="sets-head k-${x.kind}">${labels.map((l) => `<span>${l}</span>`).join('')}</div>`;
  e.sets.forEach((s, i) => {
    h += `<div class="set-row k-${x.kind} ${s.done ? 'done' : ''}"><span class="set-n">${i + 1}</span>${fieldsHTML(e, x, i, s)}<button class="tick" data-act="tick" data-e="${e.id}" data-i="${i}" aria-label="Set ${i + 1} done">✓</button></div>`;
    (s.drops || []).forEach((d, j) => {
      h += `<div class="set-row drop k-${x.kind}"><span class="set-n" title="Drop">↳</span>${fieldsHTML(e, x, i, d, j)}<button class="del-drop" data-act="deldrop" data-e="${e.id}" data-i="${i}" data-j="${j}" aria-label="Remove drop">✕</button></div>`;
    });
    if (e.mode === 'drop') h += `<button class="link-btn add-drop" data-act="adddrop" data-e="${e.id}" data-i="${i}">+ drop</button>`;
  });
  return h + '</div>';
}

/* ---------------- finishing ---------------- */
function finishModal() {
  const a = S.active;
  const clean = cleanSession(clone(a));
  const sets = clean.entries.reduce((n, e) => n + e.sets.length, 0);
  const prs = findPRs(clean);
  const skipped = a.entries.reduce((n, e) => n + e.sets.filter((s) => !s.done && !hasVal(s)).length, 0);
  modal(`<h2>Finish ${CAT[a.cat].name} day</h2>
    <div class="sum-tiles">
      <div class="tile card"><div class="k">Time</div><div class="v">${fmtClock((Date.now() - a.start) / 1000)}</div></div>
      <div class="tile card"><div class="k">Exercises</div><div class="v">${clean.entries.length}</div></div>
      <div class="tile card"><div class="k">Sets</div><div class="v">${sets}</div></div>
    </div>
    ${prs.length ? `<div><div class="section-title">New bests</div>${prs.map((p) => `<div style="margin:4px 0"><span class="pr-badge">Best</span> ${esc(p)}</div>`).join('')}</div>` : ''}
    ${skipped ? `<p class="small">${skipped} empty set${skipped === 1 ? '' : 's'} that you did not tick will be left out.</p>` : ''}
    ${clean.entries.length ? '' : '<p>Nothing logged yet. Tick at least one set to save this workout.</p>'}
    <label class="field">Session note<textarea class="input autogrow" rows="2" id="finishNote" placeholder="Energy, injuries, how it felt…">${esc(a.note || '')}</textarea></label>
    <div class="btns">
      ${clean.entries.length ? '<button class="btn btn-orange btn-block" data-act="save-workout">Save workout</button>' : ''}
      <button class="btn btn-block" data-act="modal-close">Keep going</button>
      <button class="btn btn-ghost-clay btn-block" data-act="discard-workout">Discard workout</button>
    </div>`);
}
function findPRs(sess) {
  const out = [];
  for (const e of sess.entries) {
    const ex = EXMAP.get(e.ex);
    if (!ex) continue;
    let prevKg = null, prevReps = null;
    for (const s of S.sessions) {
      if (s.id === sess.id) continue;
      for (const pe of s.entries) if (pe.ex === e.ex) for (const st of pe.sets) {
        if (st.w != null) prevKg = Math.max(prevKg ?? -1, toKg(st.w, pe.unit));
        if (st.r != null) prevReps = Math.max(prevReps ?? -1, st.r);
      }
    }
    if (ex.kind === 'weight') {
      const tops = e.sets.filter((s) => s.w != null);
      if (!tops.length || prevKg == null) continue;
      const top = tops.reduce((a, s) => (toKg(s.w, e.unit) > toKg(a.w, e.unit) ? s : a));
      if (toKg(top.w, e.unit) > prevKg + 1e-6) out.push(`${ex.name}: ${fmtN(top.w)} ${e.unit}`);
    } else if (ex.kind === 'reps') {
      const best = Math.max(...e.sets.map((s) => s.r ?? 0));
      if (prevReps != null && best > prevReps) out.push(`${ex.name}: ${best} reps in a set`);
    }
  }
  return out;
}
function saveWorkout() {
  const a = S.active;
  a.note = $('#finishNote')?.value || '';
  const clean = cleanSession(clone(a));
  clean.end = Date.now();
  clean.dur = Math.round((clean.end - a.start) / 1000);
  S.sessions.push(clean);
  S.active = null;
  save(true);
  closeModal();
  updateWake();
  location.hash = '#/history/' + clean.id;
  toast('Workout saved');
}
function saveEdit() {
  const sess = UI.editing;
  const clean = cleanSession(clone(sess));
  if (!clean.entries.length) { toast('Log at least one set first'); return; }
  const i = S.sessions.findIndex((s) => s.id === clean.id);
  if (i >= 0) S.sessions[i] = clean; else S.sessions.push(clean);
  UI.editing = null;
  save(true);
  location.replace('#/history/' + clean.id);
  toast('Saved');
}
async function startDay(cat) {
  const a = S.active;
  if (a && a.cat !== cat) {
    const k = await ask(`${CAT[a.cat].name} day is running`, `You have a workout in progress with ${a.entries.length} exercise${a.entries.length === 1 ? '' : 's'}.`, [
      { k: 'switch', label: `Change it to ${CAT[cat].name} day`, cls: 'btn-orange' },
      { k: 'resume', label: `Back to ${CAT[a.cat].name} day` },
      { k: 'cancel', label: 'Cancel' },
    ]);
    if (k === 'switch') { a.cat = cat; save(); go('#/workout'); } else if (k === 'resume') go('#/workout');
    return;
  }
  if (!a) {
    S.active = { id: uid(), date: todayISO(), cat, start: Date.now(), end: null, dur: null, note: '', entries: [], sort: 'fresh', seed: 1, showAll: false, rest: null, lastRest: 90 };
    save(true);
    try { navigator.storage?.persist?.(); } catch (e) { /* ignore */ }
  }
  UI.search = '';
  updateWake();
  go('#/workout');
}
async function repeatSession(id) {
  const s = S.sessions.find((x) => x.id === id);
  if (!s) return;
  if (S.active) {
    const k = await ask('A workout is already running', 'Finish or discard it before repeating another one.', [{ k: 'go', label: 'Go to the running workout', cls: 'btn-orange' }, { k: 'cancel', label: 'Cancel' }]);
    if (k === 'go') go('#/workout');
    return;
  }
  const a = { id: uid(), date: todayISO(), cat: s.cat, start: Date.now(), end: null, dur: null, note: '', entries: [], sort: 'fresh', seed: 1, showAll: false, rest: null, lastRest: 90 };
  const groups = {};
  for (const e of s.entries) {
    if (!EXMAP.has(e.ex)) continue;
    const ne = makeEntry(e.ex, a);
    if (e.ss) { groups[e.ss] = groups[e.ss] || uid(); ne.ss = groups[e.ss]; ne.mode = 'superset'; ne.sets.forEach((st) => delete st.drops); }
    a.entries.push(ne);
  }
  S.active = a;
  save(true);
  updateWake();
  go('#/workout');
}

/* ---------------- Progress ---------------- */
function primaryMetricKey(kind) { return { weight: 'top', reps: 'reps', time: 'longest', cardio: 'dist' }[kind]; }
function weekStart(d) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
function viewProgress() {
  const n = S.sessions.length;
  const dates = S.sessions.map((s) => s.date).sort();
  const first = dates[0];
  const weeks = first ? Math.max(1, Math.ceil((daysBetween(first, todayISO()) + 1) / 7)) : 1;
  const thisWeek = localISO(weekStart(new Date()));
  const wk = S.sessions.filter((s) => s.date >= thisWeek).length;
  const sets = S.sessions.reduce((a, s) => a + s.entries.reduce((b, e) => b + e.sets.length, 0), 0);
  const catCounts = CATS.map((c) => [c, S.sessions.filter((s) => s.cat === c.id).length]);
  const maxCat = Math.max(1, ...catCounts.map(([, v]) => v));
  const q = UI.psearch.trim().toLowerCase();
  const groups = CATS.map((c) => {
    const list = S.exercises.filter((x) => x.cat === c.id && !x.archived && (!q || x.name.toLowerCase().includes(q)));
    if (!list.length) return '';
    const withH = list.map((x) => ({ x, h: exHistory(x.id) }));
    withH.sort((a, b) => (b.h.length ? 1 : 0) - (a.h.length ? 1 : 0) || (b.h.length ? sessKey(b.h[b.h.length - 1].s).localeCompare(sessKey(a.h[a.h.length - 1].s)) : 0) || a.x.name.localeCompare(b.x.name));
    return `<div class="section"><div class="section-title"><span class="dot" style="--c:${catColor(c.id)}"></span>${c.name}</div><div class="card">${withH.map(({ x, h }) => progRow(x, h)).join('')}</div></div>`;
  }).join('');
  return `
  <header class="page-head zellige"><div class="head-text"><div class="eyebrow">Since ${first ? fmtDate(first) : '—'}</div><h1>Progress</h1></div></header>
  <div class="section"><div class="tiles">
    <div class="tile card"><div class="k">Workouts</div><div class="v">${n}</div><div class="s">${(n / weeks).toFixed(1)} per week</div></div>
    <div class="tile card"><div class="k">This week</div><div class="v">${wk}</div><div class="s">since Monday</div></div>
    <div class="tile card"><div class="k">Sets logged</div><div class="v">${sets}</div><div class="s">all exercises</div></div>
  </div></div>
  <div class="section"><div class="section-title">Workouts per week</div><div class="card chart-card"><div class="chart" data-chart="weeks" style="height:170px"></div></div></div>
  <div class="section"><div class="section-title">By day</div><div class="card" style="padding:8px 14px">${catCounts.map(([c, v]) =>
    `<div class="hbar-row"><span>${c.name}</span><div class="hbar-track"><div class="hbar-fill" style="width:${(100 * v) / maxCat}%"></div></div><span class="n">${v}</span></div>`).join('')}</div></div>
  <div class="toolbar"><div class="search">${ICON.search}<input class="input" type="search" placeholder="Find an exercise" value="${esc(UI.psearch)}" data-f="psearch" autocomplete="off"></div></div>
  ${groups || '<div class="empty">No exercises match.</div>'}`;
}
function progRow(x, h) {
  if (!h.length) return `<a class="prog-row dim" href="#/progress/${x.id}"><div class="main"><div class="name">${esc(x.name)}</div><div class="sub">Not logged yet</div></div></a>`;
  const key = primaryMetricKey(x.kind);
  const ms = h.map(({ e }) => entryMetrics(e, x, x.unit));
  const series = ms.map((m) => m[key]).filter((v) => v != null);
  const last = h[h.length - 1];
  let best = '', cap = '';
  if (x.kind === 'weight') {
    const tops = ms.map((m) => m.top).filter((v) => v != null);
    best = tops.length ? `${fmtN(Math.round(Math.max(...tops) * 10) / 10)} ${x.unit}` : '—'; cap = 'best';
  } else if (x.kind === 'reps') {
    const b = ms.map((m) => m.bestSet).filter((v) => v != null);
    best = b.length ? `${Math.max(...b)}` : '—'; cap = 'best set';
  } else if (x.kind === 'time') {
    const b = ms.map((m) => m.longest).filter((v) => v != null);
    best = b.length ? fmtSecs(Math.max(...b)) : '—'; cap = 'longest';
  } else {
    const b = ms.map((m) => m.dist).filter((v) => v != null);
    best = b.length ? `${fmtN(Math.max(...b))} km` : '—'; cap = 'longest';
  }
  return `<a class="prog-row" href="#/progress/${x.id}"><div class="main"><div class="name">${esc(x.name)}</div><div class="sub">${h.length} session${h.length > 1 ? 's' : ''} · last ${agoText(last.s.date)}</div></div>${sparkline(series)}<div class="best">${best}<small>${cap}</small></div></a>`;
}
function sparkline(vals) {
  if (vals.length < 2) return '<svg class="spark" aria-hidden="true"></svg>';
  const w = 72, h = 28, p = 3;
  const mn = Math.min(...vals), mx = Math.max(...vals), span = mx - mn || 1;
  const pts = vals.map((v, i) => `${(p + (i * (w - 2 * p)) / (vals.length - 1)).toFixed(1)},${(h - p - ((v - mn) / span) * (h - 2 * p)).toFixed(1)}`);
  const [lx, ly] = pts[pts.length - 1].split(',');
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline points="${pts.join(' ')}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${lx}" cy="${ly}" r="2.5" fill="currentColor"/></svg>`;
}
const METRICS = {
  weight: [['top', 'Top weight'], ['e1rm', 'Est. 1-rep max'], ['vol', 'Volume'], ['reps', 'Total reps']],
  reps: [['reps', 'Total reps'], ['bestSet', 'Best set']],
  time: [['longest', 'Longest set'], ['time', 'Total time']],
  cardio: [['dist', 'Distance'], ['time', 'Time']],
};
function metricFmt(key, unit) {
  if (key === 'top' || key === 'e1rm') return (v) => `${fmtN(Math.round(v * 10) / 10)} ${unit}`;
  if (key === 'vol') return (v) => `${Math.round(v).toLocaleString()} ${unit}`;
  if (key === 'reps' || key === 'bestSet') return (v) => `${v} reps`;
  if (key === 'longest' || key === 'time') return (v) => fmtSecs(Math.round(v));
  return (v) => `${fmtN(v)} km`;
}
function viewExercise(id) {
  const x = EXMAP.get(id);
  if (!x) return `<header class="page-head zellige">${backBtn('#/progress')}<div class="head-text"><h1>Not found</h1></div></header>`;
  const h = exHistory(id);
  const unit = x.unit;
  const rows = h.map(({ s, e }) => ({ s, e, m: entryMetrics(e, x, unit) }));
  const opts = METRICS[x.kind];
  const metric = opts.some(([k]) => k === UI.metric[id]) ? UI.metric[id] : opts[0][0];
  const maxOf = (k) => { let b = null; for (const r of rows) if (r.m[k] != null && (b == null || r.m[k] > b.m[k])) b = r; return b; };
  const tile = (k, label, fmt) => { const b = maxOf(k); return `<div class="tile card"><div class="k">${label}</div><div class="v">${b ? fmt(b.m[k]) : '—'}</div><div class="s">${b ? fmtDate(b.s.date) : ''}</div></div>`; };
  let tiles = '';
  if (x.kind === 'weight') tiles = tile('top', 'Best weight', metricFmt('top', unit)) + tile('e1rm', 'Est. 1-rep max', metricFmt('e1rm', unit)) + tile('vol', 'Best volume', metricFmt('vol', unit));
  else if (x.kind === 'reps') tiles = tile('bestSet', 'Best set', (v) => `${v} reps`) + tile('reps', 'Most total reps', (v) => `${v}`);
  else if (x.kind === 'time') tiles = tile('longest', 'Longest set', fmtSecs) + tile('time', 'Most total time', fmtSecs);
  else tiles = tile('dist', 'Longest distance', (v) => `${fmtN(v)} km`) + tile('time', 'Longest time', (v) => fmtSecs(Math.round(v)));
  tiles += `<div class="tile card"><div class="k">Sessions</div><div class="v">${h.length}</div><div class="s">${h.length ? 'Last done ' + agoText(h[h.length - 1].s.date) : ''}</div></div>`;

  // mark new bests over time
  const prKey = primaryMetricKey(x.kind) === 'reps' ? 'bestSet' : primaryMetricKey(x.kind);
  let run = null;
  const prSet = new Set();
  rows.forEach((r, i) => { const v = r.m[prKey]; if (v == null) return; if (run != null && v > run + 1e-9) prSet.add(i); if (run == null || v > run) run = v; });
  UI.chartData = { id, metric, unit, points: rows.map((r, i) => ({ x: parseISO(r.s.date).getTime(), y: r.m[metric], date: r.s.date, pr: prSet.has(i) && metric === prKey })).filter((p) => p.y != null) };

  const hist = rows.map((r, i) => ({ ...r, i })).reverse().map(({ s, e, i }) => {
    const partner = e.ss ? s.entries.find((pe) => pe.ss === e.ss && pe.id !== e.id) : null;
    return `<div class="hist-entry"><div class="top"><a href="#/history/${s.id}">${fmtDate(s.date)}</a><span class="chip chip-cat" style="--c:${catColor(s.cat)}">${esc(CAT[s.cat]?.name || '')}</span>
      ${prSet.has(i) ? '<span class="pr-badge">New best</span>' : ''}${e.mode === 'drop' ? '<span class="chip">Drop set</span>' : ''}${partner ? `<span class="chip">Superset · ${esc(exName(partner.ex))}</span>` : ''}</div>
      ${setChips(e, x)}${e.note ? `<div class="small muted" style="margin-top:4px">${esc(e.note)}</div>` : ''}</div>`;
  }).join('');
  const unitNote = rows.some((r) => r.e.unit && r.e.unit !== unit && x.kind === 'weight') ? `<span>Older entries in ${unit === 'kg' ? 'lbs' : 'kg'} are converted to ${unit}.</span>` : '';
  return `
  <header class="page-head zellige">${backBtn('#/progress')}<div class="head-text"><div class="eyebrow">${esc(CAT[x.cat]?.name || '')} · ${esc(EQ[x.eq] || '')}</div><h1 class="wrap">${esc(x.name)}</h1></div>
    <button class="icon-btn" data-act="info" data-ex="${x.id}" aria-label="How to do it" style="font-weight:700;font-size:19px">?</button>
    <button class="icon-btn" data-act="edit-ex" data-ex="${x.id}" aria-label="Edit exercise">${ICON.edit}</button></header>
  <div class="section"><div class="tiles">${tiles}</div></div>
  ${h.length ? `<div class="section"><div class="seg" style="margin-bottom:10px">${opts.map(([k, l]) => `<button class="${k === metric ? 'on' : ''}" data-act="metric" data-ex="${id}" data-v="${k}">${l}</button>`).join('')}</div>
    <div class="card chart-card"><div class="chart" data-chart="ex"></div>
      <div class="chart-caption">${metric === prKey && prSet.size ? '<span class="key"><span class="dot" style="--c:var(--orange)"></span>New best</span>' : ''}${metric === 'e1rm' ? '<span>Estimated from your best set (Epley formula).</span>' : ''}${unitNote}</div></div></div>
    <div class="section"><div class="section-title">Every session</div><div class="card">${hist}</div></div>`
    : `<div class="empty">No sessions logged for this exercise yet.</div>`}`;
}
function setChips(e, x) {
  const u = x.kind === 'weight' ? `<span class="small muted" style="align-self:center">${e.unit}</span>` : '';
  return `<div class="setchips">${u}${e.sets.map((s) => `<span class="setchip">${setText(s, x.kind)}</span>${(s.drops || []).map((d) => `<span class="setchip drop">↳ ${setText(d, x.kind)}</span>`).join('')}`).join('')}</div>`;
}

/* ---------------- charts ---------------- */
function niceStep(x) { const e = Math.pow(10, Math.floor(Math.log10(x))); const f = x / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; }
function niceScale(mn, mx, zero) {
  if (zero) mn = 0;
  if (mn === mx) { mn = Math.max(0, mn - 1); mx = mx + 1; }
  const step = niceStep((mx - mn) / 4);
  return [Math.max(0, Math.floor(mn / step) * step), Math.ceil(mx / step) * step, step];
}
function drawLine(el, pts, fmtY) {
  const W = el.clientWidth || 320, H = el.clientHeight || 240;
  const m = { l: 46, r: 14, t: 14, b: 26 };
  if (!pts.length) { el.innerHTML = '<div class="empty">No data for this measure yet</div>'; return; }
  let x0 = Math.min(...pts.map((p) => p.x)), x1 = Math.max(...pts.map((p) => p.x));
  if (x0 === x1) { x0 -= 3 * 864e5; x1 += 3 * 864e5; }
  const [y0, y1, step] = niceScale(Math.min(...pts.map((p) => p.y)), Math.max(...pts.map((p) => p.y)));
  const X = (v) => m.l + ((v - x0) / (x1 - x0)) * (W - m.l - m.r);
  const Y = (v) => H - m.b - ((v - y0) / (y1 - y0 || 1)) * (H - m.t - m.b);
  let g = '<g class="grid">', ax = '<g class="axis">';
  for (let v = y0; v <= y1 + step / 2; v += step) {
    g += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}"/>`;
    ax += `<text x="${m.l - 8}" y="${Y(v) + 4}" text-anchor="end">${fmtN(v)}</text>`;
  }
  const nT = Math.min(4, pts.length);
  for (let i = 0; i < nT; i++) {
    const t = nT === 1 ? (x0 + x1) / 2 : x0 + ((x1 - x0) * i) / (nT - 1);
    ax += `<text x="${X(t)}" y="${H - 6}" text-anchor="${i === 0 && nT > 1 ? 'start' : i === nT - 1 && nT > 1 ? 'end' : 'middle'}">${shortDate(localISO(new Date(t)))}</text>`;
  }
  g += '</g>'; ax += '</g>';
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join('');
  const dots = pts.map((p) => `<circle class="pt ${p.pr ? 'pr' : ''}" cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="${p.pr ? 5.5 : 4.5}"/>`).join('');
  el.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="Progress chart">${g}${ax}<line class="cross" id="cross" visibility="hidden" y1="${m.t}" y2="${H - m.b}" x1="-10" x2="-10"/>${pts.length > 1 ? `<path class="series" d="${path}"/>` : ''}${dots}<rect x="0" y="0" width="${W}" height="${H}" fill="transparent" id="hit"/></svg><div class="tip" id="tip"></div>`;
  const tip = $('#tip', el), cross = $('#cross', el), hit = $('#hit', el);
  const show = (ev) => {
    const r = el.getBoundingClientRect();
    const px = ev.clientX - r.left;
    let best = pts[0];
    for (const p of pts) if (Math.abs(X(p.x) - px) < Math.abs(X(best.x) - px)) best = p;
    cross.setAttribute('x1', X(best.x)); cross.setAttribute('x2', X(best.x)); cross.setAttribute('visibility', 'visible');
    tip.innerHTML = `${fmtDate(best.date)}<br><b>${fmtY(best.y)}</b>${best.pr ? ' · new best' : ''}`;
    tip.style.left = `${Math.min(Math.max(X(best.x), 60), W - 60)}px`;
    tip.style.top = `${Y(best.y)}px`;
    tip.classList.add('on');
  };
  hit.addEventListener('pointermove', show);
  hit.addEventListener('pointerdown', show);
  hit.addEventListener('pointerleave', () => { tip.classList.remove('on'); cross.setAttribute('visibility', 'hidden'); });
}
function drawBars(el, data) {
  const W = el.clientWidth || 320, H = el.clientHeight || 170;
  const m = { l: 28, r: 8, t: 12, b: 24 };
  const [, y1, step] = niceScale(0, Math.max(1, ...data.map((d) => d.v)), true);
  const bw = (W - m.l - m.r) / data.length;
  const Y = (v) => H - m.b - (v / y1) * (H - m.t - m.b);
  let s = '<g class="grid">';
  for (let v = 0; v <= y1 + step / 2; v += step) s += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}"/>`;
  s += '</g><g class="axis">';
  for (let v = 0; v <= y1 + step / 2; v += step) s += `<text x="${m.l - 6}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
  data.forEach((d, i) => { if (i % 2 === data.length % 2 || data.length <= 6) s += `<text x="${m.l + bw * i + bw / 2}" y="${H - 6}" text-anchor="middle">${d.label}</text>`; });
  s += '</g>';
  data.forEach((d, i) => {
    if (!d.v) return;
    const x = m.l + bw * i + 3, w = Math.max(4, bw - 6), y = Y(d.v), h = H - m.b - y, r = Math.min(4, w / 2, h);
    s += `<path class="bar" d="M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z"/>`;
  });
  el.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="Workouts per week">${s}<rect id="hit" x="0" y="0" width="${W}" height="${H}" fill="transparent"/></svg><div class="tip" id="tip"></div>`;
  const tip = $('#tip', el), hit = $('#hit', el);
  const show = (ev) => {
    const r = el.getBoundingClientRect();
    const i = Math.max(0, Math.min(data.length - 1, Math.floor((ev.clientX - r.left - m.l) / bw)));
    const d = data[i];
    tip.innerHTML = `Week of ${d.label}<br><b>${d.v} workout${d.v === 1 ? '' : 's'}</b>`;
    tip.style.left = `${Math.min(Math.max(m.l + bw * i + bw / 2, 60), W - 60)}px`;
    tip.style.top = `${Y(d.v)}px`;
    tip.classList.add('on');
  };
  hit.addEventListener('pointermove', show);
  hit.addEventListener('pointerdown', show);
  hit.addEventListener('pointerleave', () => tip.classList.remove('on'));
}
function afterRender() {
  document.querySelectorAll('#app textarea.autogrow').forEach(grow);
  const ex = $('[data-chart="ex"]');
  if (ex && UI.chartData) drawLine(ex, UI.chartData.points, metricFmt(UI.chartData.metric, UI.chartData.unit));
  const wk = $('[data-chart="weeks"]');
  if (wk) {
    const ws = weekStart(new Date());
    const data = [];
    for (let k = 7; k >= 0; k--) {
      const a = new Date(ws); a.setDate(a.getDate() - 7 * k);
      const b = new Date(a); b.setDate(b.getDate() + 7);
      const A = localISO(a), B = localISO(b);
      data.push({ label: shortDate(A), v: S.sessions.filter((s) => s.date >= A && s.date < B).length });
    }
    drawBars(wk, data);
  }
}

/* ---------------- History ---------------- */
function viewHistory() {
  const f = UI.hfilter;
  let list = sortedSessions();
  if (f !== 'all') list = list.filter((s) => s.cat === f);
  let html = '', month = '';
  for (const s of list) {
    const d = parseISO(s.date);
    const mk = `${MONTH_LONG[d.getMonth()]} ${d.getFullYear()}`;
    if (mk !== month) { if (month) html += '</div></div>'; month = mk; html += `<div class="section"><div class="section-title">${mk}</div><div class="list">`; }
    html += sessCard(s);
  }
  if (month) html += '</div></div>';
  return `
  <header class="page-head zellige"><div class="head-text"><div class="eyebrow">${S.sessions.length} workouts</div><h1>History</h1></div>
    <button class="btn btn-sm btn-light" data-act="log-past">+ Log past</button></header>
  <div class="toolbar"><div class="seg">${[['all', 'All'], ...CATS.map((c) => [c.id, c.name])].map(([k, l]) => `<button class="${f === k ? 'on' : ''}" data-act="hfilter" data-v="${k}">${l}</button>`).join('')}</div></div>
  ${html || '<div class="empty">No workouts here yet.</div>'}`;
}
function viewSession(id) {
  const s = S.sessions.find((x) => x.id === id);
  if (!s) return `<header class="page-head zellige">${backBtn('#/history')}<div class="head-text"><h1>Not found</h1></div></header>`;
  const sets = s.entries.reduce((n, e) => n + e.sets.length, 0);
  const vol = s.entries.reduce((n, e) => { const x = EXMAP.get(e.ex); return x && x.kind === 'weight' ? n + (entryMetrics(e, x, 'kg').vol || 0) : n; }, 0);
  const prs = new Set(findPRsBefore(s));
  const entries = s.entries.map((e) => {
    const x = EXMAP.get(e.ex) || { name: 'Unknown exercise', kind: 'weight', unit: e.unit };
    const partner = e.ss ? s.entries.find((pe) => pe.ss === e.ss && pe.id !== e.id) : null;
    return `<div class="detail-entry"><div class="nm"><a href="#/progress/${e.ex}" style="color:inherit">${esc(x.name)}</a>
      ${prs.has(e.id) ? '<span class="pr-badge">New best</span>' : ''}${e.mode === 'drop' ? '<span class="chip">Drop set</span>' : ''}${partner ? `<span class="chip">Superset · ${esc(exName(partner.ex))}</span>` : ''}</div>
      ${setChips(e, x)}
      ${e.note ? `<div class="small" style="margin-top:4px">${esc(e.note)}</div>` : ''}
      ${e.orig ? `<div class="note-orig" style="margin-top:2px">Sheet: ${esc(e.orig)}</div>` : ''}</div>`;
  }).join('');
  return `
  <header class="page-head zellige">${backBtn('#/history')}<div class="head-text"><div class="eyebrow">${esc(CAT[s.cat]?.name || '')} day</div><h1>${fmtDate(s.date)}</h1></div></header>
  <div class="section"><div class="tiles">
    <div class="tile card"><div class="k">Duration</div><div class="v">${s.dur ? fmtDur(s.dur) : '—'}</div></div>
    <div class="tile card"><div class="k">Exercises</div><div class="v">${s.entries.length}</div></div>
    <div class="tile card"><div class="k">Sets</div><div class="v">${sets}</div></div>
    <div class="tile card"><div class="k">Volume</div><div class="v">${Math.round(vol).toLocaleString()} <small>kg</small></div></div>
  </div></div>
  ${s.note ? `<div class="banner">${esc(s.note)}</div>` : ''}
  <div class="section"><div class="card">${entries || '<div class="empty">Empty</div>'}</div></div>
  <div class="section actions-row">
    <button class="btn btn-teal" data-act="repeat" data-s="${s.id}">Repeat this workout</button>
    <button class="btn" data-act="edit-session" data-s="${s.id}">Edit</button>
    <button class="btn btn-ghost-clay" data-act="delete-session" data-s="${s.id}">Delete</button>
  </div>`;
}
function findPRsBefore(sess) {
  const out = [];
  for (const e of sess.entries) {
    const x = EXMAP.get(e.ex);
    if (!x || (x.kind !== 'weight' && x.kind !== 'reps')) continue;
    let prev = null;
    for (const s of S.sessions) {
      if (s.id === sess.id || sessKey(s) >= sessKey(sess)) continue;
      for (const pe of s.entries) if (pe.ex === e.ex) for (const st of pe.sets) {
        const v = x.kind === 'weight' ? (st.w != null ? toKg(st.w, pe.unit) : null) : st.r;
        if (v != null) prev = prev == null ? v : Math.max(prev, v);
      }
    }
    const cur = Math.max(...e.sets.map((st) => (x.kind === 'weight' ? (st.w != null ? toKg(st.w, e.unit) : -1) : st.r ?? -1)));
    if (prev != null && cur > prev + 1e-6) out.push(e.id);
  }
  return out;
}

/* ---------------- More / exercises ---------------- */
function switchRow(key, title, sub) {
  return `<label class="set-item"><div class="main">${title}<div class="sub">${sub}</div></div><span class="switch"><input type="checkbox" data-setting="${key}" ${S.settings[key] ? 'checked' : ''}><span></span></span></label>`;
}
function viewMore() {
  const st = S.settings;
  const active = S.exercises.filter((x) => !x.archived).length;
  return `
  <header class="page-head zellige"><div class="head-text"><div class="eyebrow">Settings &amp; data</div><h1>More</h1></div></header>
  <div class="section"><div class="section-title">Library</div><div class="card set-list">
    <a class="set-item" href="#/more/exercises" style="text-decoration:none"><div class="main">Exercises<div class="sub">${active} exercises across ${CATS.length} days · add, edit or hide</div></div><span class="chev-btn" style="transform:rotate(-90deg)">${ICON.chev}</span></a>
  </div></div>
  <div class="section"><div class="section-title">Rest timer</div><div class="card set-list">
    ${switchRow('sound', 'Beep when rest ends', 'Plays three short beeps')}
    ${switchRow('vibrate', 'Vibrate when rest ends', 'Uses the phone vibration motor')}
    ${switchRow('wake', 'Keep screen on during a workout', 'Stops the phone sleeping so the timer stays visible')}
    ${switchRow('notify', 'Notification when rest ends', 'Only fires while the app is still open in the background')}
  </div></div>
  <div class="section"><div class="section-title">Backup</div><div class="card set-list">
    <button class="set-item" data-act="export-json"><div class="main">Export backup<div class="sub">Saves a .json file to Downloads · last backup: ${st.lastExport ? fmtDate(localISO(new Date(st.lastExport))) : 'never'}</div></div></button>
    <button class="set-item" data-act="export-csv"><div class="main">Export as spreadsheet (CSV)<div class="sub">One row per set, opens in Google Sheets or Excel</div></div></button>
    <button class="set-item" data-act="import-json"><div class="main">Import backup<div class="sub">Replaces the data on this phone with a backup file</div></div></button>
  </div><p class="small muted" style="margin:8px 2px 0">Your workouts live only on this phone. If you clear Chrome's site data or uninstall, they are gone unless you have a backup.</p></div>
  <div class="section"><div class="section-title">Install on Android</div><div class="card" style="padding:12px 14px;font-size:14px">
    Open this page in Chrome, tap the ⋮ menu, then <b>Add to Home screen</b> → <b>Install</b>. It then opens like a normal app and works with no internet.
  </div></div>
  <div class="section"><div class="section-title">Data</div><div class="card set-list">
    <button class="set-item" data-act="restore-seed"><div class="main">Restore imported sheet data<div class="sub">Replaces everything with the 16 workouts from your Google Sheet</div></div></button>
    <button class="set-item" data-act="erase"><div class="main" style="color:var(--clay)">Erase everything<div class="sub">Start with an empty log and no exercises</div></div></button>
  </div></div>
  <p class="small muted" style="text-align:center;margin:20px 0">Exc Log v${APP_VERSION}</p>`;
}
function viewExercises() {
  const groups = CATS.map((c) => {
    const list = S.exercises.filter((x) => x.cat === c.id && !x.archived).sort((a, b) => a.name.localeCompare(b.name));
    return `<div class="section"><div class="section-title"><span class="dot" style="--c:${catColor(c.id)}"></span>${c.name} <span class="count" style="font-weight:600">(${list.length})</span>
      <button class="link-btn" style="margin-left:auto;text-transform:none;letter-spacing:0" data-act="new-ex" data-cat="${c.id}">+ Add</button></div>
      <div class="card set-list">${list.map(exItem).join('') || '<div class="empty">None yet</div>'}</div></div>`;
  }).join('');
  const hidden = S.exercises.filter((x) => x.archived);
  return `
  <header class="page-head zellige">${backBtn('#/more')}<div class="head-text"><div class="eyebrow">Library</div><h1>Exercises</h1></div>
    <button class="btn btn-sm btn-light" data-act="new-ex">+ New</button></header>
  ${groups}
  ${hidden.length ? `<div class="section"><div class="section-title">Hidden</div><div class="card set-list">${hidden.map(exItem).join('')}</div></div>` : ''}`;
}
function exItem(x) {
  return `<button class="set-item" data-act="edit-ex" data-ex="${x.id}"><div class="main">${esc(x.name)}<div class="sub">${esc(EQ[x.eq] || x.eq)} · ${esc(KIND[x.kind] || x.kind)}${x.kind === 'weight' ? ' · ' + x.unit : ''} · rest ${fmtClock(x.rest || 0)}</div></div></button>`;
}
function exerciseModal(x, d = {}) {
  const v = x || { name: d.name || '', cat: d.cat || 'push', eq: d.cat === 'cardio' ? 'cardio' : 'dumbbell', kind: d.cat === 'cardio' ? 'cardio' : 'weight', unit: 'kg', rest: 90 };
  const used = x ? S.sessions.some((s) => s.entries.some((e) => e.ex === x.id)) || S.active?.entries.some((e) => e.ex === x.id) : false;
  const opt = (list, cur) => list.map(([k, l]) => `<option value="${k}" ${k === cur ? 'selected' : ''}>${l}</option>`).join('');
  const g = x ? getGuide(x) : null;
  modal(`<h2>${x ? 'Edit exercise' : 'New exercise'}</h2>
    <label class="field">Name<input class="input" id="exName" value="${esc(v.name)}" placeholder="e.g. Cable crossover" autocomplete="off"></label>
    <div class="grid2">
      <label class="field">Day<select class="input" id="exCat">${opt(CATS.map((c) => [c.id, c.name]), v.cat)}</select></label>
      <label class="field">Equipment<select class="input" id="exEq">${opt(EQUIP, v.eq)}</select></label>
    </div>
    <label class="field">What you log<select class="input" id="exKind">${opt(KINDS, v.kind)}</select></label>
    <div class="grid2">
      <label class="field">Weight unit<select class="input" id="exUnit">${opt([['kg', 'kg'], ['lbs', 'lbs']], v.unit)}</select></label>
      <div class="field">Default rest<div class="rest-inputs"><input class="num" id="exRm" inputmode="numeric" value="${Math.floor((v.rest || 0) / 60)}" aria-label="Minutes"> m <input class="num" id="exRs" inputmode="numeric" value="${(v.rest || 0) % 60}" aria-label="Seconds"> s</div></div>
    </div>
    <details class="notes-box" ${d.notesOpen ? 'open' : ''}><summary>Description, steps &amp; tutorial links</summary><div class="notes-inner">
      <label class="field">What it is<textarea class="input" id="exAbout" rows="2" placeholder="One or two sentences">${esc(g?.a || '')}</textarea></label>
      <label class="field"><span>How to do it <span class="hint">· one step per line</span></span><textarea class="input" id="exSteps" rows="4" placeholder="Grip the bar…&#10;Pull until…">${esc((g?.s || []).join('\n'))}</textarea></label>
      <label class="field"><span>Cautions <span class="hint">· one per line</span></span><textarea class="input" id="exCautions" rows="3" placeholder="Keep your back flat…">${esc((g?.c || []).join('\n'))}</textarea></label>
      <label class="field"><span>Tutorial links <span class="hint">· one per line: Title | https://…</span></span><textarea class="input" id="exLinks" rows="3" placeholder="Form video | https://www.youtube.com/watch?v=…">${esc(linksToText(g?.links))}</textarea></label>
      <label class="field">Video search words<input class="input" id="exQ" value="${esc(g?.q || '')}" placeholder="${esc((x ? x.name : 'Exercise name') + ' exercise proper form')}" autocomplete="off"></label>
      ${x && x.guide && builtinGuide(x.id) ? `<button class="link-btn" style="align-self:flex-start" data-act="guide-reset" data-ex="${x.id}">Reset to the built-in notes</button>` : ''}
    </div></details>
    <div class="btns">
      <button class="btn btn-orange btn-block" data-act="ex-save" data-ex="${x ? x.id : ''}">Save</button>
      ${x ? (x.archived ? `<button class="btn btn-block" data-act="ex-unhide" data-ex="${x.id}">Show again</button>`
        : used ? `<button class="btn btn-ghost-clay btn-block" data-act="ex-hide" data-ex="${x.id}">Hide (keeps its history)</button>`
          : `<button class="btn btn-ghost-clay btn-block" data-act="ex-delete" data-ex="${x.id}">Delete</button>`) : ''}
      <button class="btn btn-block" data-act="modal-close">Cancel</button>
    </div>`);
  if (!x) setTimeout(() => $('#exName')?.focus(), 50);
  if (d.notesOpen) setTimeout(() => $('.notes-box')?.scrollIntoView({ block: 'start' }), 50);
}
function saveExercise(id) {
  const name = $('#exName').value.trim();
  if (!name) { toast('Give it a name'); return; }
  if (S.exercises.some((x) => x.id !== id && x.name.toLowerCase() === name.toLowerCase())) { toast('An exercise with that name exists'); return; }
  const rest = Math.max(0, Math.round((num($('#exRm').value) || 0) * 60 + (num($('#exRs').value) || 0)));
  const data = { name, cat: $('#exCat').value, eq: $('#exEq').value, kind: $('#exKind').value, unit: $('#exUnit').value, rest };
  const gf = readGuideFields();
  if (gf?.skipped) toast(`${gf.skipped} link${gf.skipped === 1 ? ' was' : 's were'} skipped — links must start with https://`);
  if (id) {
    const x = EXMAP.get(id);
    Object.assign(x, data);
    applyGuide(x, gf?.g);
    if (UI.returnToInfo === id) { UI.returnToInfo = null; save(); closeModal(); render(); infoModal(id); if (!gf?.skipped) toast('Notes saved'); return; }
  } else {
    const nid = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24) + '-' + uid().slice(-4);
    const nx = { id: nid, ...data, archived: false };
    applyGuide(nx, gf?.g);
    S.exercises.push(nx);
    reindex();
    if (UI.exModalAdd && curSess()) { UI.search = ''; closeModal(); addExercise(nid); UI.exModalAdd = false; save(); toast(`${name} added`); return; }
  }
  save();
  closeModal();
  render();
  toast(id ? 'Exercise updated' : `${name} added`);
}

/* ---------------- exercise guides (? button) ---------------- */
const builtinGuide = (id) => (window.GUIDES || {})[id] || null;
const getGuide = (x) => x.guide || builtinGuide(x.id);
const safeUrl = (u) => (/^https?:\/\/[^\s"'<>]+$/i.test(u || '') ? u : null);
function parseLinks(text) {
  return text.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const i = l.lastIndexOf('|');
    const t = i >= 0 ? l.slice(0, i).trim() : '';
    const u = (i >= 0 ? l.slice(i + 1) : l).trim();
    return safeUrl(u) ? { t, u } : null;
  });
}
const linksToText = (links = []) => links.map((l) => (l.t ? `${l.t} | ${l.u}` : l.u)).join('\n');
function linkHost(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } }
function infoModal(id) {
  const x = EXMAP.get(id);
  if (!x) return;
  const g = getGuide(x);
  const q = (g && g.q) || `${x.name} exercise proper form`;
  const yt = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q + ' tutorial');
  const web = 'https://www.google.com/search?q=' + encodeURIComponent(q + ' how to');
  const own = (g?.links || []).filter((l) => l && safeUrl(l.u));
  const link = (u, title, sub) => `<a class="guide-link" href="${esc(u)}" target="_blank" rel="noopener noreferrer"><span class="gl-title">${esc(title)}</span><span class="gl-sub">${esc(sub)}</span><span class="gl-arrow">↗</span></a>`;
  modal(`<div class="guide">
    <div><h2>${esc(x.name)}</h2><div class="guide-chips"><span class="chip chip-cat" style="--c:${catColor(x.cat)}">${esc(CAT[x.cat]?.name || '')}</span><span class="chip">${esc(EQ[x.eq] || x.eq)}</span>${x.guide ? '<span class="chip">Your notes</span>' : ''}</div></div>
    ${g && g.a ? `<p class="guide-about">${esc(g.a)}</p>` : '<p class="guide-about">No description yet. Tap <b>Edit notes</b> to add your own, or use the tutorial searches below.</p>'}
    ${g?.s?.length ? `<div><div class="section-title">How to do it</div><ol class="guide-steps">${g.s.map((t) => `<li>${esc(t)}</li>`).join('')}</ol></div>` : ''}
    ${g?.c?.length ? `<div><div class="section-title guide-warn">Avoid injury</div><ul class="guide-cautions">${g.c.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
    <div><div class="section-title">Tutorials</div><div class="guide-links">
      ${own.map((l) => link(l.u, l.t || linkHost(l.u), linkHost(l.u))).join('')}
      ${link(yt, 'Watch video tutorials', 'YouTube search · ' + q)}
      ${link(web, 'Read form guides', 'Web search · ' + q)}
    </div></div>
    <p class="small muted">The notes work offline; links need internet. General guidance only, so stop if something hurts.</p>
    <div class="btns"><button class="btn btn-block" data-act="info-edit" data-ex="${x.id}">Edit notes</button><button class="btn btn-teal btn-block" data-act="modal-close">Close</button></div>
  </div>`);
}
function readGuideFields() {
  if (!$('#exAbout')) return null;
  const lines = (v) => v.split('\n').map((l) => l.trim()).filter(Boolean);
  const parsed = parseLinks($('#exLinks').value);
  return { g: { a: $('#exAbout').value.trim(), s: lines($('#exSteps').value), c: lines($('#exCautions').value), links: parsed.filter(Boolean), q: $('#exQ').value.trim() }, skipped: parsed.filter((l) => !l).length };
}
function applyGuide(x, g) {
  if (!g) return;
  const norm = (o) => JSON.stringify({ a: o?.a || '', s: o?.s || [], c: o?.c || [], links: o?.links || [], q: o?.q || '' });
  const b = builtinGuide(x.id);
  const empty = norm(g) === norm(null);
  if ((empty && !b) || (b && norm(g) === norm(b))) delete x.guide;
  else x.guide = g;
}

/* ---------------- backup ---------------- */
function download(name, text, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1500);
}
function exportJSON() {
  const data = { app: 'exc-log', version: 1, exportedAt: new Date().toISOString(), exercises: S.exercises, sessions: S.sessions, settings: S.settings };
  download(`exc-log-backup-${todayISO()}.json`, JSON.stringify(data, null, 1), 'application/json');
  S.settings.lastExport = Date.now();
  save(true);
  render();
  toast('Backup saved to Downloads');
}
function exportCSV() {
  const q = (v) => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const rows = [['date', 'day', 'exercise', 'category', 'equipment', 'mode', 'superset_with', 'set', 'drop', 'weight', 'unit', 'reps', 'seconds', 'km', 'note']];
  for (const s of [...S.sessions].sort((a, b) => sessKey(a).localeCompare(sessKey(b)))) {
    for (const e of s.entries) {
      const x = EXMAP.get(e.ex) || {};
      const partner = e.ss ? s.entries.find((pe) => pe.ss === e.ss && pe.id !== e.id) : null;
      e.sets.forEach((st, i) => {
        [st, ...(st.drops || [])].forEach((p, j) => rows.push([s.date, s.cat, x.name, x.cat, x.eq, e.mode, partner ? exName(partner.ex) : '', i + 1, j || '', p.w, p.w != null ? e.unit : '', p.r, p.t, p.d, i === 0 && j === 0 ? e.note : '']));
      });
    }
  }
  download(`exc-log-${todayISO()}.csv`, rows.map((r) => r.map(q).join(',')).join('\n'), 'text/csv');
  toast('CSV saved to Downloads');
}
async function importFile(file) {
  try {
    const d = JSON.parse(await file.text());
    if (!Array.isArray(d.exercises) || !Array.isArray(d.sessions)) throw new Error('bad');
    const k = await ask('Replace data on this phone?', `The backup has ${d.sessions.length} workouts and ${d.exercises.length} exercises. Your current data will be replaced.`, [{ k: 'yes', label: 'Replace with backup', cls: 'btn-orange' }, { k: 'no', label: 'Cancel' }]);
    if (k !== 'yes') return;
    S.exercises = d.exercises;
    S.sessions = d.sessions;
    if (d.settings) S.settings = { ...DEFAULT_SETTINGS, ...d.settings };
    save(true);
    render();
    toast('Backup imported');
  } catch (e) {
    toast('That file is not an Exc Log backup');
  }
}

/* ---------------- modal & toast ---------------- */
function modal(html) {
  $('#toast').classList.remove('on');
  $('#modal-root').innerHTML = `<div class="back" data-act="modal-bg"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
  $('#modal-root').querySelectorAll('textarea.autogrow').forEach(grow);
}
function closeModal() {
  $('#modal-root').innerHTML = '';
  if (UI.askResolve) { const r = UI.askResolve; UI.askResolve = null; r(null); }
}
function ask(title, text, buttons) {
  return new Promise((resolve) => {
    modal(`<h2>${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ''}<div class="btns">${buttons.map((b) => `<button class="btn btn-block ${b.cls || ''}" data-act="ask" data-k="${b.k}">${esc(b.label)}</button>`).join('')}</div>`);
    UI.askResolve = resolve;
  });
}
let toastTimer;
function toast(msg, kind, action) {
  const el = $('#toast');
  el.innerHTML = `<span class="${kind === 'pr' ? 'pr-toast' : ''}">${kind === 'pr' ? '★ ' : ''}${esc(msg)}</span>${action ? `<button id="toastBtn">${esc(action.label)}</button>` : ''}`;
  el.classList.add('on');
  if (action) $('#toastBtn').onclick = () => { el.classList.remove('on'); action.fn(); };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), action ? 20000 : kind === 'pr' ? 4000 : 2600);
}

/* ---------------- actions ---------------- */
const ACT = {
  start: (t) => startDay(t.dataset.cat),
  resume: () => go('#/workout'),
  'goto-workout': () => { if (route()[0] !== 'workout') go('#/workout'); else window.scrollTo({ top: 0, behavior: 'smooth' }); },
  back: async (t) => {
    if (isEditRoute()) {
      const k = await ask('Leave without saving?', 'Changes to this workout will be lost.', [{ k: 'leave', label: 'Discard changes', cls: 'btn-clay' }, { k: 'stay', label: 'Keep editing' }]);
      if (k !== 'leave') return;
      UI.editing = null;
    }
    goBack(t.dataset.to);
  },
  add: (t) => addExercise(t.dataset.ex),
  toggle: (t) => { const id = t.dataset.e; UI.open[id] = !(UI.open[id] ?? true); render(); },
  collapse: (t) => { UI.collapsed[t.dataset.k] = !UI.collapsed[t.dataset.k]; render(); },
  sort: (t) => { const s = curSess(); s.sort = t.dataset.v; if (s.sort === 'shuffle') s.seed = (Math.random() * 1e9) | 0; persist(); render(); },
  showall: () => { const s = curSess(); s.showAll = !s.showAll; persist(); render(); },
  'new-ex': (t) => { UI.returnToInfo = null; UI.exModalAdd = ['workout', 'edit'].includes(route()[0]); exerciseModal(null, { cat: t.dataset.cat || curSess()?.cat || 'push', name: UI.exModalAdd ? UI.search : '' }); },
  'edit-ex': (t) => { UI.exModalAdd = false; UI.returnToInfo = null; exerciseModal(EXMAP.get(t.dataset.ex)); },
  info: (t) => infoModal(t.dataset.ex),
  'info-edit': (t) => { UI.exModalAdd = false; UI.returnToInfo = t.dataset.ex; exerciseModal(EXMAP.get(t.dataset.ex), { notesOpen: true }); },
  'guide-reset': (t) => { const x = EXMAP.get(t.dataset.ex); delete x.guide; save(); closeModal(); infoModal(x.id); toast('Built-in notes restored'); },
  'ex-save': (t) => saveExercise(t.dataset.ex),
  'ex-hide': (t) => { EXMAP.get(t.dataset.ex).archived = true; save(); closeModal(); render(); toast('Hidden. Its history is kept.'); },
  'ex-unhide': (t) => { EXMAP.get(t.dataset.ex).archived = false; save(); closeModal(); render(); },
  'ex-delete': (t) => { S.exercises = S.exercises.filter((x) => x.id !== t.dataset.ex); save(); closeModal(); render(); toast('Deleted'); },
  mode: (t) => {
    const e = findEntry(t.dataset.e), sess = curSess(), v = t.dataset.v;
    if (!e || e.mode === v) return;
    if (e.mode === 'superset') unlink(sess, e);
    if (e.mode === 'drop') e.sets.forEach((s) => { s.drops = (s.drops || []).filter(hasVal); if (!s.drops.length) delete s.drops; });
    e.mode = v;
    if (v === 'drop') e.sets.forEach((s) => { if (!s.drops?.length) addDropRow(s); });
    persist(); render();
  },
  nsets: (t) => {
    const e = findEntry(t.dataset.e), sess = curSess();
    if (!e) return;
    const n = Math.max(1, Math.min(30, e.sets.length + Number(t.dataset.d)));
    resize(e, n);
    const p = e.mode === 'superset' ? ssPartner(sess, e) : null;
    if (p) resize(p, n);
    persist(); render();
  },
  unit: (t) => { const e = findEntry(t.dataset.e); if (e) { e.unit = t.dataset.v; persist(); render(); } },
  tick: (t) => { const e = findEntry(t.dataset.e); if (e) tickSet(e, Number(t.dataset.i)); },
  adddrop: (t) => { const e = findEntry(t.dataset.e); if (e) { addDropRow(e.sets[Number(t.dataset.i)]); persist(); render(); } },
  deldrop: (t) => {
    const e = findEntry(t.dataset.e);
    if (!e) return;
    const s = e.sets[Number(t.dataset.i)];
    s.drops.splice(Number(t.dataset.j), 1);
    if (!s.drops.length) delete s.drops;
    persist(); render();
  },
  remove: (t) => {
    const sess = curSess(), e = findEntry(t.dataset.e);
    if (!e) return;
    if (e.ss) unlink(sess, e);
    sess.entries = sess.entries.filter((x) => x !== e);
    persist(); render();
    toast(`${exName(e.ex)} removed`, null, { label: 'Undo', fn: () => { sess.entries.push(e); persist(); render(); } });
  },
  jump: (t) => {
    const sess = curSess();
    const e = sess?.entries.find((x) => x.ex === t.dataset.ex);
    if (e) UI.open[e.id] = true;
    UI.search = '';
    render();
    document.getElementById('card-' + t.dataset.ex)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },
  finish: () => (isEditRoute() ? saveEdit() : finishModal()),
  'save-workout': () => saveWorkout(),
  'discard-workout': async () => {
    const k = await ask('Discard this workout?', 'Nothing from this session will be saved.', [{ k: 'yes', label: 'Discard', cls: 'btn-clay' }, { k: 'no', label: 'Cancel' }]);
    if (k !== 'yes') return;
    S.active = null; save(true); updateWake(); location.replace('#/'); toast('Workout discarded');
  },
  'rest-start': () => startRest(S.active?.lastRest || 90),
  'rest-adj': (t) => {
    const r = S.active?.rest;
    if (!r) return;
    const d = Number(t.dataset.d);
    r.end = Math.max(Date.now() + 1000, r.end + d * 1000);
    r.dur = Math.max(1, r.dur + d);
    r.alerted = false;
    save(); renderDock(); updateTimers();
  },
  'rest-stop': () => { if (S.active) { S.active.rest = null; save(); renderDock(); } },
  metric: (t) => { UI.metric[t.dataset.ex] = t.dataset.v; render(); },
  hfilter: (t) => { UI.hfilter = t.dataset.v; render(); },
  'log-past': () => {
    const d = new Date(); d.setDate(d.getDate() - 1);
    UI.editing = { id: uid(), date: localISO(d), cat: 'push', start: null, end: null, dur: null, note: '', entries: [], sort: 'fresh', seed: 1, showAll: false, _new: true };
    UI.search = '';
    go('#/edit/new');
  },
  'edit-session': (t) => { UI.editing = null; UI.search = ''; go('#/edit/' + t.dataset.s); },
  'delete-session': async (t) => {
    const k = await ask('Delete this workout?', 'This cannot be undone (unless you have a backup).', [{ k: 'yes', label: 'Delete', cls: 'btn-clay' }, { k: 'no', label: 'Cancel' }]);
    if (k !== 'yes') return;
    S.sessions = S.sessions.filter((s) => s.id !== t.dataset.s);
    save(true); location.replace('#/history'); toast('Deleted');
  },
  repeat: (t) => repeatSession(t.dataset.s),
  'export-json': () => exportJSON(),
  'export-csv': () => exportCSV(),
  'import-json': () => $('#importFile').click(),
  'restore-seed': async () => {
    const k = await ask('Restore imported data?', 'This replaces all workouts and exercises on this phone with the data from your Google Sheet.', [{ k: 'yes', label: 'Restore', cls: 'btn-orange' }, { k: 'no', label: 'Cancel' }]);
    if (k !== 'yes') return;
    const settings = S.settings;
    S = seedState(); S.settings = settings;
    save(true); render(); toast('Restored');
  },
  erase: async () => {
    const k = await ask('Erase everything?', 'All workouts and exercises on this phone will be deleted.', [{ k: 'yes', label: 'Erase', cls: 'btn-clay' }, { k: 'no', label: 'Cancel' }]);
    if (k !== 'yes') return;
    S = { v: 1, exercises: [], sessions: [], active: null, settings: S.settings, createdAt: Date.now() };
    save(true); updateWake(); location.replace('#/'); render();
  },
  ask: (t) => { const r = UI.askResolve; UI.askResolve = null; closeModal(); if (r) r(t.dataset.k); },
  'modal-close': () => closeModal(),
  'modal-bg': (t, ev) => { if (ev.target === t) closeModal(); },
};

document.addEventListener('click', (ev) => {
  ensureAudio();
  const t = ev.target.closest('[data-act]');
  if (!t) return;
  const act = t.dataset.act;
  if (act === 'modal-bg' && ev.target !== t) return;
  const fn = ACT[act];
  if (fn) { ev.preventDefault(); fn(t, ev); }
});

document.addEventListener('input', (ev) => {
  const t = ev.target, f = t.dataset.f;
  if (t.classList?.contains('autogrow')) grow(t);
  if (!f) return;
  if (f === 'search' || f === 'psearch') {
    UI[f] = t.value;
    render();
    const el = $(`[data-f="${f}"]`);
    if (el) { el.focus(); const n = el.value.length; try { el.setSelectionRange(n, n); } catch (e) { /* ignore */ } }
    return;
  }
  const sess = curSess();
  if (!sess) return;
  if (f === 'snote') { sess.note = t.value; persist(); return; }
  const e = sess.entries.find((x) => x.id === t.dataset.e);
  if (!e) return;
  if (['w', 'r', 't', 'tm', 'd'].includes(f)) {
    const i = Number(t.dataset.i), j = t.dataset.j;
    const target = j === '' ? e.sets[i] : e.sets[i]?.drops?.[Number(j)];
    if (!target) return;
    const v = num(t.value);
    if (f === 'tm') target.t = v == null ? null : Math.round(v * 60);
    else target[f] = f === 'r' && v != null ? Math.round(v) : v;
    persist();
    return;
  }
  if (f === 'restm' || f === 'rests') {
    const panel = t.closest('.panel');
    const m = num($('[data-f="restm"]', panel).value) || 0, s = num($('[data-f="rests"]', panel).value) || 0;
    e.rest = Math.max(0, Math.round(m * 60 + s));
    persist();
    return;
  }
  if (f === 'note') { e.note = t.value; persist(); }
});

document.addEventListener('change', (ev) => {
  const t = ev.target;
  if (t.id === 'importFile') { if (t.files[0]) importFile(t.files[0]); t.value = ''; return; }
  if (t.dataset.setting) {
    const k = t.dataset.setting;
    S.settings[k] = t.checked;
    save();
    if (k === 'wake') updateWake();
    if (k === 'notify' && t.checked) {
      if (!('Notification' in window)) { S.settings.notify = false; save(); render(); toast('Notifications are not supported here'); return; }
      Notification.requestPermission().then((p) => { if (p !== 'granted') { S.settings.notify = false; save(); render(); toast('Notifications are blocked for this app'); } });
    }
    return;
  }
  const f = t.dataset.f;
  const sess = curSess();
  if (!f || !sess) return;
  if (f === 'nsets') {
    const e = sess.entries.find((x) => x.id === t.dataset.e);
    if (!e) return;
    const n = Math.max(1, Math.min(30, Math.round(num(t.value) || 1)));
    resize(e, n);
    const p = e.mode === 'superset' ? ssPartner(sess, e) : null;
    if (p) resize(p, n);
    persist(); render();
  } else if (f === 'partner') {
    const e = sess.entries.find((x) => x.id === t.dataset.e);
    if (!e) return;
    linkPartner(e, t.value, sess);
    if (!t.value) e.mode = 'superset';
    persist(); render();
  } else if (f === 'edate') {
    if (t.value) sess.date = t.value;
    render();
  } else if (f === 'ecat') {
    sess.cat = t.value;
    render();
  }
});

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter' && ev.target.classList?.contains('num')) ev.target.blur();
  if (ev.key === 'Escape' && $('#modal-root').innerHTML) closeModal();
});

const normHash = (h) => (!h || h === '#' || h === '#/' ? '#/' : h);
window.addEventListener('hashchange', () => {
  const from = UI.lastHash;
  const target = normHash(location.hash);
  UI.scroll[from] = window.scrollY;
  if ($('#modal-root').innerHTML) closeModal();
  render();
  window.scrollTo(0, UI.scroll[target] || 0);
  UI.prevHash = from;
  UI.lastHash = target;
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') save(true);
  updateWake();
  updateTimers();
});
window.addEventListener('pagehide', () => save(true));
let resizeTimer;
window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(afterRender, 150); });

/* ---------------- service worker (offline + updates) ---------------- */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then((reg) => {
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            toast('A new version is ready', null, { label: 'Update', fn: () => nw.postMessage('skip') });
          }
        });
      });
    }).catch(() => {});
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      location.reload();
    });
  });
}

/* ---------------- start ---------------- */
load();
UI.lastHash = normHash(location.hash);
render();
updateWake();
setInterval(updateTimers, 500);
