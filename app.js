'use strict';
/* Grade 1 Revision – one engine for every subject (no external dependencies).
   The page loads data-<subject>.js first; that file defines SUBJECT, LESSONS, SECTIONS, WORDS, QUESTIONS and the game data. */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
const KEY = SUBJECT.key;
const DEFAULTS = { version: 1, completed: [], stats: {}, days: {}, stars: 0, best: {}, mastered: [], mistakes: [], wrong: {}, history: [], sound: true, autoRead: true, showAr: false, helpPics: true };

document.title = SUBJECT.title + ' – Grade 1';
$('#title').textContent = `${SUBJECT.icon} ${SUBJECT.title}`;
if (SUBJECT.sub) $('header .sub').textContent = SUBJECT.sub;
const RTL = !!SUBJECT.rtl, T = (en, ar) => RTL ? ar : en;          // Arabic subject: Arabic labels, right-to-left
if (RTL) { app.dir = 'rtl'; app.lang = 'ar'; document.body.classList.add('rtl'); }
const REVIEWS = typeof REVIEW === 'undefined' ? [] : REVIEW;       // writing tasks, never graded
const BUILDS = typeof BUILD === 'undefined' ? [] : BUILD;          // tiles for the "build it" game
QUESTIONS.forEach((q, n) => { q.n = n; });                         // position on the sheet

/* ---------- storage ---------- */
const fresh = () => JSON.parse(JSON.stringify(DEFAULTS));
let S = (() => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return Object.assign(fresh(), Progress.load(KEY));
    const s = fresh();                                   // question bank changed: keep only the stars of the old version
    if (SUBJECT.oldKey) s.stars = Progress.load(SUBJECT.oldKey).stars;
    return s;
  } catch { return fresh(); }
})();
S.total = QUESTIONS.length;                              // the subjects page reads this
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
save();

/* ---------- helpers ---------- */
const shuffle = a => { a = [...a]; for (let j = a.length - 1; j > 0; j--) { const k = Math.floor(Math.random() * (j + 1)); [a[j], a[k]] = [a[k], a[j]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const same = (x, y) => x.length === y.length && x.every((v, i) => v === y[i]);
const img = n => n.includes('/') ? n : `${SUBJECT.imgDir}${n.toLowerCase()}.webp`;   // a full path (sheets/…) is used as it is
const esc = s => String(s ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const strip = s => String(s).replace(/\u200b/g, '');                 // twin tiles carry an invisible mark
const marked = tokens => { const seen = {}; return tokens.map(t => { const n = seen[t] || 0; seen[t] = n + 1; return t + '\u200b'.repeat(n); }); };
/* A picture from the sheet. When it has a clear helper drawing, both are shown together (solo = sheet picture only). */
const pic = (n, cls = '', solo = false) => {
  const sheet = `<img ${cls ? `class="${cls}" ` : ''}src="${img(n)}" alt="" draggable="false">`;
  if (solo || !S.helpPics || !PIC_HELP[n]) return sheet;
  return `<span class="duo">${sheet}<img class="help" src="${SUBJECT.imgDir}help/${PIC_HELP[n]}.svg" alt="" draggable="false"></span>`;
};
const picName = n => PIC_LABEL[n] || (n.includes('/') ? 'Picture' : n[0].toUpperCase() + n.slice(1).replace(/-/g, ' '));
const arOf = w => AR[String(w).toLowerCase()] || '';
// Four printed diagrams contradict their prompts. Keep the originals in the parent notes.
function sheetPicture(q,small=false) {
  if (!q.asset) return '';
  if (q.id==='math-60') {
    const ticks=Array.from({length:21},(_,i)=>
      `<g transform="translate(${10+i*16} 0)"><path d="M0 6v10" stroke="currentColor"/><text y="29">${i}</text></g>`).join('');
    return `<svg class="linefix" viewBox="0 0 340 33" role="img" aria-label="Number line from 0 to 20" font-size="12" text-anchor="middle"><path d="M5 11h330" stroke="currentColor"/>${ticks}</svg>`;
  }
  if (q.id==='math-78') {
    const dots=Array.from({length:14},(_,i)=>
      `<circle cx="${13+24*(i%5)}" cy="${13+24*Math.floor(i/5)+(i>=10?6:0)}" r="9" fill="${i<9?'#2156b1':'#b84c00'}"/>`).join('');
    return `<svg class="tenfix" viewBox="0 0 122 80" role="img" aria-label="Nine blue counters and five orange counters. One orange counter completes the ten."><path d="M1 1h120v48H1zM1 25h120M25 1v48M49 1v48M73 1v48M97 1v48" stroke="currentColor" fill="none"/>${dots}</svg>`;
  }
  // The corrected text already includes the shape equation and the missing equals sign.
  if (q.id==='math-101'||q.id==='math-114') return '';
  return `<div class="scene${small?' sm':''}"><img class="sheet" src="${esc(q.asset)}" alt="${esc(q.altText)}"></div>`;
}
const blank = s => s.replaceAll('___', '<span class="blank">_____</span>');
/* question text: blank, missing letter, underlined word */
function qHTML(q) {
  let t = q.letter ? esc(q.s).replace('_', '<span class="blank">_</span>') : blank(esc(q.s));
  if (q.u) t = t.replace(esc(q.u), `<u>${esc(q.u)}</u>`);
  return t;
}
const trueEquation = s => { const m = s.replace(/\s/g, '').match(/^(\d+)\+(\d+)=(\d+)$/); return !!m && +m[1] + +m[2] === +m[3]; };
const isPart = k => /^[A-Z]{1,4}$/.test(k);                                // A, II… are sheet part numbers; other keys are names
const secShort = k => isPart(k) ? k : SECTIONS[k].en;          // A, II… are sheet part numbers; other keys are names
const isMulti = q => q.type === 'multi' || q.type === 'order';
const label = (q, o) => q.pics ? picName(o) : strip(o);

function isRight(q, ans) {
  if (ans == null) return false;
  const also = q.accepted || [];
  if (q.type === 'multi') return Array.isArray(ans) && same([...ans].sort(), [...q.a].sort());
  if (q.type === 'order') {
    if (!Array.isArray(ans)) return false;
    const got = ans.map(strip).join(' ');
    if (q.check === 'equation') return trueEquation(got);          // 2 + 6 = 8 is as good as 6 + 2 = 8
    return got === q.a.map(strip).join(' ') || also.includes(got);
  }
  return ans === q.a || also.includes(ans);                         // also 'spot': the answer is 'hit'
}
function answerText(q) {
  if (q.type === 'spot') return 'the small one';
  if (Array.isArray(q.a)) return q.a.map(o => label(q, o)).join(q.type !== 'order' ? ', ' : q.pics ? ' → ' : q.check ? ' ' : RTL ? ' ' : q.opts.every(o => strip(o).length < 2) ? '' : ' ');
  return label(q, q.a);
}
const spoken = q => q.say ? q.say : q.s.includes('___') && !Array.isArray(q.a) ? q.s.replaceAll('___', q.a) : q.e;

function addStars(n) { if (n > 0) { S.stars += n; save(); $('#stars').textContent = S.stars; } }
function markResult(q, ok) {
  if (q.nomark) return;                                  // games and new questions give stars but do not change mastery
  Progress.record(S,q.id,ok);
  if (ok) {
    if (!S.mastered.includes(q.id)) S.mastered.push(q.id);
    S.mistakes = S.mistakes.filter(x => x !== q.id);
  } else {
    if (!S.mistakes.includes(q.id)) S.mistakes.push(q.id);
    S.wrong[q.id] = (S.wrong[q.id] || 0) + 1;            // for the parents page
  }
  save();
}

/* ---------- speech ---------- */
let voice = null;
function loadVoice() {
  if (!('speechSynthesis' in window)) return;
  const L = (SUBJECT.lang || 'en-US').slice(0, 2).toLowerCase();
  const v = speechSynthesis.getVoices().filter(x => x.lang.toLowerCase().startsWith(L));
  voice = v.find(x => /en[-_]US/i.test(x.lang) && /female|samantha|google/i.test(x.name)) || v.find(x => /en[-_]US/i.test(x.lang)) || v[0] || null;
}
if ('speechSynthesis' in window) { loadVoice(); speechSynthesis.onvoiceschanged = loadVoice; }
function speak(text) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const clean = RTL ? text.replace(/_+/g, ' فراغ ').replace(/[\u200b→·–]/g, ' ')
    : text.replace(/−|(?<=\d)\s*[-–]\s*(?=[\d_])/g, ' minus ').replace(/_{2,}/g, ' blank ').replace(/_/g, ' ').replace(/→/g, ', then ').replace(/[^\x20-\x7E’]/g, ' ');
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = SUBJECT.lang || 'en-US'; u.rate = 0.8; if (voice) u.voice = voice;
  speechSynthesis.speak(u);
}
const hush = () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); };

/* ---------- sound effects ---------- */
let ac = null;
function tone(freqs, dur = 0.13, type = 'sine') {
  if (!S.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    freqs.forEach((f, n) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + n * dur;
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
    });
  } catch {}
}
const sfx = { ok: () => tone([660, 880]), no: () => tone([220, 180], 0.16, 'triangle'), win: () => tone([523, 659, 784, 1047], 0.15), tap: () => tone([440], 0.05),
  click: () => tone([190, 125], 0.045, 'square'), pop: n => tone([340 + n * 42], 0.08), close: () => { tone([196, 131], 0.1, 'triangle'); tone([523, 784], 0.12); },
  whistle: () => { tone([740, 740, 740], 0.17); tone([932, 932, 932], 0.17); },
  count: (n, down) => tone(Array.from({ length: n }, (_, j) => 340 + (down ? n - j : j + 1) * 30), 0.07),
  place: home => ({ ocean: () => noise(420, 0.6), desert: () => noise(900, 1.1, 'bandpass'), meadow: () => { noise(1500, 0.9, 'bandpass', 0.05); tone([2100, 2300, 2100, 2300], 0.07); },
    wetland: () => { noise(600, 0.8, 'lowpass', 0.08); tone([150, 110, 150, 110], 0.11, 'sawtooth'); }, forest: () => tone([1500, 1900, 1700, 2200, 1900], 0.09) })[home]?.() };
