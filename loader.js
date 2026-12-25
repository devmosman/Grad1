/* Mathematics, English and Arabic keep their content in <subject>.json (one record per sheet question).
   This file turns those records into the data the shared engine (app.js) expects, then starts the engine.
   The page sets <html data-subject="math|english|arabic">. */
(async () => {
  const id = document.documentElement.dataset.subject;

  /* ---------- per-subject settings ---------- */
  const CFG = {
    math: {
      title: 'Math Adventure', icon: '🔢', lab: true, pad: true, tf: ['True', 'False'],
      quota: { Ch2: 8, Ch3: 4, Ch4: 6, Ch5: 6 },
      section: r => 'Ch' + r.lesson[0],
      sections: {
        Ch2: { en: 'Chapter 2', ar: 'الفصل ٢', icon: '➕' }, Ch3: { en: 'Chapter 3', ar: 'الفصل ٣', icon: '🔟' },
        Ch4: { en: 'Chapter 4', ar: 'الفصل ٤', icon: '➖' }, Ch5: { en: 'Chapter 5', ar: 'الفصل ٥', icon: '⚖️' }
      },
      /* lesson number → [icon, Arabic name, tip for the Learn card] */
      lessons: {
        '2.1': ['➕', 'العدّ التصاعدي للجمع', 'Start with the bigger number and count on.'],
        '2.2': ['👯', 'الأعداد المتطابقة', 'A double adds a number to itself, like 4 + 4.'],
        '2.3': ['👯', 'المتطابقات القريبة', 'Near double: double the smaller number, then add 1.'],
        '2.4': ['🔟', 'حقائق العدد 5 على إطار العشرة', 'Fill the top row with 5, then count the rest.'],
        '2.5': ['🔄', 'الجمع بأي ترتيب', 'Swap the two numbers. The sum stays the same.'],
        '2.6': ['➖', 'العدّ التنازلي للطرح', 'Start at the big number and count back.'],
        '2.7': ['🧠', 'فكّر بالجمع لتطرح', 'Ask: what do I add to get the whole?'],
        '3.1': ['➕', 'العدّ التصاعدي للجمع حتى 20', 'Keep the bigger number in your head and count on.'],
        '3.4': ['👯', 'المتطابقات زائد واحد', 'Use the double, then add 1 more.'],
        '3.5': ['🔟', 'كوّن 10 لتجمع', 'Make 10 first, then add what is left.'],
        '4.1': ['➖', 'العدّ للطرح', 'Count back from the big number.'],
        '4.4': ['🏠', 'عائلات الحقائق', 'Three numbers make two additions and two subtractions.'],
        '4.5': ['🧠', 'استخدم الجمع لتطرح', 'Use the addition fact to find the difference.'],
        '4.6': ['🧠', 'تابع استخدام الجمع للطرح', 'Think: part + ? = whole.'],
        '5.1': ['❓', 'إيجاد العدد المجهول', 'Find the number that makes the equation true.'],
        '5.2': ['⚖️', 'معادلات صحيحة أم خاطئة', 'Work out both sides. Are they the same?'],
        '5.3': ['⚖️', 'كوّن معادلات صحيحة', 'Both sides must have the same value.'],
        '5.4': ['➕', 'جمع ثلاثة أعداد', 'Add two numbers first, then add the third.'],
        '5.5': ['📖', 'مسائل بثلاثة أعداد', 'Find the three numbers in the story and add them.'],
        '5.6': ['📖', 'مسائل الجمع والطرح', '“In all” means add. “Left” means subtract.']
      }
    },
    english: {
      title: 'English Adventure', icon: '🔤', pad: true, tf: ['True', 'False'],
      quota: { Vocabulary: 5, Phonics: 7, Reading: 5, Grammar: 8 },
      section: r => /^Vocabulary/.test(r.lesson) ? 'Vocabulary' : /^Phonics/.test(r.lesson) ? 'Phonics' : r.passage ? 'Reading' : 'Grammar',
      sections: {
        Vocabulary: { en: 'Vocabulary', ar: 'المفردات', icon: '📖' }, Phonics: { en: 'Phonics', ar: 'الصوتيات', icon: '🔊' },
        Reading: { en: 'Reading', ar: 'القراءة', icon: '📚' }, Grammar: { en: 'Grammar', ar: 'القواعد', icon: '✏️' }
      },
      /* lesson → [icon, Arabic name, instruction shown above the question] */
      lessons: {
        'Vocabulary A': ['📖', 'المفردات (أ)', 'Choose the correct word.'], 'Vocabulary B': ['📖', 'المفردات (ب)', 'Choose the correct word.'],
        'Phonics A': ['🔊', 'معاني الكلمات', 'What does the underlined word mean?'], 'Phonics B': ['🔡', 'الحرف الناقص', 'Which letter is missing?'],
        'Colors in Nature': ['🌈', 'ألوان الطبيعة', 'Read the text, then answer.'], 'Animals on the Farm': ['🐄', 'حيوانات المزرعة', 'Read the text, then answer.'],
        'Sounds Around Us': ['🔔', 'الأصوات من حولنا', 'Read the text, then answer.'],
        'Regular plurals': ['➕', 'الجمع المنتظم', 'Choose the correct plural.'], 'Common or proper': ['🏷️', 'اسم عام أم اسم علم', 'Is the underlined noun common or proper?'],
        'Irregular plurals': ['🦶', 'الجمع الشاذ', 'Choose the correct plural.'], Verbs: ['🏃', 'الأفعال', 'Which word is the verb (the action)?']
      },
      wordsAr: {
        hare: 'أرنب بري', change: 'يغيّر', capture: 'يمسك', warm: 'دافئ', ripe: 'ناضج', order: 'يطلب', flag: 'علم', 'traffic light': 'إشارة المرور',
        clip: 'مشبك', black: 'أسود', pull: 'يسحب', thing: 'شيء', want: 'يريد', call: 'يتصل', flip: 'ينقلب', slip: 'ينزلق', plan: 'خطة',
        shop: 'متجر', ship: 'سفينة', sing: 'يغنّي', sang: 'غنّى', big: 'كبير', fish: 'سمكة', with: 'مع'
      }
    },
    arabic: {
      title: 'مغامرة لغتي', icon: '📗', rtl: true, lang: 'ar-SA', pad: true, tf: ['صواب', 'خطأ'], hideSections: true,
      quota: { L0: 4, L1: 6, L2: 6, L3: 2, L4: 3 },
      /* lesson → [icon, English name, instruction] */
      lessons: {
        'أكمل النشيد': ['🎵', 'Complete the poem', 'أكمل النشيد'], 'اختر الإجابة الصحيحة': ['🔤', 'Choose', 'اختر الإجابة الصحيحة'],
        'صواب أم خطأ': ['✅', 'True / False', 'صواب أم خطأ؟'], 'حلّل إلى مقاطع صوتية': ['✂️', 'Syllables', 'اضغط المقاطع بالترتيب'],
        'رتّب الكلمات': ['🧩', 'Word order', 'اضغط الكلمات بالترتيب لتكوّن جملة']
      },
      /* rule cards for the Learn tab: [example, rule name, explanation, emoji] – examples come from the sheet */
      rules: [
        ['سَلَّة', 'تاء مربوطة', 'التاء المربوطة تأتي في آخر الكلمة وتُكتب: ـة أو ة.', '🧺'],
        ['بِنْت', 'تاء مفتوحة', 'التاء المفتوحة تُكتب: ت.', '👧'],
        ['وَجْه', 'هاء في آخر الكلمة', 'الهاء تُنطق هاءً دائمًا وليس عليها نقطتان.', '🙂'],
        ['حُسَام', 'مدّ بالألف', 'حرف المدّ الألف يطيل صوت الفتحة: سَا.', '🅰️'],
        ['رُسُوم', 'مدّ بالواو', 'حرف المدّ الواو يطيل صوت الضمة: سُو.', '🎨'],
        ['فِيل', 'مدّ بالياء', 'حرف المدّ الياء يطيل صوت الكسرة: فِي.', '🐘'],
        ['الْكُرَة', '(ال) القمرية', 'نكتب اللام وننطقها: الْـ.', '🌙'],
        ['السَّلَّة', '(ال) الشمسية', 'نكتب اللام ولا ننطقها، والحرف بعدها مشدّد.', '☀️'],
        ['تُفَّاحًا', 'تنوين الفتح', 'علامات التنوين: ـٌ ضم، ـً فتح، ـٍ كسر.', '🍎'],
        ['هَذَا قِطَار', 'اسم الإشارة للمذكّر', 'هذا للمذكّر، وهذه للمؤنّث.', '🚂'],
        ['هَذِهِ مَدْرَسَة', 'اسم الإشارة للمؤنّث', 'هذا للمذكّر، وهذه للمؤنّث.', '🏫']
      ]
    }
  }[id];

  let src;
  try {
    const res = await fetch(id + '.json');
    if (!res.ok) throw Error();
    src = (await res.json()).questions;
  } catch {
    document.getElementById('app').innerHTML = '<p class="panel">Reconnect and reload · <span class="ar">أعد الاتصال وحمّل الصفحة</span></p>';
    return;
  }

  /* ---------- helpers ---------- */
  const tidy = s => s.replace(/_{2,}|…+\.*|\.{3,}/g, '___');
  const pretty = e => e.replace(/\s+/g, '').replace(/-/g, '−').replace(/([+−=])/g, ' $1 ');            // 6+2 → 6 + 2
  const marked = tokens => { const seen = {}; return tokens.map(t => { const n = seen[t] || 0; seen[t] = n + 1; return t + '\u200b'.repeat(n); }); };   // twin tiles stay distinct
  const pickSeeded = (pool, n, seed) => { const a = [...pool], out = []; while (out.length < n && a.length) { seed = (seed * 9301 + 49297) % 233280; out.push(a.splice(seed % a.length, 1)[0]); } return out; };
  const isReview = r => r.kind === 'open' || r.review;
  const lessonKey = r => id === 'math' ? r.lesson.split(' ')[0] : r.lesson;

  /* ---------- lessons and sections ---------- */
  const graded = src.filter(r => !isReview(r));
  const lessonNames = [...new Set(graded.map(r => r.lesson))];
  const LESSONS = lessonNames.map(name => {
    const m = CFG.lessons[id === 'math' ? name.split(' ')[0] : name] || ['📘', '', ''];
    return { icon: m[0], en: name, ar: m[1] };            // for Arabic the second line is the English name
  });
  const SECTIONS = CFG.hideSections
    ? Object.fromEntries(LESSONS.map((l, i) => ['L' + i, { en: l.en, ar: l.ar, icon: l.icon }]))
    : CFG.sections;
  const secOf = r => CFG.hideSections ? 'L' + lessonNames.indexOf(r.lesson) : CFG.section(r);

  /* ---------- one sheet record → one engine question ---------- */
  function convert(r, extra = {}) {
    const meta = CFG.lessons[lessonKey(r)] || [];
    const q = {
      id: r.id, sec: secOf(r), lesson: Math.max(0, lessonNames.indexOf(r.lesson)), s: tidy(r.corrected || r.text), a: r.answer, opts: r.options || [],
      e: r.explanation || '', ar: '', asset: r.asset || '', passage: r.passage || '', hint: meta[2] && id !== 'math' ? meta[2] : '',
      note: id === 'math' ? (r.notice || r.note || '') : '', accepted: r.accepted || [], page: r.page, number: r.number, ...extra
    };
    if (id === 'math') q.s = q.s.replace(/\s*([+\-−=])\s*/g, ' $1 ').replace(/-/g, '−');        // 6+2=___ → 6 + 2 = ___
    q.altText = r.alt || '';
    if (q.passage) q.evidence = r.evidence;
    if (r.kind === 'multi') {
      q.type = 'multi';
      q.s = 'Choose both verbs.';
      q.hint = 'Tap the two action words.';
    }
    if (r.kind === 'choice') {
      if (q.opts.length === 2 && CFG.tf.every(t => q.opts.includes(t))) { q.opts = TF; q.fixed = true; }
      if (r.lesson === 'Common or proper') q.fixed = true;
      if (/plurals$/.test(r.lesson)) q.s = q.s.replace(/\([^)]*\)/, '___');                       // The (birds, birdes) are… → The ___ are…
      if (r.lesson === 'Verbs') { q.s = 'Which word is the verb?  ' + q.opts.join(' · '); q.hint = ''; q.alt = q.accepted; q.accepted = []; }   // the sheet wants one answer; other possible verbs get a kind note
      if (['Common or proper', 'Phonics A'].includes(r.lesson)) q.u = r.focus;                   // underline this word
    }
    if (r.kind === 'letter') {                                                                  // missing letter → four letter buttons
      const vowels = 'aeiou', pool = [...(vowels.includes(q.a) ? vowels : 'bcdfghklmnprst')].filter(c => c !== q.a && !(r.excludeDistractors || q.accepted).includes(c));
      q.opts = [q.a, ...pickSeeded(pool, 3, r.number * 7 + 3)];
      q.s = r.text; q.letter = true; q.say = r.focus;
    }
    if (r.kind === 'family') {                                                                  // fact family house → tap the four facts
      const [a, b] = r.equation.split('+').map(Number), c = a + b;
      q.a = r.answer.split(',').map(x => pretty(x));
      const wrong = [`${c} + ${a} = ${b}`, `${a} − ${b} = ${c}`, `${b} + ${c} = ${a}`, `${c} − ${a} = ${a}`].filter(x => !q.a.includes(x)).slice(0, 3);
      q.opts = [...q.a, ...wrong]; q.type = 'multi';
      q.s = `Fact family ${a}, ${b}, ${c}: tap the four true facts.`;
      q.e = q.a.join(' · ');
    }
    if (r.kind === 'order') {                                                                   // tap the parts in order
      q.opts = marked(r.options); q.a = marked(r.answer.split(' ')); q.type = 'order';
      q.s = (r.lesson.includes('مقاطع') ? 'حلّل الكلمة إلى مقاطع: ' : 'رتّب الكلمات: ') + r.text;
      q.e = r.answer.split(' ').join(r.lesson.includes('مقاطع') ? ' – ' : ' ') + (q.e ? ' · ' + q.e : '');
    }
    return q;
  }
  const TF = CFG.tf;
  const QUESTIONS = graded.map(r => convert(r));

  /* writing tasks and items the school has to confirm: shown in the Writing corner, never graded */
  const REVIEW = src.filter(isReview).map(r => ({
    id: r.id, lesson: r.lesson, s: tidy(r.corrected || r.text), asset: r.asset || '', altText: r.alt || '', example: r.answer, e: r.explanation || '', note: r.note || '', open: r.kind === 'open'
  }));

  /* ---------- Learn cards: [lesson, word, second line, meaning, emoji] ---------- */
  const WORDS = [], WORD_PICS = {}, AR = {};
  const li = name => Math.max(0, lessonNames.indexOf(name));
  if (id === 'math') {
    lessonNames.forEach((name, i) => {
      const m = CFG.lessons[name.split(' ')[0]] || [], first = graded.find(r => r.lesson === name);
      WORDS.push([i, name, m[1] || '', m[2] || '', m[0] || '➕']);
      if (first && first.asset) WORD_PICS[name] = first.asset;
    });
  }
  if (id === 'english') {
    const seen = new Set();
    for (const r of graded) {
      if (!r.focus || seen.has(r.focus) || !/^(Vocabulary|Phonics)/.test(r.lesson)) continue;
      seen.add(r.focus);
      const meaning = (graded.find(x => x.lesson === 'Phonics A' && x.focus === r.focus) || {}).answer;
      const picture = (graded.find(x => x.focus === r.focus && x.asset) || {}).asset;
      WORDS.push([li(r.lesson), r.focus, CFG.wordsAr[r.focus] || '', meaning ? `${r.focus}: ${meaning.toLowerCase().replace(/\.$/, '')}.` : r.explanation, '🔤']);
      if (picture) WORD_PICS[r.focus] = picture;
      AR[r.focus] = CFG.wordsAr[r.focus] || '';
    }
  }
  if (id === 'arabic') {
    graded.filter(r => r.lesson === 'أكمل النشيد').forEach(r => WORDS.push([0, r.text.replace('___', r.answer), 'من النشيد', r.explanation, '🎵']));
    CFG.rules.forEach(([word, rule, text, emoji]) => WORDS.push([1, word, rule, text, emoji]));
  }

  /* ---------- games ---------- */
  const facts = [];                                           // simple sums and differences with different answers
  if (id === 'math') for (const r of graded) {
    if (r.kind === 'choice' && /^\d+[+-]\d+$/.test(r.equation) && !facts.some(f => f.answer === r.answer || f.eq === r.equation)) facts.push({ eq: r.equation, answer: r.answer, r });
  }
  const vocab = id === 'english' ? WORDS.filter(w => WORD_PICS[w[1]]) : [];
  const MEMORY = id === 'math' ? facts.map(f => [{ text: pretty(f.eq) }, { text: f.answer }])
    : vocab.map(w => [{ img: WORD_PICS[w[1]] }, { text: w[1] }]);
  const MATCH_SETS = id === 'math' ? [{ id: 'sums', icon: '🔗', en: 'Match the answer', ar: 'وصّل العملية بالناتج', max: 9, pairs: facts.map(f => [{ text: pretty(f.eq) }, { text: f.answer }]) }]
    : id === 'english' ? [{ id: 'match', icon: '🔗', en: 'Word → Picture', ar: 'وصّل الكلمة بالصورة', max: 9, pairs: vocab.map(w => [{ text: w[1] }, { img: WORD_PICS[w[1]] }]) }]
    : [];

  const bins = (a, b) => [{ k: 'y', label: a[0], ar: a[1] }, { k: 'n', label: b[0], ar: b[1] }];
  const SORTS = id === 'math' ? [
    { id: 'tf', icon: '⚖️', en: 'True or False?', ar: 'صحيحة أم خاطئة؟', bins: bins(['✅ True', 'صحيحة'], ['❌ False', 'خاطئة']),
      items: graded.filter(r => r.lesson.startsWith('5.2')).map(r => [pretty(r.equation), r.answer === 'True' ? 'y' : 'n']) },
    { id: 'op', icon: '➕', en: 'Add or subtract?', ar: 'جمع أم طرح؟', max: 8, bins: bins(['➕ Add', 'جمع'], ['➖ Subtract', 'طرح']),
      items: [['How many in all?', 'y'], ['How many are left?', 'n'], ['She picks up 7 more.', 'y'], ['He gives away 5.', 'n'], ['Count on', 'y'], ['Count back', 'n'], ['Join two groups', 'y'], ['Take away', 'n']] }
  ] : id === 'english' ? [
    { id: 'noun', icon: '🏷️', en: 'Common or proper?', ar: 'اسم عام أم اسم علم؟', bins: bins(['🐱 Common', 'عام'], ['👑 Proper', 'علم']),
      items: graded.filter(r => r.lesson === 'Common or proper').map(r => [r.focus, r.answer === 'common' ? 'y' : 'n']) },
    { id: 'plural', icon: '➕', en: 'Is the plural correct?', ar: 'هل الجمع صحيح؟', max: 10, bins: bins(['👍 Correct', 'صحيح'], ['👎 Wrong', 'خطأ']),
      items: [...new Map(graded.filter(r => /plurals$/.test(r.lesson)).flatMap(r => r.options.map(o => [o, [o, o === r.answer ? 'y' : 'n']]))).values()] }
  ] : [
    { id: 'tf', icon: '✅', en: 'صواب أم خطأ؟', ar: 'True or false?', max: 8, bins: bins(['✅ صواب', 'True'], ['❌ خطأ', 'False']),
      items: graded.filter(r => r.lesson === 'صواب أم خطأ').map(r => [r.text, r.answer === 'صواب' ? 'y' : 'n']) },
    { id: 'this', icon: '👉', en: 'هذا أم هذه؟', ar: 'This (m/f)', bins: bins(['هَذَا', 'مذكّر'], ['هَذِهِ', 'مؤنّث']),
      items: [['كِتَاب', 'y'], ['سَيَّارَة', 'n'], ['بَيْت', 'y'], ['حَدِيقَة', 'n'], ['قَلَم', 'y'], ['مَدْرَسَة', 'n'], ['قِطَار', 'y'], ['شَجَرَة', 'n']] },
    { id: 'al', icon: '☀️', en: 'شمسية أم قمرية؟', ar: 'Sun or moon letters', bins: bins(['☀️ شمسية', 'لا ننطق اللام'], ['🌙 قمرية', 'ننطق اللام']),
      items: [['الشَّمْس', 'y'], ['الْكُرَة', 'n'], ['السُّور', 'y'], ['السَّلَّة', 'y'], ['الْمَدْرَسَة', 'n'], ['الْفُصُول', 'n'], ['الْقَمَر', 'n'], ['النَّحْلَة', 'y']] }
  ];

  /* "Build it" game: tap the tiles in order (never changes mastery) */
  const BUILD = (id === 'math' ? facts.filter(f => f.eq.includes('+')).map(f => {
    const tokens = marked([...f.eq.match(/\d+|[+]/g), '=', f.answer]);
    return { s: 'Build a true equation.', a: tokens, opts: tokens, check: 'equation', e: pretty(f.eq) + ' = ' + f.answer };
  }) : id === 'english' ? vocab.filter(w => !w[1].includes(' ')).map(w => {
    const tokens = marked([...w[1]]);
    return { s: 'Build the word.', asset: WORD_PICS[w[1]], a: tokens, opts: tokens, e: w[1] + (w[2] ? ' · ' + w[2] : ''), say: w[1] };
  }) : graded.filter(r => r.kind === 'order').map(r => ({ ...convert(r), id: undefined }))
  ).map((b, n) => ({ id: 'build-' + n, sec: Object.keys(SECTIONS)[0], lesson: 0, ar: '', type: 'order', nomark: true, accepted: [], ...b, id: 'build-' + n }));

  const SUBJECT = {
    id, key: 'grad1-' + id, title: CFG.title, icon: CFG.icon, imgDir: 'img/', sub: 'Grade 1 · Term 1 · Final revision',
    examQuota: CFG.quota, rtl: !!CFG.rtl, lang: CFG.lang || 'en-US', lab: !!CFG.lab, pad: !!CFG.pad, hideSections: !!CFG.hideSections,
    buildName: id === 'math' ? ['Equation Builder', 'ابنِ المعادلة'] : id === 'english' ? ['Word Builder', 'ابنِ الكلمة'] : ['رتّب وابنِ', 'Build it']
  };
  /* app.js is a classic script and reads these names as globals */
  Object.assign(window, { SUBJECT, LESSONS, SECTIONS, WORDS, WORD_PICS, PIC_LABEL: {}, PIC_HELP: {}, AR, TF, QUESTIONS, REVIEW, MEMORY, MATCH_SETS, CYCLES: null, SORTS, BUILD, SOURCE: src });
  const engine = document.createElement('script');
  engine.src = 'app.js';
  document.body.append(engine);
})();
