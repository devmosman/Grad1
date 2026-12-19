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
const img = n => `${SUBJECT.imgDir}${n.toLowerCase()}.webp`;
/* A picture from the sheet. When it has a clear helper drawing, both are shown together (solo = sheet picture only). */
const pic = (n, cls = '', solo = false) => {
  const sheet = `<img ${cls ? `class="${cls}" ` : ''}src="${img(n)}" alt="" draggable="false">`;
  if (solo || !S.helpPics || !PIC_HELP[n]) return sheet;
  return `<span class="duo">${sheet}<img class="help" src="${SUBJECT.imgDir}help/${PIC_HELP[n]}.svg" alt="" draggable="false"></span>`;
};
const picName = n => PIC_LABEL[n] || (n[0].toUpperCase() + n.slice(1).replace(/-/g, ' '));
const arOf = w => AR[String(w).toLowerCase()] || '';
const blank = s => s.replace('___', '<span class="blank">_____</span>');
const isMulti = q => q.type === 'multi' || q.type === 'order';
const label = (q, o) => q.pics ? picName(o) : o;

function isRight(q, ans) {
  if (ans == null) return false;
  if (q.type === 'multi') return Array.isArray(ans) && same([...ans].sort(), [...q.a].sort());
  if (q.type === 'order') return Array.isArray(ans) && same(ans, q.a);
  return ans === q.a;                                    // also 'spot': the answer is 'hit'
}
function answerText(q) {
  if (q.type === 'spot') return 'the small one';
  if (Array.isArray(q.a)) return q.a.map(o => label(q, o)).join(q.type === 'order' ? ' → ' : ', ');
  return label(q, q.a);
}
const spoken = q => q.s.includes('___') && !Array.isArray(q.a) ? q.s.replace('___', q.a) : q.e;