function noise(cut, swell, type = 'lowpass', volume = 0.22) {       // waves or wind made from filtered noise, so no sound files are needed
  if (!S.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime, buffer = ac.createBuffer(1, ac.sampleRate * 1.8, ac.sampleRate), data = buffer.getChannelData(0);
    for (let j = 0; j < data.length; j++) data[j] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = buffer; f.type = type; f.frequency.setValueAtTime(cut * 0.6, t); f.frequency.linearRampToValueAtTime(cut * 1.6, t + swell); f.frequency.linearRampToValueAtTime(cut * 0.5, t + 1.8);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(volume, t + swell); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
    src.connect(f).connect(g).connect(ac.destination); src.start(t);
  } catch {}
}

function confetti() {
  $$('.confetti').forEach(x => x.remove());
  const box = document.createElement('div'); box.className = 'confetti';
  const bits = ['⭐', '🎉', '🌟', '🎈', '✨'];
  for (let n = 0; n < 28; n++) {
    const s = document.createElement('span');
    s.textContent = bits[n % bits.length];
    s.style.left = Math.random() * 100 + '%';
    s.style.animationDelay = Math.random() * 0.8 + 's';
    s.style.fontSize = 18 + Math.random() * 22 + 'px';
    box.appendChild(s);
  }
  document.body.appendChild(box); setTimeout(() => box.remove(), 3600);
}

/* ---------- router ---------- */
let view = 'home', ctx = null;   // ctx = state of the running activity
const VIEWS = {};
const NEEDS_CTX = ['quiz', 'result', 'memory', 'match', 'sort', 'cycle'];
/* Math lab and drawing pad live in workspace.mjs; they are loaded only for subjects that use them */
let Tools = null, disposePad = null;
function mountTools() {
  if (disposePad) { disposePad(); disposePad = null; }
  if (!Tools) return;
  const lab = $('#lab'), pad = $('#pad');
  if (lab && !lab.firstChild) Tools.lab(lab);
  if (pad && !pad.firstChild) { disposePad = Tools.workspace(pad, RTL); if (pad.dataset.open) $('details', pad).open = true; }
}
if (SUBJECT.lab || SUBJECT.pad) import('./workspace.mjs').then(m => { Tools = m; mountTools(); }).catch(() => {});
const toolsHTML = (open = false) => `${SUBJECT.lab ? '<div id="lab"></div>' : ''}${SUBJECT.pad ? `<div id="pad"${open ? ' data-open="1"' : ''}></div>` : ''}`;
function go(v, c) {
  hush(); view = v; if (c !== undefined) ctx = c;
  if (location.hash !== '#' + v) { location.hash = v; } else render();
}
function render() {
  if ($('.reader')) English.stopReading();            // leaving a reading passage; other screens keep their word audio
  const v = (location.hash || '#home').slice(1);
  view = VIEWS[v] ? v : 'home';
  if (NEEDS_CTX.includes(view) && (!ctx || ctx.view !== view)) { view = 'home'; history.replaceState(null, '', '#home'); }
  $$('nav button').forEach(b => b.classList.toggle('on', b.dataset.go === view || (b.dataset.go === 'games' && ['memory', 'match', 'sort', 'cycle', 'pond', 'train', 'market', 'homes', 'stories'].includes(view))));
  $('#stars').textContent = S.stars;
  $$('.confetti').forEach(x => x.remove());
  VIEWS[view]();
  mountTools();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', () => { hush(); render(); });

/* One click handler for the whole app */
const ACTIONS = {};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go],[data-act]');
  if (!b || b.disabled) return;
  if (b.dataset.go) return go(b.dataset.go);
  const fn = ACTIONS[b.dataset.act]; if (fn) fn(b, e);
});
const examRunning = () => (view === 'quiz' || view === 'school') && ctx && ctx.exam;
ACTIONS.hub = () => { if (!examRunning() || confirm('Stop the exam?\nهل تريد إيقاف الاختبار؟')) location.href = './'; };

/* ---------- HOME ---------- */
VIEWS.home = () => {
  const lessonsHTML = `
  <h3>${T('Lessons <span class="ar">الدروس</span>', 'الدروس')}</h3>
  <div class="grid">${LESSONS.map((l, j) => {
    const qs = QUESTIONS.filter(q => q.lesson === j), done = qs.filter(q => S.mastered.includes(q.id)).length;
    return `<button class="tile" data-act="lesson" data-l="${j}"><span class="big">${l.icon}</span><b>${l.en}</b><small class="ar">${l.ar}</small><small class="muted">${l.week ? `Week ${l.week} · ` : ''}${done}/${qs.length} ${done === qs.length ? '✅' : ''}</small></button>`;
  }).join('')}</div>`;
  const sectionsHTML = SUBJECT.hideSections ? '' : `  <h3>Practice like the sheet <span class="ar">تدرب مثل ورقة المراجعة</span></h3>
  <div class="grid">${Object.entries(SECTIONS).map(([k, s]) => {
    const qs = QUESTIONS.filter(q => q.sec === k), done = qs.filter(q => S.mastered.includes(q.id)).length;
    return `<button class="tile" data-act="section" data-s="${k}"><span class="big">${s.icon}</span><b>${isPart(k) ? `${k} – ${s.en}` : s.en}</b><small class="ar">${s.ar}</small><small class="muted">${done}/${qs.length} ${done === qs.length ? '✅' : ''}</small></button>`;
  }).join('')}</div>`;
  const pct = Math.round(S.mastered.length / QUESTIONS.length * 100);
  app.innerHTML = `
  <section class="panel hero">
    <h2>${T('Ready to explore? 🚀', 'هيّا نبدأ! 🚀')}</h2>
    <p class="ar">تعلّم، استمع، والعب لتجمع النجوم!</p>
    <div class="bar"><i style="width:${pct}%"></i></div>
    <p class="muted">${T(`${S.mastered.length} / ${QUESTIONS.length} questions mastered · ⭐ ${S.stars} stars`, `أتقنت ${S.mastered.length} من ${QUESTIONS.length} سؤالًا · ⭐ ${S.stars} نجمة`)}</p>
    ${S.mistakes.length ? `<button class="warn wide" data-act="mistakes">🔁 Practice my ${S.mistakes.length} mistake${S.mistakes.length > 1 ? 's' : ''} <small class="ar">راجع أخطائي</small></button>` : ''}
  </section>
  ${Array.isArray(S.pending) && S.pending.length?'<button class="wide warn" data-act="resume">Resume practice · متابعة التدريب</button>':''}
  <button class="wide daily ${S.daily === Progress.day() ? 'on' : 'primary'}" data-act="daily">🔥 Daily challenge ${S.daily === Progress.day() ? '✓' : '· +3 ⭐'} <small class="${S.daily === Progress.day() ? 'ar' : ''}">${S.streak ? `${S.streak} day${S.streak > 1 ? 's' : ''} in a row · ` : ''}تحدّي اليوم: ٥ أسئلة</small></button>
  ${REVIEWS.length ? `<button class="wide" data-go="writing">✍️ Writing corner <small class="ar">ركن الكتابة والمراجعة مع الكبار · ${REVIEWS.filter(r => S.completed.includes(r.id)).length}/${REVIEWS.length}</small></button>` : ''}
  ${LESSONS.length > 8 ? sectionsHTML + lessonsHTML : lessonsHTML + sectionsHTML}
  <section class="panel">
    <h3>${T('Settings <span class="ar">الإعدادات</span>', 'الإعدادات')}</h3>
    <div class="row">
      <button data-act="toggle" data-k="sound" class="${S.sound ? 'on' : ''}">${S.sound ? '🔔' : '🔕'} Sounds</button>
      <button data-act="toggle" data-k="autoRead" class="${S.autoRead ? 'on' : ''}">🗣️ Auto-read</button>
      ${QUESTIONS.some(q => q.ar) || Object.values(AR).some(Boolean) ? `<button data-act="toggle" data-k="showAr" class="${S.showAr ? 'on' : ''}">ع Arabic help</button>` : ''}
      ${Object.keys(PIC_HELP).length ? `<button data-act="toggle" data-k="helpPics" class="${S.helpPics ? 'on' : ''}">🖼️ Clear pictures <small class="ar">صور توضيحية ملوّنة</small></button>` : ''}
    </div>
    <button class="wide" data-go="parent">👨‍👩‍👦 Parents page <small class="ar">صفحة ولي الأمر: الأخطاء المتكررة وآخر النتائج</small></button>
  </section>`;
};
ACTIONS.toggle = b => { S[b.dataset.k] = !S[b.dataset.k]; save(); sfx.tap(); render(); };
ACTIONS.lesson = b => go('learn', { view: 'learn', lesson: +b.dataset.l, i: 0 });
ACTIONS.section = b => startQuiz({ title: isPart(b.dataset.s) ? `${b.dataset.s} – ${SECTIONS[b.dataset.s].en}` : SECTIONS[b.dataset.s].en, list: shuffle(QUESTIONS.filter(q => q.sec === b.dataset.s)) });
ACTIONS.mistakes = () => startQuiz({ title: 'My mistakes', list: shuffle(QUESTIONS.filter(q => S.mistakes.includes(q.id))) });

