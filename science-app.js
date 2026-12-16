'use strict';
/* Citizenship Adventure – app logic (no external dependencies) */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
const KEY = 'science-g1-q2';
const DEFAULTS = { stars: 0, best: {}, mastered: [], mistakes: [], sound: true, autoRead: true, showAr: false };

/* ---------- storage ---------- */
let S = (() => {
  const fresh = () => JSON.parse(JSON.stringify(DEFAULTS));
  try { return Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}')); }
  catch { return fresh(); }
})();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

/* ---------- helpers ---------- */
const shuffle = a => { a = [...a]; for (let j = a.length - 1; j > 0; j--) { const k = Math.floor(Math.random() * (j + 1)); [a[j], a[k]] = [a[k], a[j]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const img = n => `img/${n.toLowerCase()}.webp`;
const arOf = w => AR[String(w).replace(/^[^A-Za-z]+/, '').toLowerCase()] || '';   // ignores a leading emoji
const art = id => typeof showArt === 'function' ? showArt(id) : '';        // pictures come from science-visual.js
const fill = q => q.e;
const blank = s => s.replace('___', '<span class="blank">_____</span>');

function addStars(n) { if (n > 0) { S.stars += n; save(); $('#stars').textContent = S.stars; } }
function markResult(q, ok) {
  const has = (arr, id) => arr.includes(id);
  if (ok) {
    if (!has(S.mastered, q.id)) S.mastered.push(q.id);
    S.mistakes = S.mistakes.filter(x => x !== q.id);
  } else if (!has(S.mistakes, q.id)) S.mistakes.push(q.id);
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
  const u = new SpeechSynthesisUtterance(text.replace(/_{2,}/g, ' blank ').replace(/[^\x20-\x7E’]/g, ' '));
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
function go(v, c) {
  hush(); view = v; if (c !== undefined) ctx = c;
  if (location.hash !== '#' + v) { location.hash = v; } else render();
}
function render() {
  const v = (location.hash || '#home').slice(1);
  view = VIEWS[v] ? v : 'home';
  const needs = ['quiz', 'result', 'memory', 'match', 'sort', 'cycle'];
  if (needs.includes(view) && (!ctx || ctx.view !== view)) { view = 'home'; history.replaceState(null, '', '#home'); }
  $$('nav button').forEach(b => b.classList.toggle('on', b.dataset.go === view || (b.dataset.go === 'games' && ['memory', 'match', 'sort'].includes(view))));
  $('#stars').textContent = S.stars;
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
  const fn = ACTIONS[b.dataset.act]; if (fn) fn(b);
});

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
  <h3>Lessons <span class="ar">الدروس</span></h3>
  <div class="grid">${LESSONS.map((l, j) => {
    const qs = QUESTIONS.filter(q => q.lesson === j), done = qs.filter(q => S.mastered.includes(q.id)).length;
    return `<button class="tile" data-act="lesson" data-l="${j}"><span class="big">${l.icon}</span><b>${l.en}</b><small class="ar">${l.ar}</small><small class="muted">${done}/${qs.length} ${done === qs.length ? '✅' : ''}</small></button>`;
  }).join('')}</div>
  <h3>Practice like the sheet <span class="ar">تدرب مثل ورقة المراجعة</span></h3>
  <div class="grid">${Object.entries(SECTIONS).map(([k, s]) => {
    const qs = QUESTIONS.filter(q => q.sec === k), done = qs.filter(q => S.mastered.includes(q.id)).length;
    return `<button class="tile" data-act="section" data-s="${k}"><span class="big">${s.icon}</span><b>${k} – ${s.en}</b><small class="ar">${s.ar}</small><small class="muted">${done}/${qs.length}</small></button>`;
  }).join('')}</div>
  <section class="panel">
    <h3>Settings <span class="ar">الإعدادات</span></h3>
    <div class="row">
      <button data-act="toggle" data-k="sound" class="${S.sound ? 'on' : ''}">${S.sound ? '🔔' : '🔕'} Sounds</button>
      <button data-act="toggle" data-k="autoRead" class="${S.autoRead ? 'on' : ''}">🗣️ Auto-read</button>
      <button data-act="toggle" data-k="showAr" class="${S.showAr ? 'on' : ''}">ع Arabic help</button>
    </div>
    <div class="row">
      <button id="install" data-act="install" ${deferredInstall ? '' : 'hidden'}>📲 Install app</button>
      <button data-act="reset" class="ghost">🗑️ Reset progress</button>
    </div>
  </section>`;
};
ACTIONS.toggle = b => { S[b.dataset.k] = !S[b.dataset.k]; save(); sfx.tap(); render(); };
ACTIONS.reset = () => { if (confirm('Delete all stars and progress?\nهل تريد حذف كل التقدم؟')) { S = { ...DEFAULTS, mastered: [], mistakes: [], best: {} }; save(); render(); } };
ACTIONS.lesson = b => go('learn', { view: 'learn', lesson: +b.dataset.l, i: 0 });
ACTIONS.section = b => startQuiz({ title: `${b.dataset.s} – ${SECTIONS[b.dataset.s].en}`, list: shuffle(QUESTIONS.filter(q => q.sec === b.dataset.s)) });
ACTIONS.mistakes = () => startQuiz({ title: 'My mistakes', list: shuffle(QUESTIONS.filter(q => S.mistakes.includes(q.id))) });

/* ---------- LEARN (flash cards) ---------- */
VIEWS.learn = () => {
  if (!ctx || ctx.view !== 'learn') ctx = { view: 'learn', lesson: -1, i: 0 };
  const list = WORDS.filter(w => ctx.lesson < 0 || w[0] === ctx.lesson);
  ctx.i = (ctx.i + list.length) % list.length;
  const w = list[ctx.i], L = LESSONS[w[0]];
  app.innerHTML = `
  <div class="chips">
    <button class="chip ${ctx.lesson < 0 ? 'on' : ''}" data-act="lfilter" data-l="-1">All</button>
    ${LESSONS.map((l, j) => `<button class="chip ${ctx.lesson === j ? 'on' : ''}" data-act="lfilter" data-l="${j}" aria-label="${l.en}">${l.icon}</button>`).join('')}
  </div>
  <section class="panel card">
    <div class="muted">${L.icon} ${L.en} · ${ctx.i + 1} / ${list.length}</div>
    ${PICS.includes(w[1]) ? `<img class="photo" src="${img(w[1])}" alt="${w[1]}">` : `<div class="emoji">${w[4]}</div>`}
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
  go('quiz', { view: 'quiz', title, list, exam, bestKey, i: 0, score: 0, answers: [], opts: null, picked: null });
}
function optionsFor(q, exam) {
  if (q.sec === 'C') return shuffle([q.a, ...pick(PICS.filter(p => p !== q.a), 3)]);
  if (q.sec === 'B') return q.opts;
  if (q.sec === 'D') return TF;
  // Same place every time for Alike/Different, Yes/No, Living/Nonliving; part I keeps sheet order in the exam.
  const fixedPair = q.opts.length === 2 && ['Alike', 'Yes', 'Living'].includes(q.opts[0]);
  if (fixedPair || (exam && q.sec === 'A')) return q.opts;
  return shuffle(q.opts);   // everything else is mixed, so the position never gives the answer away
}
VIEWS.quiz = () => {
  const c = ctx, q = c.list[c.i];
  if (!c.opts) c.opts = optionsFor(q, c.exam);
  const isPic = q.sec === 'C', hasArt = !!q.art && typeof showArt === 'function';
  app.innerHTML = `
  <section class="panel quiz">
    <div class="muted">${c.exam ? '📝 Exam' : c.title} · ${SECTIONS[q.sec].icon} ${SECTIONS[q.sec].en} · ${c.i + 1} / ${c.list.length}${c.exam ? '' : ` · ⭐ ${c.score}`}</div>
    <div class="bar"><i style="width:${c.i / c.list.length * 100}%"></i></div>
    <h2 class="q">${blank(q.s)}</h2>
    ${q.scene ? `<div class="row scene">${q.scene.map(x => `<div style="flex:1;text-align:center">${art(x)}</div>`).join('')}</div>` : ''}
    ${S.showAr && q.ar ? `<p class="ar">${q.ar}</p>` : ''}
    <button class="small" data-act="readq">🔊 Read</button>
    <div class="opts ${isPic || hasArt ? 'pics' : q.sec === 'D' ? 'tf' : c.opts.length > 4 ? 'bank' : ''}">
      ${c.opts.map((o, j) => `<button class="opt" data-act="answer" data-j="${j}" ${isPic || hasArt ? `aria-label="Picture ${j + 1}"` : ''}>${
        hasArt ? art(q.art[o]) : isPic ? `<img src="${img(o)}" alt="">` : `${q.sec === 'D' ? (o === 'True' ? '✅ ' : '❌ ') : ''}${o}${S.showAr && arOf(o) ? `<small class="ar">${arOf(o)}</small>` : ''}`}</button>`).join('')}
    </div>
    <p id="feedback" aria-live="polite"></p>
    <div class="row">
      ${c.exam && c.i > 0 ? '<button data-act="prevq">← Back</button>' : ''}
      <button id="next" class="primary" data-act="nextq" hidden>${c.i + 1 === c.list.length ? 'Finish 🏁' : 'Next →'}</button>
    </div>
  </section>
  <button class="ghost wide" data-act="quit">✖ Stop</button>`;
  if (c.exam && c.answers[c.i] !== undefined) {   // coming back to an answered exam question
    $$('.opt').forEach((b, j) => b.classList.toggle('sel', c.opts[j] === c.answers[c.i]));
    $('#next').hidden = false;
  }
  if (S.autoRead) speak(q.s);
};
ACTIONS.readq = () => speak(ctx.list[ctx.i].s);
ACTIONS.quit = () => { if (!ctx.exam || confirm('Stop the exam?\nهل تريد إيقاف الاختبار؟')) go('home', null); };
ACTIONS.answer = b => {
  const c = ctx, q = c.list[c.i], a = c.opts[+b.dataset.j];
  if (c.exam) {                       // exam: just remember the choice, no hints
    c.answers[c.i] = a; sfx.tap();
    $$('.opt').forEach(z => z.classList.toggle('sel', z === b));
    $('#next').hidden = false; return;
  }
  const ok = a === q.a;
  c.answers[c.i] = a;
  if (ok) { c.score++; addStars(1); sfx.ok(); } else sfx.no();
  markResult(q, ok);
  $$('.opt').forEach((z, j) => { z.disabled = true; if (c.opts[j] === q.a) z.classList.add('good'); });
  if (!ok) b.classList.add('bad');
  $('#feedback').innerHTML = `<b>${ok ? '🌟 Great job!' : '💪 Good try!'}</b> ${ok ? '' : `Answer: <b>${q.a}</b>. `}${q.e}`;
  $('#next').hidden = false; $('#next').focus({ preventScroll: true });
  if (S.autoRead) speak(q.sec === 'C' ? q.e : fill(q));
};
ACTIONS.prevq = () => { (ctx.optsHist = ctx.optsHist || [])[ctx.i] = ctx.opts; ctx.i--; ctx.opts = ctx.optsHist[ctx.i]; render(); };
ACTIONS.nextq = () => {
  const c = ctx;
  (c.optsHist = c.optsHist || [])[c.i] = c.opts;
  c.i++; c.opts = c.optsHist[c.i] || null;
  if (c.i < c.list.length) return render();
  if (c.exam) {
    c.score = 0;
    c.list.forEach((q, j) => { const ok = c.answers[j] === q.a; if (ok) c.score++; markResult(q, ok); });
    addStars(c.score);
  }
  if (c.bestKey) { S.best[c.bestKey] = Math.max(S.best[c.bestKey] || 0, c.score); save(); }
  go('result', { ...c, view: 'result' });
};

/* ---------- RESULT ---------- */
VIEWS.result = () => {
  const c = ctx, total = c.list.length, pct = Math.round(c.score / total * 100);
  const wrong = c.list.map((q, j) => ({ q, a: c.answers[j] })).filter(x => x.a !== x.q.a);
  const bySec = Object.keys(SECTIONS).map(k => {
    const idx = c.list.map((q, j) => q.sec === k ? j : -1).filter(j => j >= 0);
    return idx.length ? `<span class="pill">${k}: ${idx.filter(j => c.answers[j] === c.list[j].a).length}/${idx.length}</span>` : '';
  }).join('');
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
      <b>${q.sec === 'C' ? q.s : q.s.replace('___', `<u>${q.a}</u>`)}</b>
      ${q.sec === 'C' ? `<img class="photo sm" src="${img(q.a)}" alt="${q.a}">` : ''}
      ${q.scene ? `<div style="max-width:260px" class="row">${q.scene.map(x => `<div style="flex:1">${art(x)}</div>`).join('')}</div>` : q.art ? `<div style="max-width:130px">${art(q.art[q.a])}</div>` : ''}
      <p>✅ ${q.a}${a && q.sec !== 'C' ? ` &nbsp; <span class="x">✗ ${a}</span>` : ''}</p>
      <p class="muted">${q.e}</p>
      <p class="ar">${q.sec === 'C' ? arOf(q.a) : q.ar.replace('___', arOf(q.a) || '___')}</p>
    </section>`).join('')}`;
  if (!c.celebrated) { c.celebrated = true; if (pct >= 80) { sfx.win(); confetti(); } }
};
ACTIONS.retry = () => {
  const c = ctx;
  startQuiz({ title: 'My mistakes', list: shuffle(c.list.filter((q, j) => c.answers[j] !== q.a)) });
};

/* ---------- GAMES MENU ---------- */
VIEWS.games = () => {
  app.innerHTML = `
  <h3>Games <span class="ar">الألعاب</span></h3>
  <div class="grid">
    <button class="tile" data-act="quick"><span class="big">⚡</span><b>Quick 10</b><small class="ar">١٠ أسئلة سريعة</small><small class="muted">Best: ${S.best.quick || 0}/10</small></button>
    <button class="tile" data-act="cycle"><span class="big">🔄</span><b>Life Cycle Puzzle</b><small class="ar">رتب مراحل النمو</small><small class="muted">Best: ${S.best.cycle || 0}/9</small></button><button class="tile" data-act="families"><span class="big">🐾</span><b>Find My Baby</b><small class="ar">اعثر على الصغير</small></button>
    ${SORTS.map((g, j) => `<button class="tile" data-act="sort" data-g="${j}"><span class="big">${g.icon}</span><b>${g.en}</b><small class="ar">${g.ar}</small><small class="muted">Best: ${S.best['sort-' + g.id] || 0}/${g.items.length}</small></button>`).join('')}
  </div>`;
};
ACTIONS.quick = () => startQuiz({ title: '⚡ Quick 10', list: pick(QUESTIONS, 10), bestKey: 'quick' });

/* ---------- EXAM ---------- */
VIEWS.exam = () => {
  app.innerHTML = `
  <section class="panel center">
    <div class="emoji">📝</div>
    <h2>Exam time</h2>
    <p>${QUESTIONS.length} questions in the revision sheet order. You see the answers at the end.</p>
    <p class="ar">${QUESTIONS.length} سؤالًا بنفس ترتيب ورقة المراجعة، والنتيجة تظهر في النهاية.</p>
    <p class="muted">Best score: ${S.best.exam || 0} / ${QUESTIONS.length}</p>
    <button class="primary wide" data-act="exam">Start the exam ▶</button>
    <button class="wide" data-act="miniexam">Mini exam (12 questions)</button>
  </section>`;
};
ACTIONS.exam = () => startQuiz({ title: 'Exam', list: [...QUESTIONS], exam: true, bestKey: 'exam' });
ACTIONS.miniexam = () => startQuiz({ title: 'Mini exam', exam: true, list: pick(QUESTIONS, 12) });

/* ---------- MEMORY MATCH ---------- */
ACTIONS.memory = () => {
  const names = pick(PICS, 6);
  const cards = shuffle(names.flatMap(n => [{ n, t: 'pic' }, { n, t: 'word' }]));
  go('memory', { view: 'memory', cards, open: [], done: [], moves: 0, busy: false });
};
VIEWS.memory = () => {
  const c = ctx;
  app.innerHTML = `
  <section class="panel">
    <div class="muted">🧠 Memory Match · Moves: ${c.moves} · Pairs: ${c.done.length / 2} / 6</div>
    <p class="ar">اقلب بطاقتين: الصورة والكلمة المناسبة لها</p>
    <div class="memory">${c.cards.map((k, j) => {
      const up = c.open.includes(j) || c.done.includes(j);
      return `<button class="mcard ${up ? 'up' : ''} ${c.done.includes(j) ? 'good' : ''}" data-act="flip" data-j="${j}" aria-label="${up ? k.n : 'Card ' + (j + 1)}">${
        up ? (k.t === 'pic' ? `<img src="${img(k.n)}" alt="${k.n}">` : `<b>${k.n}</b>`) : '❓'}</button>`;
    }).join('')}</div>
  </section>
  <button class="ghost wide" data-go="games">✖ Stop</button>`;
};
ACTIONS.flip = b => {
  const c = ctx, j = +b.dataset.j;
  if (c.busy || c.open.includes(j) || c.done.includes(j)) return;
  c.open.push(j); sfx.tap();
  if (c.cards[j].t === 'word') speak(c.cards[j].n);
  if (c.open.length < 2) return render();
  c.moves++;
  const [x, y] = c.open, ok = c.cards[x].n === c.cards[y].n && c.cards[x].t !== c.cards[y].t;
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

/* ---------- WORD → PICTURE (sheet part C) ---------- */
ACTIONS.match = () => {
  const order = shuffle(PICS), rounds = [0, 3, 6].map(s => order.slice(s, s + 3));
  go('match', { view: 'match', rounds, r: 0, pics: shuffle(rounds[0]), sel: null, done: [], score: 0, missed: [] });
};
VIEWS.match = () => {
  const c = ctx, words = c.rounds[c.r];
  app.innerHTML = `
  <section class="panel">
    <div class="muted">🔗 Word → Picture · Round ${c.r + 1} / 3 · ⭐ ${c.score}</div>
    <p>Tap a word, then tap its picture. <span class="ar">اضغط الكلمة ثم صورتها</span></p>
    <div class="match">
      <div class="col">${words.map(w => `<button class="mword ${c.sel === w ? 'sel' : ''} ${c.done.includes(w) ? 'good' : ''}" data-act="mword" data-w="${w}" ${c.done.includes(w) ? 'disabled' : ''}>${w}${S.showAr ? `<small class="ar">${arOf(w)}</small>` : ''}</button>`).join('')}</div>
      <div class="col">${c.pics.map((p, j) => `<button class="mpic ${c.done.includes(p) ? 'good' : ''}" data-act="mpic" data-w="${p}" aria-label="Picture ${j + 1}" ${c.done.includes(p) ? 'disabled' : ''}><img src="${img(p)}" alt=""></button>`).join('')}</div>
    </div>
  </section>
  <button class="ghost wide" data-go="games">✖ Stop</button>`;
};
ACTIONS.mword = b => { ctx.sel = b.dataset.w; sfx.tap(); speak(ctx.sel); render(); };
ACTIONS.mpic = b => {
  const c = ctx;
  if (!c.sel) { b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 400); return; }
  if (b.dataset.w === c.sel) {
    c.done.push(c.sel);
    if (!c.missed.includes(c.sel)) { c.score++; addStars(1); }
    c.sel = null; sfx.ok(); render();
    if (c.rounds[c.r].every(w => c.done.includes(w))) setTimeout(() => {
      if (ctx !== c) return;
      if (++c.r < 3) { c.pics = shuffle(c.rounds[c.r]); render(); }
      else { S.best.match = Math.max(S.best.match || 0, c.score); save(); finishGame('🔗 Word → Picture', `${c.score} / 9 on the first try`, 'match', c.score / 9); }
    }, 650);
  } else {
    if (!c.missed.includes(c.sel)) c.missed.push(c.sel);
    sfx.no(); b.classList.add('shake', 'bad'); setTimeout(() => b.classList.remove('shake', 'bad'), 500);
  }
};

/* ---------- SORTING GAMES ---------- */
ACTIONS.sort = b => {
  const g = SORTS[+b.dataset.g];
  go('sort', { view: 'sort', g, gi: +b.dataset.g, items: shuffle(g.items), i: 0, score: 0, lock: false });
};
VIEWS.sort = () => {
  const c = ctx, it = c.items[c.i];
  app.innerHTML = `
  <section class="panel center">
    <div class="muted">${c.g.icon} ${c.g.en} · ${c.i + 1} / ${c.items.length} · ⭐ ${c.score}</div>
    <div class="bar"><i style="width:${c.i / c.items.length * 100}%"></i></div>
    <div class="sortitem" id="sortitem">${it[0]}</div>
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
    if (++c.i < c.items.length) return render();
    const k = 'sort-' + c.g.id; S.best[k] = Math.max(S.best[k] || 0, c.score); save();
    finishGame(`${c.g.icon} ${c.g.en}`, `${c.score} / ${c.items.length}`, 'sort', c.score / c.items.length, c.gi);
  }, ok ? 750 : 1500);
};

function finishGame(title, line, again, ratio = 1, g = 0) {
  hush();
  if (ratio >= 0.8) { sfx.win(); confetti(); }
  app.innerHTML = `
  <section class="panel center">
    <div class="emoji">${ratio === 1 ? '🏆' : ratio >= 0.8 ? '🌟' : '👍'}</div>
    <h2>${title}</h2>
    <div class="word">${line}</div>
    <div class="row"><button data-go="games">🎮 Games</button><button class="primary" data-act="${again}" data-g="${g}">🔁 Play again</button></div>
  </section>`;
}

/* ---------- PWA ---------- */
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; const b = $('#install'); if (b) b.hidden = false; });
ACTIONS.install = async b => { if (!deferredInstall) return; deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; b.hidden = true; };
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}

render();

ACTIONS.families=()=>startQuiz({title:'Find My Baby',list:shuffle(QUESTIONS.filter(q=>q.sec==='M'))});
/* ---------- LIFE CYCLE PUZZLE ---------- */
const CYCLE_TOTAL = CYCLES.reduce((n, c) => n + c[2].length, 0);
ACTIONS.cycle = () => go('cycle', { view: 'cycle', r: 0, chosen: [], pool: shuffle(CYCLES[0][2]), score: 0, missed: false, done: false });
VIEWS.cycle = () => {
  const c = ctx;
  if (c.done) return finishGame('🔄 Life Cycle Puzzle', `${c.score} / ${CYCLE_TOTAL} on the first try`, 'cycle', c.score / CYCLE_TOTAL);
  const [name, , steps] = CYCLES[c.r], pic = s => name === 'Tapir' ? art(TAPIR_ART[s]) : '';
  app.innerHTML = `
  <section class="panel center">
    <div class="muted">🔄 Life Cycle Puzzle · ${c.r + 1} / ${CYCLES.length} · ⭐ ${c.score}</div>
    <h2>${name} life cycle</h2>
    <p>Tap the stages in order. <span class="ar">اختر المراحل بالترتيب</span></p>
    <p class="word" style="font-size:22px;min-height:32px">${c.chosen.join(' → ')}</p>
    <div class="grid">${c.pool.map((s, i) => `<button class="tile ${c.chosen.includes(s) ? 'good' : ''}" data-act="stage" data-j="${i}" ${c.chosen.includes(s) ? 'disabled' : ''}>${pic(s)}${s}</button>`).join('')}</div>
    <p id="feedback" aria-live="polite"></p>
  </section>
  <button class="ghost wide" data-go="games">✖ Stop</button>`;
};
ACTIONS.stage = b => {
  const c = ctx, s = c.pool[+b.dataset.j], steps = CYCLES[c.r][2];
  if (s !== steps[c.chosen.length]) {
    c.missed = true; sfx.no(); b.classList.add('shake', 'bad'); setTimeout(() => b.classList.remove('shake', 'bad'), 500);
    $('#feedback').textContent = '💪 Try again! What comes ' + (c.chosen.length ? 'next?' : 'first?'); return;
  }
  c.chosen.push(s); sfx.ok(); speak(s);
  if (!c.missed) { c.score++; addStars(1); }
  c.missed = false;
  if (c.chosen.length < steps.length) return render();
  render();                                   // show the finished cycle for a moment
  setTimeout(() => {
    if (ctx !== c) return;
    if (++c.r === CYCLES.length) { c.done = true; S.best.cycle = Math.max(S.best.cycle || 0, c.score); save(); }
    else { c.chosen = []; c.pool = shuffle(CYCLES[c.r][2]); }
    if (view === 'cycle') render();
  }, 900);
};