function addStars(n) { if (n > 0) { S.stars += n; save(); $('#stars').textContent = S.stars; } }
function markResult(q, ok) {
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
  const v = speechSynthesis.getVoices().filter(x => /^en/i.test(x.lang));
  voice = v.find(x => /en[-_]US/i.test(x.lang) && /female|samantha|google/i.test(x.name)) || v.find(x => /en[-_]US/i.test(x.lang)) || v[0] || null;
}
if ('speechSynthesis' in window) { loadVoice(); speechSynthesis.onvoiceschanged = loadVoice; }
function speak(text) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/_{2,}/g, ' blank ').replace(/→/g, ', then ').replace(/[^\x20-\x7E’]/g, ' '));
  u.lang = 'en-US'; u.rate = 0.8; if (voice) u.voice = voice;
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
const sfx = { ok: () => tone([660, 880]), no: () => tone([220, 180], 0.16, 'triangle'), win: () => tone([523, 659, 784, 1047], 0.15), tap: () => tone([440], 0.05) };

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
function go(v, c) {
  hush(); view = v; if (c !== undefined) ctx = c;
  if (location.hash !== '#' + v) { location.hash = v; } else render();
}
function render() {
  const v = (location.hash || '#home').slice(1);
  view = VIEWS[v] ? v : 'home';
  if (NEEDS_CTX.includes(view) && (!ctx || ctx.view !== view)) { view = 'home'; history.replaceState(null, '', '#home'); }
  $$('nav button').forEach(b => b.classList.toggle('on', b.dataset.go === view || (b.dataset.go === 'games' && ['memory', 'match', 'sort', 'cycle'].includes(view))));
  $('#stars').textContent = S.stars;
  $$('.confetti').forEach(x => x.remove());
  VIEWS[view]();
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
const examRunning = () => view === 'quiz' && ctx && ctx.exam;
ACTIONS.hub = () => { if (!examRunning() || confirm('Stop the exam?\nهل تريد إيقاف الاختبار؟')) location.href = './'; };

/* ---------- HOME ---------- */
VIEWS.home = () => {
  const pct = Math.round(S.mastered.length / QUESTIONS.length * 100);
  app.innerHTML = `
  <section class="panel hero">
    <h2>Ready to explore? 🚀</h2>
    <p class="ar">تعلّم، استمع، والعب لتجمع النجوم!</p>
    <div class="bar"><i style="width:${pct}%"></i></div>
    <p class="muted">${S.mastered.length} / ${QUESTIONS.length} questions mastered · ⭐ ${S.stars} stars</p>
    ${S.mistakes.length ? `<button class="warn wide" data-act="mistakes">🔁 Practice my ${S.mistakes.length} mistake${S.mistakes.length > 1 ? 's' : ''} <small class="ar">راجع أخطائي</small></button>` : ''}
  </section>
  ${Array.isArray(S.pending) && S.pending.length?'<button class="wide warn" data-act="resume">Resume practice · متابعة التدريب</button>':''}
  <a class="pill" href="study.html?subject=${SUBJECT.id}">Daily challenge · Worksheets · Progress</a>
  <h3>Lessons <span class="ar">الدروس</span></h3>
  <div class="grid">${LESSONS.map((l, j) => {
    const qs = QUESTIONS.filter(q => q.lesson === j), done = qs.filter(q => S.mastered.includes(q.id)).length;
    return `<button class="tile" data-act="lesson" data-l="${j}"><span class="big">${l.icon}</span><b>${l.en}</b><small class="ar">${l.ar}</small><small class="muted">${l.week ? `Week ${l.week} · ` : ''}${done}/${qs.length} ${done === qs.length ? '✅' : ''}</small></button>`;
  }).join('')}</div>
  <h3>Practice like the sheet <span class="ar">تدرب مثل ورقة المراجعة</span></h3>
  <div class="grid">${Object.entries(SECTIONS).map(([k, s]) => {
    const qs = QUESTIONS.filter(q => q.sec === k), done = qs.filter(q => S.mastered.includes(q.id)).length;
    return `<button class="tile" data-act="section" data-s="${k}"><span class="big">${s.icon}</span><b>${k} – ${s.en}</b><small class="ar">${s.ar}</small><small class="muted">${done}/${qs.length} ${done === qs.length ? '✅' : ''}</small></button>`;
  }).join('')}</div>
  <section class="panel">
    <h3>Settings <span class="ar">الإعدادات</span></h3>
    <div class="row">
      <button data-act="toggle" data-k="sound" class="${S.sound ? 'on' : ''}">${S.sound ? '🔔' : '🔕'} Sounds</button>
      <button data-act="toggle" data-k="autoRead" class="${S.autoRead ? 'on' : ''}">🗣️ Auto-read</button>
      <button data-act="toggle" data-k="showAr" class="${S.showAr ? 'on' : ''}">ع Arabic help</button>
      ${Object.keys(PIC_HELP).length ? `<button data-act="toggle" data-k="helpPics" class="${S.helpPics ? 'on' : ''}">🖼️ Clear pictures <small class="ar">صور توضيحية ملوّنة</small></button>` : ''}
    </div>
    <button class="wide" data-go="parent">👨‍👩‍👦 Parents page <small class="ar">صفحة ولي الأمر: الأخطاء المتكررة وآخر النتائج</small></button>
  </section>`;
};
ACTIONS.toggle = b => { S[b.dataset.k] = !S[b.dataset.k]; save(); sfx.tap(); render(); };
ACTIONS.lesson = b => go('learn', { view: 'learn', lesson: +b.dataset.l, i: 0 });
ACTIONS.resume = () => startQuiz({title:'Resume practice',list:S.pending.map(id=>QUESTIONS.find(q=>q.id===id)).filter(Boolean)});
ACTIONS.section = b => startQuiz({ title: `${b.dataset.s} – ${SECTIONS[b.dataset.s].en}`, list: shuffle(QUESTIONS.filter(q => q.sec === b.dataset.s)) });
ACTIONS.mistakes = () => startQuiz({ title: 'My mistakes', list: shuffle(QUESTIONS.filter(q => S.mistakes.includes(q.id))) });

/* ---------- PARENTS PAGE ---------- */
VIEWS.parent = () => {
  const byId = Object.fromEntries(QUESTIONS.map(q => [q.id, q]));
  const missed = Object.entries(S.wrong).map(([id, n]) => ({ q: byId[id], n })).filter(x => x.q).sort((a, b) => b.n - a.n).slice(0, 6);
  const date = t => { try { return new Date(t).toLocaleDateString('ar', { day: 'numeric', month: 'short' }); } catch { return ''; } };
  app.innerHTML = `
  <section class="panel" dir="rtl">
    <h2>👨‍👩‍👦 صفحة ولي الأمر</h2>
    <p>أتقن <b>${S.mastered.length}</b> من <b>${QUESTIONS.length}</b> سؤالًا · ⭐ ${S.stars} نجمة · ${S.mistakes.length} سؤال يحتاج مراجعة</p>
    <h3>الإتقان حسب أجزاء الورقة</h3>
    ${Object.entries(SECTIONS).map(([k, s]) => {
      const qs = QUESTIONS.filter(q => q.sec === k), done = qs.filter(q => S.mastered.includes(q.id)).length;
      return `<div class="prow"><span>${k} – ${s.ar}</span><div class="bar"><i style="width:${done / qs.length * 100}%"></i></div><b>${done}/${qs.length}</b></div>`;
    }).join('')}
  </section>
  <section class="panel">
    <h3 dir="rtl">أكثر الأسئلة خطأً</h3>
    ${missed.length ? missed.map(({ q, n }) => `<div class="review"><b>${q.s.replace('___', '_____')}</b>
      <p>✅ ${answerText(q)} <span class="pill x">✗ ${n}</span> ${S.mastered.includes(q.id) && !S.mistakes.includes(q.id) ? '<span class="pill">أتقنه الآن</span>' : ''}</p>
      <p class="ar">${q.ar || ''}</p></div>`).join('<hr>') : '<p class="ar">لا توجد أخطاء مسجلة بعد.</p>'}
    ${S.mistakes.length ? '<button class="primary wide" data-act="mistakes">🔁 Practice these mistakes</button>' : ''}
  </section>
  <section class="panel">
    <h3 dir="rtl">آخر النتائج</h3>
    ${S.history.length ? S.history.map(h => `<div class="prow"><span>${h.exam ? '📝' : '🎯'} ${h.title.replace(/[<>&]/g,'')}</span><b>${h.score}/${h.total}</b><span class="muted">${date(h.t)}</span></div>`).join('') : '<p class="ar">لم يكمل أي تدريب بعد.</p>'}
  </section>
  <button data-act="reset" class="ghost wide">🗑️ Reset progress <span class="ar">حذف التقدم</span></button>`;
};
ACTIONS.reset = () => { if (confirm('Delete all stars and progress?\nهل تريد حذف كل التقدم؟')) { S = fresh(); S.total = QUESTIONS.length; save(); go('home'); } };

/* ---------- LEARN (flash cards) ---------- */
VIEWS.learn = () => {
  if (!ctx || ctx.view !== 'learn') ctx = { view: 'learn', lesson: -1, i: 0 };
  const list = WORDS.filter(w => ctx.lesson < 0 || w[0] === ctx.lesson);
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
    <div class="ar arword">${w[2]}</div>
    <p>${w[3]}</p>
    <button class="primary" data-act="say">🔊 Listen</button>
    <div class="row"><button data-act="cardnav" data-d="-1">← Back</button><button data-act="cardnav" data-d="1">Next →</button></div>
  </section>
  <button class="primary wide" data-act="lessonquiz">🎯 Practice ${ctx.lesson < 0 ? 'all questions' : 'this lesson'}</button>`;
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
function startQuiz({ title, list, exam = false, bestKey = '' }) {
  if (!list.length) return go('home');
  go('quiz', { view: 'quiz', title, list, exam, bestKey, i: 0, score: 0, answers: [], optsHist: [], taps: [], opts: null, sel: null, done: false });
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
  if (!c.exam) { S.pending=c.list.slice(c.i).map(item=>item.id); save(); }
  if (!c.opts) c.opts = optionsFor(q, c.exam);
  if (!c.sel) c.sel = c.exam && Array.isArray(c.answers[c.i]) ? [...c.answers[c.i]] : [];
  const multi = isMulti(q), tf = q.opts === TF, last = c.i + 1 === c.list.length;
  const grid = q.pics ? 'pics' + (c.opts.length > 4 ? ' many' : '') : tf ? 'tf' : c.opts.length > 4 ? 'bank' : '';
  app.innerHTML = `
  <section class="panel quiz">
    <div class="muted">${c.exam ? '📝 Exam' : c.title} · ${SECTIONS[q.sec].icon} ${q.sec} · ${c.i + 1} / ${c.list.length}${c.exam ? '' : ` · ⭐ ${c.score}`}</div>
    <div class="bar"><i style="width:${c.i / c.list.length * 100}%"></i></div>
    <h2 class="q">${blank(q.s)}</h2>
    ${S.showAr && q.ar ? `<p class="ar">${q.ar}</p>` : ''}
    <button class="small" data-act="readq">🔊 Read</button>
    ${q.scene ? `<div class="scene">${q.scene.map(x => pic(x)).join('')}</div>` : ''}
    ${q.type === 'spot' ? `<div class="spot" data-act="spot">${pic(q.spot.img)}<i class="ring" hidden></i><i class="dot" hidden></i></div>` : `
    <div class="opts ${grid}">
      ${c.opts.map((o, j) => `<button class="opt" data-act="answer" data-j="${j}" ${q.pics ? `aria-label="Picture ${j + 1}"` : ''}>${
        q.pics ? pic(o) : `${tf ? (o === 'True' ? '✅ ' : '❌ ') : ''}${o}${S.showAr && arOf(o) ? `<small class="ar">${arOf(o)}</small>` : ''}`}<b class="badge" hidden></b></button>`).join('')}
    </div>`}
    <p id="feedback" aria-live="polite"></p>
    <div class="row">
      ${c.exam && c.i > 0 ? '<button data-act="prevq">← Back</button>' : ''}
      ${multi && !c.exam ? '<button id="check" class="primary" data-act="check" disabled>Check ✓</button>' : ''}
      <button id="next" class="primary" data-act="nextq" hidden>${last ? 'Finish 🏁' : 'Next →'}</button>
    </div>
  </section>
  <button class="ghost wide" data-act="quit">✖ Stop</button>`;
  if (c.exam) {                                   // coming back to an answered exam question
    const a = c.answers[c.i];
    if (q.type === 'spot' && c.taps[c.i]) showDot(c.taps[c.i]);
    else if (multi) paintSel();
    else if (a !== undefined) $$('.opt').forEach((b, j) => b.classList.toggle('sel', c.opts[j] === a));
    if (a !== undefined) $('#next').hidden = false;
  }
  if (S.autoRead && c.spokenI !== c.i) { c.spokenI = c.i; speak(q.s); }
};
function paintSel() {                             // multi / order: show what is picked without redrawing the question
  const c = ctx, q = c.list[c.i];
  $$('.opt').forEach((b, j) => {
    const k = c.sel.indexOf(c.opts[j]);
    b.classList.toggle('sel', k >= 0); b.setAttribute('aria-pressed', k >= 0);
    const badge = $('.badge', b); badge.hidden = !(q.type === 'order' && k >= 0); badge.textContent = k + 1;
  });
  const ready = q.type === 'order' ? c.sel.length === c.opts.length : c.sel.length > 0;
  if (c.exam) { c.answers[c.i] = ready ? [...c.sel] : undefined; $('#next').hidden = !ready; }
  else if ($('#check')) $('#check').disabled = !ready;
}
function showDot(p, cls = '') {
  const d = $('.spot .dot'); d.hidden = false; d.className = 'dot ' + cls;
  d.style.left = p.x * 100 + '%'; d.style.top = p.y * 100 + '%';
}
ACTIONS.readq = () => speak(ctx.list[ctx.i].s);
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
    const o = c.opts[j], right = Array.isArray(q.a) ? q.a.includes(o) : o === q.a, chosen = Array.isArray(ans) ? ans.includes(o) : ans === o;
    z.disabled = true; z.classList.remove('sel');
    if (right) z.classList.add('good'); else if (chosen) z.classList.add('bad');
    if (q.type === 'order') { const bd = $('.badge', z); bd.hidden = false; bd.textContent = q.a.indexOf(o) + 1; }
  });
  if ($('#check')) $('#check').hidden = true;
  $('#feedback').innerHTML = `<b>${ok ? '🌟 Great job!' : '💪 Good try!'}</b> ${ok || q.type === 'spot' ? '' : `Answer: <b>${answerText(q)}</b>. `}${q.e}`;
  $('#next').hidden = false; $('#next').focus({ preventScroll: true });
  if (S.autoRead) speak(spoken(q));
}
ACTIONS.prevq = () => { const c = ctx; c.optsHist[c.i] = c.opts; c.i--; c.opts = c.optsHist[c.i]; c.sel = null; render(); };
ACTIONS.nextq = () => {
  const c = ctx;
  c.optsHist[c.i] = c.opts;
  c.i++; c.opts = c.optsHist[c.i] || null; c.sel = null; c.done = false;
  if (c.i < c.list.length) return render();
  if (c.exam) {
    c.score = 0;
    c.list.forEach((q, j) => { const ok = isRight(q, c.answers[j]); if (ok) c.score++; markResult(q, ok); });
    addStars(c.score);
  }
  if (!c.exam) delete S.pending;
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
    return idx.length ? `<span class="pill">${k}: ${idx.filter(j => isRight(c.list[j], c.answers[j])).length}/${idx.length}</span>` : '';
  }).join('');
  const answerPics = q => q.type === 'spot' ? `<div class="spot sm">${pic(q.spot.img)}<i class="ring" style="left:${q.spot.zone[0] * 100}%;top:${q.spot.zone[1] * 100}%;width:${(q.spot.zone[2] - q.spot.zone[0]) * 100}%;height:${(q.spot.zone[3] - q.spot.zone[1]) * 100}%"></i></div>`
    : q.pics ? `<div class="thumbs">${[].concat(q.a).map((o, n) => `<span>${pic(o, '', true)}${q.type === 'order' ? `<b class="badge">${n + 1}</b>` : ''}</span>`).join('')}</div>` : '';
  app.innerHTML = `
  <section class="panel center">
    <div class="emoji">${pct === 100 ? '🏆' : pct >= 80 ? '🌟' : pct >= 50 ? '👍' : '💪'}</div>
    <h2>${pct === 100 ? 'Perfect!' : pct >= 80 ? 'Great work!' : pct >= 50 ? 'Good job!' : 'Keep practicing!'}</h2>
    <div class="word">${c.score} / ${total}</div>
    <p class="muted">${pct}% correct</p>
    <p>${bySec}</p>
    <div class="row">
      <button data-go="home">🏠 Home</button>
      ${wrong.length ? '<button class="primary" data-act="retry">🔁 Practice mistakes</button>' : ''}
    </div>
  </section>
  ${wrong.length ? `<h3>Let’s review <span class="ar">لنراجع معًا</span></h3>` : ''}
  ${wrong.map(({ q, a }) => `<section class="panel review">
      <b>${q.s.includes('___') ? q.s.replace('___', `<u>${q.a}</u>`) : q.s}</b>
      ${q.scene ? `<div class="scene sm">${q.scene.map(x => pic(x)).join('')}</div>` : ''}
      ${answerPics(q)}
      <p>✅ ${answerText(q)}${a && !q.pics && q.type !== 'spot' ? ` &nbsp; <span class="x">✗ ${a}</span>` : ''}</p>
      <p class="muted">${q.e}</p>
      <p class="ar">${(q.ar || '').replace('___', arOf(q.a) || '___')}</p>
    </section>`).join('')}`;
  if (!c.celebrated) { c.celebrated = true; if (pct >= 80) { sfx.win(); confetti(); } }
};
ACTIONS.retry = () => {
  const c = ctx;
  startQuiz({ title: 'My mistakes', list: shuffle(c.list.filter((q, j) => !isRight(q, c.answers[j]))) });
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
const bySheet = (a, b) => a.id - b.id;
ACTIONS.fullexam = () => startQuiz({ title: QUOTA ? 'Whole sheet' : 'Exam', list: [...QUESTIONS], exam: true, bestKey: QUOTA ? 'examFull' : 'exam' });
ACTIONS.quotaexam = () => startQuiz({ title: 'Exam', exam: true, bestKey: 'exam', list: Object.entries(QUOTA).flatMap(([k, n]) => pick(QUESTIONS.filter(q => q.sec === k), n).sort(bySheet)) });
ACTIONS.miniexam = () => startQuiz({ title: 'Mini exam', exam: true, list: Object.keys(SECTIONS).flatMap(k => pick(QUESTIONS.filter(q => q.sec === k), 3).sort(bySheet)) });

/* ---------- GAMES MENU ---------- */
const CYCLE_TOTAL = CYCLES ? CYCLES.reduce((n, c) => n + c.steps.length, 0) : 0;
VIEWS.games = () => {
  app.innerHTML = `
  <h3>Games <span class="ar">الألعاب</span></h3>
  <div class="grid">
    <button class="tile" data-act="quick"><span class="big">⚡</span><b>Quick 10</b><small class="ar">١٠ أسئلة سريعة</small><small class="muted">Best: ${S.best.quick || 0}/10</small></button>
    <button class="tile" data-act="memory"><span class="big">🧠</span><b>Memory Match</b><small class="ar">لعبة الذاكرة</small><small class="muted">${S.best.memory ? 'Best: ' + S.best.memory + ' moves' : 'Find the pairs'}</small></button>
    ${MATCH_SETS.map((m, j) => `<button class="tile" data-act="match" data-g="${j}"><span class="big">${m.icon}</span><b>${m.en}</b><small class="ar">${m.ar}</small><small class="muted">Best: ${S.best[m.id] || 0}/${m.pairs.length}</small></button>`).join('')}
    ${CYCLES ? `<button class="tile" data-act="cycle"><span class="big">🔄</span><b>Life Cycle Puzzle</b><small class="ar">رتب مراحل النمو</small><small class="muted">Best: ${S.best.cycle || 0}/${CYCLE_TOTAL}</small></button>` : ''}
    ${SORTS.map((g, j) => `<button class="tile" data-act="sort" data-g="${j}"><span class="big">${g.icon}</span><b>${g.en}</b><small class="ar">${g.ar}</small><small class="muted">Best: ${S.best['sort-' + g.id] || 0}/${g.items.length}</small></button>`).join('')}
  </div>`;
};
ACTIONS.quick = () => startQuiz({ title: '⚡ Quick 10', list: pick(QUESTIONS, 10), bestKey: 'quick' });
const face = k => k.img ? pic(k.img) : `<b>${k.text}</b>`;       // a game card is a picture or a word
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
  const gi = +b.dataset.g || 0, set = MATCH_SETS[gi], order = shuffle(set.pairs.map((_, n) => n)), rounds = [];
  for (let s = 0; s < order.length; s += 3) rounds.push(order.slice(s, s + 3));
  if (rounds.length > 1 && rounds[rounds.length - 1].length === 1) rounds[rounds.length - 2].push(rounds.pop()[0]);
  go('match', { view: 'match', gi, set, rounds, r: 0, right: shuffle(rounds[0]), sel: null, done: [], score: 0, missed: [], over: false });
};
VIEWS.match = () => {
  const c = ctx, s = c.set;
  if (c.over) return finishGame(`${s.icon} ${s.en}`, `${c.score} / ${s.pairs.length} on the first try`, 'match', c.score / s.pairs.length, c.gi);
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
  go('sort', { view: 'sort', g, gi: +b.dataset.g, items: shuffle(g.items), i: 0, score: 0, lock: false, over: false });
};
VIEWS.sort = () => {
  const c = ctx;
  if (c.over) return finishGame(`${c.g.icon} ${c.g.en}`, `${c.score} / ${c.items.length}`, 'sort', c.score / c.items.length, c.gi);
  const it = c.items[c.i];
  app.innerHTML = `
  <section class="panel center">
    <div class="muted">${c.g.icon} ${c.g.en} · ${c.i + 1} / ${c.items.length} · ⭐ ${c.score}</div>
    <div class="bar"><i style="width:${c.i / c.items.length * 100}%"></i></div>
    <div class="sortitem">${it[2] ? pic(it[2]) : ''}${it[0]}</div>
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
  $('#feedback').textContent = ok ? '🌟 Yes!' : '💪 Look at the green one.';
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
    <div class="row"><button data-go="games">🎮 Games</button><button class="primary" data-act="${again}" data-g="${g}">🔁 Play again</button></div>
  </section>`;
  if (ratio >= 0.8 && ctx && !ctx.celebrated) { ctx.celebrated = true; sfx.win(); confetti(); }
}

/* ---------- PWA ---------- */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}

render();