/* ---------- PARENTS PAGE ---------- */
VIEWS.parent = () => {
  const byId = Object.fromEntries(QUESTIONS.map(q => [q.id, q]));
  const missed = Object.entries(S.wrong).map(([id, n]) => ({ q: byId[id], n })).filter(x => x.q).sort((a, b) => b.n - a.n).slice(0, 6);
  const tries = Object.values(S.stats).reduce((n, v) => n + v.tries, 0), hits = Object.values(S.stats).reduce((n, v) => n + v.hits, 0);
  const acc = tries ? Math.round(100 * hits / tries) : null;
  const recent = QUESTIONS.filter(q => S.stats[q.id]?.missed)
    .sort((a,b) => S.stats[b.id].missed-S.stats[a.id].missed).slice(0,5);
  const lessons = LESSONS.map((l,j) => {
    const qs = QUESTIONS.filter(q => q.lesson === j);
    const attempted = qs.filter(q => S.completed.includes(q.id)).length;
    const mastered = qs.filter(q => S.mastered.includes(q.id)).length;
    const tries = qs.reduce((n,q) => n+(S.stats[q.id]?.tries || 0),0);
    const hits = qs.reduce((n,q) => n+(S.stats[q.id]?.hits || 0),0);
    return `<p class="lessonStats"><bdi>${esc(l.en)}</bdi><br>
      المنجز ${attempted}/${qs.length} · الإتقان ${mastered}/${qs.length} · المحاولات ${tries}
      · الدقة ${tries ? Math.round(hits*100/tries)+'%' : '—'}</p>`;
  });
  const notes = [...QUESTIONS.filter(q => q.note), ...REVIEWS.filter(r => r.note)];   // things the sheet leaves unclear
  const date = t => { try { return new Date(t).toLocaleDateString('ar', { day: 'numeric', month: 'short' }); } catch { return ''; } };
  app.innerHTML = `
  <section class="panel" dir="rtl">
    <h2>👨‍👩‍👦 صفحة ولي الأمر</h2>
    <p>أتقن <b>${S.mastered.length}</b> من <b>${QUESTIONS.length}</b> سؤالًا · ⭐ ${S.stars} نجمة · ${S.mistakes.length} سؤال يحتاج مراجعة</p>
    <p>أنجز ${QUESTIONS.filter(q=>S.completed.includes(q.id)).length} من ${QUESTIONS.length} سؤالًا للتصحيح الآلي.</p>
    ${REVIEWS.length ? `<p>أنشطة المراجعة اليدوية المنجزة ${REVIEWS.filter(q=>S.completed.includes(q.id)).length}/${REVIEWS.length}</p>` : ''}
    <details><summary>التقدّم حسب الدرس</summary>${lessons.join('')}</details>
    <h3>الإتقان حسب أجزاء الورقة</h3>
    ${Object.entries(SECTIONS).map(([k, s]) => {
      const qs = QUESTIONS.filter(q => q.sec === k), done = qs.filter(q => S.mastered.includes(q.id)).length;
      return `<div class="prow"><span>${isPart(k) ? k + ' – ' : ''}${RTL ? s.en : s.ar || s.en}</span><div class="bar"><i style="width:${done / qs.length * 100}%"></i></div><b>${done}/${qs.length}</b></div>`;
    }).join('')}
  </section>
  <section class="panel" dir="rtl">
    <h3>النشاط</h3>
    ${recent.length ? `<details><summary>أحدث الأخطاء</summary>${recent.map(q=>`<p>${date(S.stats[q.id].missed)} · <bdi>${esc(q.s)}</bdi> · ✅ <bdi>${esc(answerText(q))}</bdi></p>`).join('')}</details>` : ''}
    <p>${acc === null ? 'لا توجد محاولات مسجّلة بعد.' : `الدقة <b>${acc}%</b> في ${tries} محاولة`} · 🔥 تحدّي اليوم: ${S.streak || 0} يوم متتالٍ (الأفضل ${S.longest || 0})</p>
    <p>${Object.entries(S.days).slice(-7).reverse().map(([d, n]) => `<span class="pill">${esc(d.split('-').slice(1).reverse().join('/'))} · ${n}</span>`).join('') || ''}</p>
    ${notes.length ? `<details class="sourceIssue"><summary>ملاحظات على ورقة المدرسة (${notes.length})</summary>
      ${notes.map(n => `<div dir="ltr"><b>${n.number}. ${esc(n.s)}</b>
        ${n.asset?`<img class="sheet" src="${esc(n.asset)}" alt="Original worksheet question ${n.number}">`:''}
        <p>${esc(n.work?.note || n.note)}</p></div>`).join('')}</details>` : ''}
  </section>
  <section class="panel">
    <h3 dir="rtl">أكثر الأسئلة خطأً</h3>
    ${missed.length ? missed.map(({ q, n }) => `<div class="review"><b>${esc(q.s).replaceAll('___', '_____')}</b>
      <p>✅ ${esc(answerText(q))} <span class="pill x">✗ ${n}</span> ${S.mastered.includes(q.id) && !S.mistakes.includes(q.id) ? '<span class="pill">أتقنه الآن</span>' : ''}</p>
      <p class="ar">${q.ar || ''}</p></div>`).join('<hr>') : '<p class="ar">لا توجد أخطاء مسجلة بعد.</p>'}
    ${S.mistakes.length ? '<button class="primary wide" data-act="mistakes">🔁 Practice these mistakes</button>' : ''}
  </section>
  <section class="panel">
    <h3 dir="rtl">آخر النتائج</h3>
    ${S.history.length ? S.history.map(h => `<div class="prow"><span>${h.exam ? '📝' : '🎯'} ${h.title.replace(/[<>&]/g,'')}</span><b>${h.score}/${h.total}</b><span class="muted">${date(h.t)}</span></div>`).join('') : '<p class="ar">لم يكمل أي تدريب بعد.</p>'}
  </section>
  <div class="row">
    <button data-go="print">🖨️ Worksheets <small class="ar">أوراق عمل للطباعة</small></button>
    <button data-act="export">💾 Export progress <small class="ar">تصدير التقدم</small></button>
  </div>
  <button data-act="reset" class="ghost wide">🗑️ Reset progress <span class="ar">حذف التقدم</span></button>`;
};
ACTIONS.reset = () => { if (confirm('Delete all stars and progress?\nهل تريد حذف كل التقدم؟')) { S = fresh(); S.total = QUESTIONS.length; save(); go('home'); } };

/* ---------- LEARN (flash cards) ---------- */
VIEWS.learn = () => {
  if (!ctx || ctx.view !== 'learn') ctx = { view: 'learn', lesson: -1, i: 0 };
  const list = WORDS.filter(w => ctx.lesson < 0 || w[0] === ctx.lesson);
  // A lesson with no dedicated word cards still has examples from the school sheet.
  if (!list.length) {
    const examples = QUESTIONS.filter(q => q.lesson === ctx.lesson);
    if (!examples.length) return go('home', null);
    ctx.i = (ctx.i + examples.length) % examples.length;
    const q = examples[ctx.i];
    ctx.say = (q.passage || q.s) + '. ' + answerText(q);
    app.innerHTML = `<section class="panel card">
      <p>${esc(LESSONS[q.lesson].en)} · ${ctx.i+1}/${examples.length}</p>
      ${q.passage ? English.passage(q) : q.asset ? `<img class="photo" src="${esc(q.asset)}" alt="${esc(q.altText)}">` : ''}
      <h2>${qHTML(q)}</h2>
      <p class="keyAnswer">${esc(answerText(q))}</p>
      <p>${esc(q.e)}</p>
      <button data-act="say">🔊 ${T('Listen','استمع')}</button>
      <div class="row">
        <button data-act="cardnav" data-d="-1">${T('Back','السابق')}</button>
        <button data-act="cardnav" data-d="1">${T('Next','التالي')}</button>
      </div>
      <button class="wide primary" data-act="lessonquiz">${T('Practice this lesson','تدرّب على هذا الدرس')}</button>
      <button class="wide" data-go="home">${T('All lessons','كل الدروس')}</button>
    </section>`;
    return;
  }
  ctx.i = (ctx.i + list.length) % list.length;
  const w = list[ctx.i], L = LESSONS[w[0]], p = WORD_PICS[w[1]];
  app.innerHTML = `
  <div class="chips">
    <button class="chip ${ctx.lesson < 0 ? 'on' : ''}" data-act="lfilter" data-l="-1">All</button>
    ${LESSONS.map((l, j) => `<button class="chip ${ctx.lesson === j ? 'on' : ''}" data-act="lfilter" data-l="${j}" aria-label="${l.en}">${l.icon}</button>`).join('')}
  </div>
  <section class="panel card">
    <div class="muted">${L.icon} ${L.en} · ${ctx.i + 1} / ${list.length}</div>
    ${p ? pic(p, 'photo') : `<div class="emoji">${w[4]}</div>`}
    <div class="word">${w[1]}</div>
    ${w[2] ? `<div class="ar arword">${w[2]}</div>` : ''}
    <p>${w[3]}</p>
    <button class="primary" data-act="say">🔊 ${T('Listen', 'استمع')}</button>
    <div class="row"><button data-act="cardnav" data-d="-1">${T('← Back', 'السابق →')}</button><button data-act="cardnav" data-d="1">${T('Next →', 'التالي ←')}</button></div>
  </section>
  ${SUBJECT.lab ? '<section class="panel"><div id="lab" data-open="1"></div></section>' : ''}
  <button class="primary wide" data-act="lessonquiz">🎯 ${ctx.lesson < 0 ? T('Practice all questions', 'تدرّب على كل الأسئلة') : T('Practice this lesson', 'تدرّب على هذا الدرس')}</button>`;
  ctx.say = `${w[1]}. ${w[3]}`;
  if (S.autoRead && ctx.spoken !== w[1]) { ctx.spoken = w[1]; speak(w[1]); }
};
ACTIONS.say = () => speak(ctx.say);
ACTIONS.cardnav = b => { ctx.i += +b.dataset.d; sfx.tap(); render(); };
ACTIONS.lfilter = b => { ctx.lesson = +b.dataset.l; ctx.i = 0; render(); };
ACTIONS.lessonquiz = () => {
  const l = ctx.lesson;
  startQuiz({ title: l < 0 ? 'All questions' : LESSONS[l].en, list: shuffle(QUESTIONS.filter(q => l < 0 || q.lesson === l)) });
};

/* ---------- QUIZ (practice + exam) ---------- */
function startQuiz({ title, list, exam = false, bestKey = '', daily = false, transient = false }) {
  if (!list.length) return go('home');
  go('quiz', { view: 'quiz', title, list, exam, bestKey, daily, transient, i: 0, score: 0, answers: [], optsHist: [], taps: [], opts: null, sel: null, done: false });
}
function optionsFor(q, exam) {
  if (q.type === 'spot') return [];
  if (q.fixed) return q.opts;                                      // True/False, Alike/Different stay in place
  if (q.few) return shuffle([q.a, ...pick(q.opts.filter(o => o !== q.a), q.few - 1)]);
  if (q.bank && !exam) return shuffle([q.a, ...pick(q.opts.filter(o => o !== q.a), 3)]);
  if (exam && (q.sheetOrder || q.bank)) return q.opts;            // same order as the printed sheet
  let o = shuffle(q.opts);                                         // mixed, so the position never gives the answer away
  if (q.type === 'order') while (same(o, q.a)) o = shuffle(q.opts);
  return o;
}
VIEWS.quiz = () => {
  const c = ctx, q = c.list[c.i];
  if (!c.exam && !c.transient) { S.pending = c.list.slice(c.i).map(item => item.id); save(); }   // lets the child resume later
  if (!c.opts) c.opts = optionsFor(q, c.exam);
  if (!c.sel) c.sel = c.exam && Array.isArray(c.answers[c.i]) ? [...c.answers[c.i]] : [];
  const multi = isMulti(q), tf = q.opts === TF, last = c.i + 1 === c.list.length;
  const tiny = c.opts.length > 0 && c.opts.every(o => strip(o).length <= 2);
  const grid = q.pics ? 'pics' + (c.opts.length > 4 ? ' many' : '') : tf ? 'tf' : tiny ? 'letters' : c.opts.length > 4 ? 'bank' : '';
  app.innerHTML = `
  <section class="panel quiz">
    <div class="muted">${c.exam ? '📝 Exam' : c.title} · ${SECTIONS[q.sec].icon} ${secShort(q.sec)} · ${c.i + 1} / ${c.list.length}${c.exam ? '' : ` · ⭐ ${c.score}`}</div>
    <div class="bar"><i style="width:${c.i / c.list.length * 100}%"></i></div>
    ${q.hint ? `<p class="hint">${esc(q.hint)}</p>` : ''}
    ${q.passage ? English.passage(q) : ''}
    ${!q.passage ? sheetPicture(q) : ''}
    <h2 class="q ${q.letter ? 'bigword' : ''}">${qHTML(q)}</h2>
    ${S.showAr && q.ar ? `<p class="ar">${q.ar}</p>` : ''}
    <button class="small" data-act="readq">🔊 ${T('Read', 'استمع')}</button>
    ${q.scene ? `<div class="scene">${q.scene.map(x => pic(x)).join('')}</div>` : ''}
    ${q.type === 'spot' ? `<div class="spot" data-act="spot">${pic(q.spot.img)}<i class="ring" hidden></i><i class="dot" hidden></i></div>` : `
    ${q.type === 'order' && !q.pics ? '<p id="picked" class="picked" aria-live="polite">…</p>' : ''}
    <div class="opts ${grid}">
      ${c.opts.map((o, j) => `<button class="opt" data-act="answer" data-j="${j}" ${q.pics ? `aria-label="Picture ${j + 1}"` : ''}>${
        q.pics ? pic(o) : `${tf ? (o === TF[0] ? '✅ ' : '❌ ') : ''}${esc(strip(o))}${S.showAr && arOf(o) ? `<small class="ar">${arOf(o)}</small>` : ''}`}<b class="badge" hidden></b></button>`).join('')}
    </div>`}
    ${!c.exam && q.work ? '<div class="steps"></div>' : ''}
    <p id="feedback" aria-live="polite"></p>
    <div class="row">
      ${c.exam && c.i > 0 ? `<button data-act="prevq">${T('← Back', 'السابق →')}</button>` : ''}
      ${multi && !c.exam ? `<button id="check" class="primary" data-act="check" disabled>${T('Check ✓', 'تحقّق ✓')}</button>` : ''}
      <button id="next" class="primary" data-act="nextq" hidden>${last ? T('Finish 🏁', 'إنهاء 🏁') : T('Next →', 'التالي ←')}</button>
    </div>
    ${!c.exam && (SUBJECT.lab || SUBJECT.id === 'arabic') ? toolsHTML() : ''}
  </section>
  <button class="ghost wide" data-act="quit">✖ ${T('Stop', 'إيقاف')}</button>`;
  const steps=$('.steps');
  if (steps) import('./math-steps.mjs').then(m=>{
    if (steps.isConnected) m.walkthrough(steps,q.work,{tap:sfx.tap,count:sfx.count,sound:()=>S.sound,speak});
  }).catch(()=>{steps.textContent='Reconnect to load the steps · أعد الاتصال لتحميل الشرح';});
  if (c.exam) {                                   // coming back to an answered exam question
    const a = c.answers[c.i];
    if (q.type === 'spot' && c.taps[c.i]) showDot(c.taps[c.i]);
    else if (multi) paintSel();
    else if (a !== undefined) $$('.opt').forEach((b, j) => b.classList.toggle('sel', c.opts[j] === a));
    if (a !== undefined) $('#next').hidden = false;
  }
  if (S.autoRead && !q.passage && c.spokenI !== c.i) { c.spokenI = c.i; speak(q.say || q.s); }
};
function paintSel() {                             // multi / order: show what is picked without redrawing the question
  const c = ctx, q = c.list[c.i];
  $$('.opt').forEach((b, j) => {
    const k = c.sel.indexOf(c.opts[j]);
    b.classList.toggle('sel', k >= 0); b.setAttribute('aria-pressed', k >= 0);
    const badge = $('.badge', b); badge.hidden = !(q.type === 'order' && k >= 0); badge.textContent = k + 1;
  });
  if ($('#picked')) $('#picked').textContent = c.sel.map(strip).join(q.opts.every(o => strip(o).length < 2) ? '' : ' ') || '…';
  const ready = q.type === 'order' ? c.sel.length === c.opts.length : c.sel.length > 0;
  if (c.exam) { c.answers[c.i] = ready ? [...c.sel] : undefined; $('#next').hidden = !ready; }
  else if ($('#check')) $('#check').disabled = !ready;
}
function showDot(p, cls = '') {
  const d = $('.spot .dot'); d.hidden = false; d.className = 'dot ' + cls;
  d.style.left = p.x * 100 + '%'; d.style.top = p.y * 100 + '%';
}
ACTIONS.readq = () => { const q = ctx.list[ctx.i]; speak((q.passage ? q.passage + ' ' : '') + (q.say || q.s)); };
ACTIONS.quit = () => { if (!ctx.exam || confirm('Stop the exam?\nهل تريد إيقاف الاختبار؟')) go('home', null); };
ACTIONS.answer = b => {
  const c = ctx, q = c.list[c.i], o = c.opts[+b.dataset.j];
  if (c.done) return;
  if (isMulti(q)) {                               // tap to pick, tap again to remove
    c.sel = c.sel.includes(o) ? c.sel.filter(x => x !== o) : [...c.sel, o];
    sfx.tap(); return paintSel();
  }
  if (c.exam) {                                   // exam: just remember the choice, no hints
    c.answers[c.i] = o; sfx.tap();
    $$('.opt').forEach(z => z.classList.toggle('sel', z === b));
    $('#next').hidden = false; return;
  }
  grade(o);
};
ACTIONS.check = () => grade([...ctx.sel]);
ACTIONS.spot = (b, e) => {
  const c = ctx, q = c.list[c.i];
  if (c.done) return;
  const r = $('img', b).getBoundingClientRect(), p = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  if (p.x < 0 || p.x > 1 || p.y < 0 || p.y > 1) return;
  const [x0, y0, x1, y1] = q.spot.zone, hit = p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1;
  c.taps[c.i] = p;
  if (c.exam) { c.answers[c.i] = hit ? 'hit' : 'miss'; sfx.tap(); showDot(p); $('#next').hidden = false; return; }
  grade(hit ? 'hit' : 'miss');
};
function showRing(q) {
  const [x0, y0, x1, y1] = q.spot.zone, r = $('.spot .ring');
  r.hidden = false; r.style.cssText = `left:${x0 * 100}%;top:${y0 * 100}%;width:${(x1 - x0) * 100}%;height:${(y1 - y0) * 100}%`;
}
function grade(ans) {                             // practice: show right / wrong at once
  const c = ctx, q = c.list[c.i], ok = isRight(q, ans);
  c.answers[c.i] = ans; c.done = true;
  if (ok) { c.score++; addStars(1); sfx.ok(); } else sfx.no();
  markResult(q, ok);
  if (q.type === 'spot') { showRing(q); if (!ok) showDot(c.taps[c.i], 'bad'); }
  else $$('.opt').forEach((z, j) => {
    const o = c.opts[j], chosen = Array.isArray(ans) ? ans.includes(o) : ans === o;
    const right = Array.isArray(q.a) ? q.a.includes(o) : o === q.a || (ok && chosen);        // an accepted second answer is right too
    z.disabled = true; z.classList.remove('sel');
    if (right) z.classList.add('good'); else if (chosen) z.classList.add('bad');
    if (q.type === 'order' && !q.check) { const bd = $('.badge', z); bd.hidden = false; bd.textContent = (ok ? ans : q.a).indexOf(o) + 1; }
  });
  if ($('#check')) $('#check').hidden = true;
  if (!ok && $('.walk')) $('.walk').open = true;                       // a wrong answer opens the worked solution
  $('#feedback').innerHTML = `<b>${ok ? T('🌟 Great job!', '🌟 أحسنت!') : T('💪 Good try!', '💪 محاولة جيدة!')}</b> ${ok || q.type === 'spot' ? '' : `${T('Answer', 'الإجابة')}: <b>${esc(answerText(q))}</b>. `}${esc(q.e)}`;
  if (q.reveal) $('#feedback').insertAdjacentHTML('afterbegin', `<div class="scene sm"><img class="sheet" src="${esc(q.reveal)}" alt="${esc(q.altText)}"></div>`);
  if (q.passage) $('#feedback').insertAdjacentHTML('beforeend', English.evidence(q));

  $('#next').hidden = false; $('#next').focus({ preventScroll: true });
  if (q.passage) English.stopReading();
  if (S.autoRead) speak(spoken(q));
}
ACTIONS.prevq = () => { const c = ctx; c.optsHist[c.i] = c.opts; c.i--; c.opts = c.optsHist[c.i]; c.sel = null; render(); };
ACTIONS.nextq = () => {
  const c = ctx;
  c.optsHist[c.i] = c.opts;
  c.i++; c.opts = c.optsHist[c.i] || null; c.sel = null; c.done = false;
  if (c.i < c.list.length) return render();
  finishQuiz(c);
};
function finishQuiz(c) {
  if (c.exam) {
    c.score = 0;
    c.list.forEach((q, j) => { const ok = isRight(q, c.answers[j]); if (ok) c.score++; markResult(q, ok); });
    addStars(c.score);
  }
  if (!c.exam && !c.transient) delete S.pending;
  if (c.daily) { c.dailyFirst = S.daily !== Progress.day(); Progress.daily(S); }        // +3 stars and the streak, once a day
  if (c.bestKey) S.best[c.bestKey] = Math.max(S.best[c.bestKey] || 0, c.score);
  if (c.exam || c.list.length >= 5) S.history = [{ t: Date.now(), title: c.title, score: c.score, total: c.list.length, exam: c.exam }, ...S.history].slice(0, 12);
  save();
  go('result', { ...c, view: 'result' });
};

/* ---------- RESULT ---------- */
VIEWS.result = () => {
  const c = ctx, total = c.list.length, pct = Math.round(c.score / total * 100);
  const wrong = c.list.map((q, j) => ({ q, a: c.answers[j] })).filter(x => !isRight(x.q, x.a));
  const bySec = Object.keys(SECTIONS).map(k => {
    const idx = c.list.map((q, j) => q.sec === k ? j : -1).filter(j => j >= 0);
    return idx.length ? `<span class="pill">${secShort(k)}: ${idx.filter(j => isRight(c.list[j], c.answers[j])).length}/${idx.length}</span>` : '';
  }).join('');
  const answerPics = q => q.type === 'spot' ? `<div class="spot sm">${pic(q.spot.img)}<i class="ring" style="left:${q.spot.zone[0] * 100}%;top:${q.spot.zone[1] * 100}%;width:${(q.spot.zone[2] - q.spot.zone[0]) * 100}%;height:${(q.spot.zone[3] - q.spot.zone[1]) * 100}%"></i></div>`
    : q.pics ? `<div class="thumbs">${[].concat(q.a).map((o, n) => `<span>${pic(o, '', true)}${q.type === 'order' ? `<b class="badge">${n + 1}</b>` : ''}</span>`).join('')}</div>` : '';
  app.innerHTML = `
  <section class="panel center">
    <div class="emoji">${pct === 100 ? '🏆' : pct >= 80 ? '🌟' : pct >= 50 ? '👍' : '💪'}</div>
    <h2>${pct === 100 ? T('Perfect!', 'ممتاز!') : pct >= 80 ? T('Great work!', 'عمل رائع!') : pct >= 50 ? T('Good job!', 'أحسنت!') : T('Keep practicing!', 'واصل التدريب!')}</h2>
    <div class="word">${c.score} / ${total}</div>
    <p class="muted">${T(`${pct}% correct`, `${pct}% إجابات صحيحة`)}</p>
    ${c.daily ? `<p class="pill">🔥 ${S.streak} day${S.streak > 1 ? 's' : ''} in a row${c.dailyFirst ? ' · +3 ⭐' : ''}</p>` : ''}
    <p>${bySec}</p>
    ${c.school ? '<p>Writing · 6 tasks for adult review</p><button data-go="writing">Review writing</button>' : ''}
    <div class="row">
      <button data-go="home">🏠 ${T('Home', 'الرئيسية')}</button>
      ${wrong.length ? `<button class="primary" data-act="retry">🔁 ${T('Practice mistakes', 'راجع الأخطاء')}</button>` : ''}
    </div>
  </section>
  ${wrong.length ? `<h3>Let’s review <span class="ar">لنراجع معًا</span></h3>` : ''}
  ${wrong.map(({ q, a }) => `<section class="panel review">
      <b>${q.s.includes('___') && !Array.isArray(q.a) ? esc(q.s).replaceAll('___', `<u>${esc(q.a)}</u>`) : qHTML(q)}</b>
      ${sheetPicture(q,true)}
      ${q.scene ? `<div class="scene sm">${q.scene.map(x => pic(x)).join('')}</div>` : ''}
      ${answerPics(q)}
      <p>✅ ${esc(answerText(q))}${a && !q.pics && q.type !== 'spot' ? ` &nbsp; <span class="x">✗ ${esc([].concat(a).map(strip).join(' '))}</span>` : ''}</p>
      <p class="muted">${esc(q.e)}</p>
      ${q.passage ? English.evidence(q) : ''}
      ${q.ar ? `<p class="ar">${q.ar.replace('___', arOf(q.a) || '___')}</p>` : ''}
    </section>`).join('')}`;
  if (!c.celebrated) { c.celebrated = true; if (pct >= 80) { sfx.win(); confetti(); } }
};
ACTIONS.retry = () => {
  const c = ctx;
  startQuiz({ title: 'My mistakes', list: shuffle(c.list.filter((q, j) => !isRight(q, c.answers[j]))), transient: c.transient });
};

/* ---------- EXAM ---------- */
const QUOTA = SUBJECT.examQuota, QUOTA_N = QUOTA ? Object.values(QUOTA).reduce((a, b) => a + b, 0) : 0;
VIEWS.exam = () => {
  const n = QUESTIONS.length;
  app.innerHTML = QUOTA ? `
  <section class="panel center">
    <div class="emoji">📝</div>
    <h2>Exam time</h2>
    <p>${QUOTA_N} questions from every part of the revision sheet, in the same order. You see the answers at the end.</p>
    <p class="ar">${QUOTA_N} سؤالًا من كل أجزاء ورقة المراجعة بنفس الترتيب، والنتيجة تظهر في النهاية.</p>
    <p class="muted">Best score: ${S.best.exam || 0} / ${QUOTA_N}</p>
    <button class="primary wide" data-act="quotaexam">Start the exam ▶</button>
    <button class="wide" data-act="fullexam">Whole sheet (${n} questions) <small class="muted">Best: ${S.best.examFull || 0} / ${n}</small></button>
  </section>` : `
  <section class="panel center">
    <div class="emoji">📝</div>
    <h2>Exam time</h2>
    <p>${n} questions in the same order as the revision sheet. You see the answers at the end.</p>
    <p class="ar">${n} سؤالًا بنفس ترتيب ورقة المراجعة، والنتيجة تظهر في النهاية.</p>
    <p class="muted">Best score: ${S.best.exam || 0} / ${n}</p>
    <button class="primary wide" data-act="fullexam">Start the exam ▶</button>
    <button class="wide" data-act="miniexam">Mini exam (12 questions)</button>
  </section>`;
};
const bySheet = (a, b) => a.n - b.n;
ACTIONS.fullexam = () => startQuiz({ title: QUOTA ? 'Whole sheet' : 'Exam', list: [...QUESTIONS], exam: true, bestKey: QUOTA ? 'examFull' : 'exam' });
ACTIONS.quotaexam = () => startQuiz({ title: 'Exam', exam: true, bestKey: 'exam', list: Object.entries(QUOTA).flatMap(([k, n]) => pick(QUESTIONS.filter(q => q.sec === k), n).sort(bySheet)) });
ACTIONS.miniexam = () => startQuiz({ title: 'Mini exam', exam: true, list: Object.keys(SECTIONS).flatMap(k => pick(QUESTIONS.filter(q => q.sec === k), 3).sort(bySheet)) });

/* ---------- GAMES MENU ---------- */
const CYCLE_TOTAL = CYCLES ? CYCLES.reduce((n, c) => n + c.steps.length, 0) : 0;
const PLAYS = ({
  math: [['stories','🎭','Story theater','مسرح المسائل'],['market','🍎','Tens market','سوق العشرات']],
  arabic: [['train','🚂','Syllable train','قطار المقاطع']],
  science: [['homes','🏞️','Who lives here?','من يعيش هنا؟']]
})[SUBJECT.id] || [];
for (const [id] of PLAYS) VIEWS[id] = () => {
  app.innerHTML='<div id="play">Loading…</div>';
  const host=$('#play');
  import('./games.mjs').then(games=>{
    if(!host.isConnected)return;
    games[id](host,{
      rtl:RTL, fx:sfx, speak, hush,
      sound:()=>S.sound,
      canSpeak:()=>!!voice,
      toggle:()=>{S.sound=!S.sound;save();},
      text:n=>{const t=QUESTIONS[n-1].work.text;return t.slice(0,t.lastIndexOf('?')+1);},
      finish:score=>{
        S.best[id]=Math.max(S.best[id]||0,score);
        addStars(score);save();sfx.win();if(score>=4)confetti();
      }
    });
  }).catch(()=>{host.textContent='Reconnect to load the game · أعد الاتصال لتحميل اللعبة';});
};
VIEWS.games = () => {
  app.innerHTML = `
  <h3>${T('Games <span class="ar">الألعاب</span>', 'الألعاب')}</h3>
  <div class="grid">
    ${SUBJECT.id==='math'?'<button class="tile" data-go="pond"><span class="big">🐸</span><b>Frog hops</b><small class="ar">قفزات الضفدع</small><small class="muted">Best '+(S.best.pond||0)+' / 5</small></button>':''}
    ${PLAYS.map(([id,icon,en,ar])=>`<button class="tile" data-go="${id}"><span class="big">${icon}</span><b>${T(en,ar)}</b>${RTL?'':`<small class="ar">${ar}</small>`}<small class="muted">${T('Best','الأفضل')}: ${S.best[id]||0} / 5</small></button>`).join('')}
    <button class="tile" data-act="quick"><span class="big">⚡</span><b>Quick 10</b><small class="ar">١٠ أسئلة سريعة</small><small class="muted">Best: ${S.best.quick || 0}/10</small></button>
    ${MEMORY.length >= 6 ? `<button class="tile" data-act="memory"><span class="big">🧠</span><b>Memory Match</b><small class="ar">لعبة الذاكرة</small><small class="muted">${S.best.memory ? 'Best: ' + S.best.memory + ' moves' : 'Find the pairs'}</small></button>` : ''}
    ${MATCH_SETS.map((m, j) => `<button class="tile" data-act="match" data-g="${j}"><span class="big">${m.icon}</span><b>${m.en}</b><small class="ar">${m.ar}</small><small class="muted">Best: ${S.best[m.id] || 0}/${Math.min(m.max || 99, m.pairs.length)}</small></button>`).join('')}
    <button class="tile" data-act="generated"><span class="big">🎲</span><b>New questions</b><small class="ar">أسئلة جديدة كل مرة</small><small class="muted">Best: ${S.best.generated || 0}/10</small></button>
    ${BUILDS.length ? `<button class="tile" data-act="build"><span class="big">🧩</span><b>${SUBJECT.buildName[0]}</b><small class="ar">${SUBJECT.buildName[1]}</small><small class="muted">Best: ${S.best.build || 0}/6</small></button>` : ''}
    ${REVIEWS.length ? `<button class="tile" data-go="writing"><span class="big">✍️</span><b>Writing corner</b><small class="ar">ركن الكتابة</small><small class="muted">${REVIEWS.filter(r => S.completed.includes(r.id)).length}/${REVIEWS.length}</small></button>` : ''}
    ${CYCLES ? `<button class="tile" data-act="cycle"><span class="big">🔄</span><b>Life Cycle Puzzle</b><small class="ar">رتب مراحل النمو</small><small class="muted">Best: ${S.best.cycle || 0}/${CYCLE_TOTAL}</small></button>` : ''}
    ${SORTS.map((g, j) => `<button class="tile" data-act="sort" data-g="${j}"><span class="big">${g.icon}</span><b>${g.en}</b><small class="ar">${g.ar}</small><small class="muted">Best: ${S.best['sort-' + g.id] || 0}/${Math.min(g.max || 99, g.items.length)}</small></button>`).join('')}
  </div>`;
};
if (SUBJECT.id==='math') VIEWS.pond = () => {
  app.innerHTML='<div id="pond">Loading…</div>';
  const host=$('#pond');
  import('./pond.mjs').then(({pond})=>{
    if(!host.isConnected)return;
    pond(host,{
      sound:()=>S.sound,
      toggle:()=>{S.sound=!S.sound;save();},
      fx:sfx,
      finish:score=>{
        S.best.pond=Math.max(S.best.pond||0,score);
        addStars(score);save();sfx.win();
      }
    });
  }).catch(()=>{host.textContent='Reconnect to load the game · أعد الاتصال لتحميل اللعبة';});
};
ACTIONS.quick = () => startQuiz({ title: '⚡ Quick 10', list: pick(QUESTIONS, 10), bestKey: 'quick' });
const face = k => k.img ? pic(k.img) : `<b>${esc(k.text)}</b>`;       // a game card is a picture or a word
const cardName = k => k.text || picName(k.img);

/* ---------- MEMORY MATCH ---------- */
ACTIONS.memory = () => {
  const pairs = pick(MEMORY, 6);
  const cards = shuffle(pairs.flatMap((p, n) => p.map((k, side) => ({ ...k, n, side }))));
  go('memory', { view: 'memory', cards, open: [], done: [], moves: 0, busy: false });
};
VIEWS.memory = () => {
  const c = ctx;
  app.innerHTML = `
  <section class="panel">
    <div class="muted">🧠 Memory Match · Moves: ${c.moves} · Pairs: ${c.done.length / 2} / 6</div>
    <p class="ar">اقلب بطاقتين متطابقتين</p>
    <div class="memory">${c.cards.map((k, j) => {
      const up = c.open.includes(j) || c.done.includes(j);
      return `<button class="mcard ${up ? 'up' : ''} ${c.done.includes(j) ? 'good' : ''}" data-act="flip" data-j="${j}" aria-label="${up ? cardName(k) : 'Card ' + (j + 1)}">${up ? face(k) : '❓'}</button>`;
    }).join('')}</div>
  </section>
  <button class="ghost wide" data-go="games">✖ Stop</button>`;
};
ACTIONS.flip = b => {
  const c = ctx, j = +b.dataset.j;
  if (c.busy || c.open.includes(j) || c.done.includes(j)) return;
  c.open.push(j); sfx.tap();
  if (c.cards[j].text || SUBJECT.speakPics) speak(cardName(c.cards[j]));   // word cards are read aloud
  if (c.open.length < 2) return render();
  c.moves++;
  const [x, y] = c.open, ok = c.cards[x].n === c.cards[y].n && c.cards[x].side !== c.cards[y].side;
  if (ok) {
    c.done.push(x, y); c.open = []; sfx.ok(); addStars(1); render();
    if (c.done.length === c.cards.length) setTimeout(() => {
      if (ctx !== c) return;
      S.best.memory = Math.min(S.best.memory || 99, c.moves); save();
      finishGame('🧠 Memory Match', `All pairs found in ${c.moves} moves!`, 'memory');
    }, 700);
  } else {
    c.busy = true; render(); sfx.no();
    setTimeout(() => { if (ctx !== c) return; c.open = []; c.busy = false; if (view === 'memory') render(); }, 1100);
  }
};

/* ---------- MATCHING (tap one on the left, then its partner on the right) ---------- */
ACTIONS.match = b => {
  const gi = +b.dataset.g || 0, set = MATCH_SETS[gi], order = shuffle(set.pairs.map((_, n) => n)).slice(0, set.max || set.pairs.length), rounds = [];
  for (let s = 0; s < order.length; s += 3) rounds.push(order.slice(s, s + 3));
  if (rounds.length > 1 && rounds[rounds.length - 1].length === 1) rounds[rounds.length - 2].push(rounds.pop()[0]);
  go('match', { view: 'match', gi, set, total: order.length, rounds, r: 0, right: shuffle(rounds[0]), sel: null, done: [], score: 0, missed: [], over: false });
};
VIEWS.match = () => {
  const c = ctx, s = c.set;
  if (c.over) return finishGame(`${s.icon} ${s.en}`, `${c.score} / ${c.total} on the first try`, 'match', c.score / c.total, c.gi);
  const btn = (n, side) => { const k = s.pairs[n][side], d = c.done.includes(n);
    return `<button class="${side ? 'mpic' : 'mword'} ${!side && c.sel === n ? 'sel' : ''} ${d ? 'good' : ''}" data-act="${side ? 'mright' : 'mleft'}" data-n="${n}" aria-label="${k.text || 'Picture'}" ${d ? 'disabled' : ''}>${face(k)}${k.text && S.showAr && arOf(k.text) ? `<small class="ar">${arOf(k.text)}</small>` : ''}</button>`; };
  app.innerHTML = `
  <section class="panel">
    <div class="muted">${s.icon} ${s.en} · Round ${c.r + 1} / ${c.rounds.length} · ⭐ ${c.score}</div>
    <p>Tap one on the left, then its partner. <span class="ar">اضغط على اليسار ثم على ما يناسبه</span></p>
    <div class="match">
      <div class="col">${c.rounds[c.r].map(n => btn(n, 0)).join('')}</div>
      <div class="col">${c.right.map(n => btn(n, 1)).join('')}</div>
    </div>
  </section>
  <button class="ghost wide" data-go="games">✖ Stop</button>`;
};
ACTIONS.mleft = b => { const c = ctx; c.sel = +b.dataset.n; sfx.tap(); speak(cardName(c.set.pairs[c.sel][0])); render(); };
ACTIONS.mright = b => {
  const c = ctx, n = +b.dataset.n;
  if (c.sel === null) { b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 400); return; }
  if (n === c.sel) {
    c.done.push(n);
    if (!c.missed.includes(n)) { c.score++; addStars(1); }
    c.sel = null; sfx.ok(); render();
    if (c.rounds[c.r].every(x => c.done.includes(x))) setTimeout(() => {
      if (ctx !== c) return;
      if (++c.r < c.rounds.length) c.right = shuffle(c.rounds[c.r]);
      else { c.over = true; S.best[c.set.id] = Math.max(S.best[c.set.id] || 0, c.score); save(); }
      if (view === 'match') render();
    }, 650);
  } else {
    if (!c.missed.includes(c.sel)) c.missed.push(c.sel);
    sfx.no(); b.classList.add('shake', 'bad'); setTimeout(() => b.classList.remove('shake', 'bad'), 500);
  }
};

/* ---------- LIFE CYCLE PUZZLE ---------- */
ACTIONS.cycle = () => go('cycle', { view: 'cycle', r: 0, chosen: [], pool: shuffle([0, 1, 2]), score: 0, missed: false, over: false });
VIEWS.cycle = () => {
  const c = ctx;
  if (c.over) return finishGame('🔄 Life Cycle Puzzle', `${c.score} / ${CYCLE_TOTAL} on the first try`, 'cycle', c.score / CYCLE_TOTAL);
  const cy = CYCLES[c.r];
  app.innerHTML = `
  <section class="panel center">
    <div class="muted">🔄 Life Cycle Puzzle · ${c.r + 1} / ${CYCLES.length} · ⭐ ${c.score}</div>
    <h2>${cy.name} life cycle</h2>
    <p>Tap the pictures in order. <span class="ar">اضغط الصور بالترتيب · دورة حياة ${cy.ar}</span></p>
    <div class="chain">${cy.steps.map((st, n) => `<span class="${n < c.chosen.length ? 'filled' : ''}">${n < c.chosen.length ? pic(st[1], '', true) + `<small>${st[0]}</small>` : n + 1}</span>`).join('<b>→</b>')}</div>
    <div class="opts pics many">${c.pool.map(n => `<button class="opt ${c.chosen.includes(n) ? 'good' : ''}" data-act="stage" data-n="${n}" aria-label="Picture" ${c.chosen.includes(n) ? 'disabled' : ''}>${pic(cy.steps[n][1])}</button>`).join('')}</div>
    <p id="feedback" aria-live="polite"></p>
  </section>
  <button class="ghost wide" data-go="games">✖ Stop</button>`;
};
ACTIONS.stage = b => {
  const c = ctx, n = +b.dataset.n, cy = CYCLES[c.r];
  if (c.busy) return;
  if (n !== c.chosen.length) {
    c.missed = true; sfx.no(); b.classList.add('shake', 'bad'); setTimeout(() => b.classList.remove('shake', 'bad'), 500);
    $('#feedback').textContent = '💪 Try again! What comes ' + (c.chosen.length ? 'next?' : 'first?'); return;
  }
  c.chosen.push(n); sfx.ok(); speak(cy.steps[n][0]);
  if (!c.missed) { c.score++; addStars(1); }
  c.missed = false;
  render();
  if (c.chosen.length < cy.steps.length) return;
  c.busy = true;                                  // show the finished cycle for a moment
  setTimeout(() => {
    if (ctx !== c) return;
    c.busy = false;
    if (++c.r === CYCLES.length) { c.over = true; S.best.cycle = Math.max(S.best.cycle || 0, c.score); save(); }
    else { c.chosen = []; c.pool = shuffle([0, 1, 2]); }
    if (view === 'cycle') render();
  }, 1100);
};

/* ---------- SORTING GAMES ---------- */
ACTIONS.sort = b => {
  const g = SORTS[+b.dataset.g];
  go('sort', { view: 'sort', g, gi: +b.dataset.g, items: shuffle(g.items).slice(0, g.max || g.items.length), i: 0, score: 0, lock: false, over: false });
};
VIEWS.sort = () => {
  const c = ctx;
  if (c.over) return finishGame(`${c.g.icon} ${c.g.en}`, `${c.score} / ${c.items.length}`, 'sort', c.score / c.items.length, c.gi);
  const it = c.items[c.i];
  app.innerHTML = `
  <section class="panel center">
    <div class="muted">${c.g.icon} ${c.g.en} · ${c.i + 1} / ${c.items.length} · ⭐ ${c.score}</div>
    <div class="bar"><i style="width:${c.i / c.items.length * 100}%"></i></div>
    <div class="sortitem">${it[2] ? pic(it[2]) : ''}${esc(it[0])}</div>
    <div class="row bins">${c.g.bins.map(bn => `<button class="bin" data-act="bin" data-k="${bn.k}">${bn.label}<small class="ar">${bn.ar}</small></button>`).join('')}</div>
    <p id="feedback" aria-live="polite"></p>
  </section>
  <button class="ghost wide" data-go="games">✖ Stop</button>`;
  if (S.autoRead) speak(it[0]);
};
ACTIONS.bin = b => {
  const c = ctx; if (c.lock) return; c.lock = true;
  const it = c.items[c.i], ok = b.dataset.k === it[1];
  if (ok) { c.score++; addStars(1); sfx.ok(); b.classList.add('good'); }
  else { sfx.no(); b.classList.add('bad'); $$('.bin').find(z => z.dataset.k === it[1]).classList.add('good'); }
  $('#feedback').textContent = ok ? T('🌟 Yes!', '🌟 صحيح!') : T('💪 Look at the green one.', '💪 انظر إلى الأخضر.');
  setTimeout(() => {
    if (ctx !== c) return;
    c.lock = false;
    if (++c.i === c.items.length) { c.over = true; const k = 'sort-' + c.g.id; S.best[k] = Math.max(S.best[k] || 0, c.score); save(); }
    if (view === 'sort') render();
  }, ok ? 750 : 1500);
};

function finishGame(title, line, again, ratio = 1, g = 0) {
  hush();
  app.innerHTML = `
  <section class="panel center">
    <div class="emoji">${ratio === 1 ? '🏆' : ratio >= 0.8 ? '🌟' : '👍'}</div>
    <h2>${title}</h2>
    <div class="word">${line}</div>
    <div class="row"><button data-go="games">🎮 ${T('Games', 'الألعاب')}</button><button class="primary" data-act="${again}" data-g="${g}">🔁 ${T('Play again', 'العب مرة أخرى')}</button></div>
  </section>`;
  if (ratio >= 0.8 && ctx && !ctx.celebrated) { ctx.celebrated = true; sfx.win(); confetti(); }
}

/* ---------- DAILY CHALLENGE (same five questions all day, +3 stars once) ---------- */
function seeded(seed) { return n => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return Math.floor(seed / 4294967296 * n); }; }
ACTIONS.daily = () => {
  const rand = seeded(Progress.day().split('-').reduce((n, v) => n * 100 + +v, 0));
  const pool = QUESTIONS.filter(q => !q.type && !q.note && !q.accepted?.length), list = [];
  while (list.length < 5 && pool.length) list.push(pool.splice(rand(pool.length), 1)[0]);
  startQuiz({ title: 'Daily challenge', list, daily: true, transient: true });
};
ACTIONS.resume = () => startQuiz({ title: 'Resume practice', list: (S.pending || []).map(id => QUESTIONS.find(q => q.id === id)).filter(Boolean) });
ACTIONS.export = () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' }));
  link.download = SUBJECT.id + '-progress.json'; link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};

/* ---------- NEW QUESTIONS (made by practice.mjs from the same lessons; they never change mastery) ---------- */
let Practice = null;
const loadPractice = () => Practice ? Promise.resolve(Practice) : import('./practice.mjs').then(m => (Practice = m));
const GEN_BANK = typeof SOURCE !== 'undefined' ? SOURCE : QUESTIONS.map(q => ({ subject: SUBJECT.id, lessonIndex: q.lesson, lesson: LESSONS[q.lesson].en }));
const GEN_LESSONS = [...new Set(GEN_BANK.map(r => r.lesson))];
function fromGenerated(g) {
  const home = QUESTIONS.find(q => LESSONS[q.lesson].en === g.lesson);
  if (!home || g.kind === 'open' || !g.options.length) return null;
  const q = { id: g.id, sec: home.sec, lesson: home.lesson, s: g.text.replace(/_{2,}/g, '___'), a: g.answer, opts: g.options, e: g.explanation || '', ar: '', asset: g.asset || '', altText:g.alt || '', passage: g.passage || '', nomark: true };
  if (g.equation) q.work = g;
  if (g.kind === 'order') { q.type = 'order'; q.opts = marked(g.options); q.a = marked(g.answer.split(' ')); }
  else if (q.opts.length === 2 && TF.every(t => q.opts.includes(t))) { q.opts = TF; q.fixed = true; }
  return q;
}
function generatedList(count, lesson = -1) {
  const names = LESSONS.map(l => l.en), list = [], seen = new Set();
  for (let n = 0; n < 300 && list.length < count; n++) {
    const name = names[lesson < 0 ? Math.floor(Math.random() * names.length) : lesson];
    const q = fromGenerated(Practice.generate(GEN_BANK, GEN_LESSONS.indexOf(name), Math.floor(Math.random() * 4294967296), typeof SOURCE === 'undefined' ? WORDS : null));
    if (q && !seen.has(q.s + '|' + [...q.opts].sort().join())) { seen.add(q.s + '|' + [...q.opts].sort().join()); list.push(q); }
  }
  return list;
}
ACTIONS.generated = () => loadPractice().then(() => startQuiz({ title: '🎲 New questions', list: generatedList(10), bestKey: 'generated', transient: true })).catch(() => {});
ACTIONS.build = () => startQuiz({ title: '🧩 ' + SUBJECT.buildName[0], list: pick(BUILDS, 6), bestKey: 'build', transient: true });

/* ---------- WRITING CORNER (writing tasks and items to check with an adult; never graded) ---------- */
VIEWS.writing = () => {
  if (!REVIEWS.length) return go('home');
  if (!ctx || ctx.view !== 'writing') ctx = { view: 'writing', i: Math.max(0, REVIEWS.findIndex(r => !S.completed.includes(r.id))) };
  ctx.i = (ctx.i + REVIEWS.length) % REVIEWS.length;
  const r = REVIEWS[ctx.i], done = S.completed.includes(r.id);
  app.innerHTML = `
  <section class="panel">
    <div class="muted">✍️ ${T('Writing corner', 'ركن الكتابة والمراجعة')} · ${ctx.i + 1} / ${REVIEWS.length} · ${esc(r.lesson)} ${done ? '✅' : ''}</div>
    ${r.asset ? `<div class="scene"><img class="sheet" src="${esc(r.asset)}" alt="${esc(r.altText)}"></div>` : ''}
    <h2 class="q">${esc(r.s)}</h2>
    <button class="small" data-act="saywriting">🔊 ${T('Read', 'استمع')}</button>
    <p class="hint">${r.open ? T('Write on paper or on the pad below, then show a grown-up.', 'اكتب في الورقة أو في المساحة بالأسفل ثم اعرضها على شخص كبير.') : T('Answer out loud, then check with a grown-up.', 'أجب بصوتك ثم راجع الإجابة مع شخص كبير.')}</p>
    ${r.open && SUBJECT.id==='english' ? English.writingTools(r) : SUBJECT.pad ? `<div id="pad" ${r.open ? 'data-open="1"' : ''}></div>` : ''}
    <details class="example"><summary>👀 ${T('Show an example answer', 'أظهر إجابة مقترحة')}</summary>
      ${r.open ? '<p>Answers will vary · Example answer</p>' : ''}<p class="word">${esc(r.example)}</p><p class="muted">${esc(r.e)}</p>
      ${r.note ? `<p class="note">ℹ️ ${esc(r.note)}</p>` : ''}
    </details>
    <div class="row">
      <button data-act="wnav" data-d="-1">${T('← Back', 'السابق →')}</button>
      <button class="primary" data-act="wdone">${done ? T('Next →', 'التالي ←') : T('I did it ✓', 'أنجزتها ✓')}</button>
    </div>
  </section>`;
};
ACTIONS.saywriting = () => speak(REVIEWS[ctx.i].s.replace(/^Copy:\s*/, ''));
ACTIONS.wnav = b => { ctx.i += +b.dataset.d; render(); };
ACTIONS.wdone = () => {
  const r = REVIEWS[ctx.i];
  if (!S.completed.includes(r.id)) { Progress.record(S, r.id, null); addStars(1); sfx.ok(); save(); }
  ctx.i++; render();
};

/* ---------- WORKSHEETS (print on A4 from the parents page) ---------- */
VIEWS.print = () => {
  if (!ctx || ctx.view !== 'print') ctx = { view: 'print', lesson: -1, key: false, fresh: null };
  const c = ctx;
  const selected = QUESTIONS.filter(q => c.lesson < 0 || q.lesson === c.lesson);
  const review = REVIEWS.filter(r=>c.lesson<0 || r.lesson===LESSONS[c.lesson].en);
  const list = c.fresh || [...selected,...review];
  // Keep the same order on the student paper and its key.
  c.orders ??= new Map();
  function printedOptions(q) {
    if(q.type!=='order')return q.opts;
    if(!c.orders.has(q))c.orders.set(q,optionsFor(q,false));
    return c.orders.get(q);
  }
  function printAnswer(q) {
    if(!q.example)return esc(answerText(q));
    return q.open ? 'Answers will vary · Example answer — '+esc(q.example) : 'للمراجعة مع المعلّم';
  }
  const choices = q => q.pics ? `<div class="thumbs">${q.opts.map(o => `<span>${pic(o, '', true)}</span>`).join('')}</div>`
    : q.opts && q.opts.length ? `<p class="choices">${printedOptions(q).map(o => esc(strip(o))).join(' &nbsp;·&nbsp; ')}</p>` : '';
  app.innerHTML = `
  <section class="panel noprint">
    <h2>🖨️ Worksheets <span class="ar">أوراق عمل</span></h2>
    <div class="chips">
      <button class="chip ${c.lesson < 0 && !c.fresh ? 'on' : ''}" data-act="plesson" data-l="-1">All</button>
      ${LESSONS.map((l, j) => `<button class="chip ${c.lesson === j && !c.fresh ? 'on' : ''}" data-act="plesson" data-l="${j}" title="${esc(l.en)}">${l.icon} ${esc(l.en.split(' ')[0])}</button>`).join('')}
    </div>
    <div class="row">
      <button data-act="pfresh" class="${c.fresh ? 'on' : ''}">🎲 New questions <small class="ar">أسئلة جديدة</small></button>
      <button data-act="pkey" class="${c.key ? 'on' : ''}">🔑 Answer key <small class="ar">مع الإجابات</small></button>
      <button class="primary" data-act="pprint">🖨️ Print A4 <small>${list.length} questions</small></button>
    </div>
  </section>
  <section class="paper">
    <h2>${SUBJECT.icon} ${esc(SUBJECT.title)} · ${c.fresh ? 'New questions' : c.lesson < 0 ? 'All lessons' : esc(LESSONS[c.lesson].en)}</h2>
    <p class="nameline">Name: ____________________ &nbsp; Date: ____________</p>
    ${list.map((q, n) => `<article class="task"><b>${n + 1}.</b> ${q.hint ? `<i>${esc(q.hint)}</i>` : ''}
      ${q.passage && (n === 0 || list[n - 1].passage !== q.passage) ? `<div class="passage">${esc(q.passage)}</div>` : ''}
      ${!q.passage || !n || list[n - 1].passage !== q.passage ? sheetPicture(q,true) : ''}
      ${q.scene ? `<div class="scene sm">${q.scene.map(x => pic(x, '', true)).join('')}</div>` : ''}
      ${q.spot ? `<div class="scene">${pic(q.spot.img,'',true)}</div>` : ''}
      <p class="ptext">${q.spot ? 'Circle the offspring (the young).' : q.example ? esc(q.s) : qHTML(q)}</p>
      ${q.example && !q.open ? '<small>للمراجعة مع المعلّم</small>' : ''}
      ${q.example ? '<div class="lines"></div>' : choices(q)}</article>`).join('')}
    ${c.key ? `<section class="key"><h2>🔑 Answer key</h2>${list.map((q, n) => `<p>${n + 1}. <b>${printAnswer(q)}</b></p>`).join('')}</section>` : ''}
  </section>`;
};
ACTIONS.plesson = b => { ctx.orders = null; ctx.lesson = +b.dataset.l; ctx.fresh = null; render(); };
ACTIONS.pkey = () => { ctx.key = !ctx.key; render(); };
ACTIONS.pfresh = () => { ctx.orders = null; if (ctx.fresh) { ctx.fresh = null; return render(); } const c = ctx; loadPractice().then(() => { c.fresh = generatedList(12, c.lesson); if (ctx === c) render(); }).catch(() => {}); };
ACTIONS.pprint = () => Promise.all([...document.images].map(i => i.decode().catch(() => {}))).then(() => window.print());

if (SUBJECT.id === 'english') English.install();

/* ---------- PWA ---------- */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  // The JSON loader may start this script after the load event.
  const register = () => navigator.serviceWorker.register('./sw.js').catch(() => {});
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, {once:true});
}

render();
