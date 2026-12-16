/* Science Adventure – Grade 1 · 1st Term · Quiz 2
   Content and pictures taken from the school revision sheet (parts I – XI). */

const SUBJECT = {
  id: 'science', key: 'science-g1-q2-v2', oldKey: 'science-g1-q2', title: 'Science Adventure', icon: '🔬', imgDir: 'img/sci/', speakPics: true,
  /* short exam: how many questions to take from each part of the sheet (24 in total) */
  examQuota: { I: 5, II: 5, III: 2, IV: 1, V: 1, VI: 3, VII: 1, VIII: 2, IX: 1, X: 1, XI: 2 }
};

const LESSONS = [
  { icon: '🌱', en: 'Living things', ar: 'الكائنات الحية' },
  { icon: '🌍', en: 'Environments', ar: 'البيئات' },
  { icon: '🌻', en: 'Plant life cycle', ar: 'دورة حياة النبات' },
  { icon: '🐣', en: 'Animal life cycle', ar: 'دورة حياة الحيوان' },
  { icon: '🐾', en: 'Parents and young', ar: 'الآباء والصغار' }
];

/* Same numbering as the revision sheet */
const SECTIONS = {
  I: { en: 'Choose', ar: 'اختر الإجابة', icon: '🔤' },
  II: { en: 'True / False', ar: 'صح أم خطأ', icon: '✅' },
  III: { en: 'Environments', ar: 'سمِّ البيئة', icon: '🌍' },
  IV: { en: 'Plant life cycle', ar: 'دورة حياة النبات', icon: '🌻' },
  V: { en: 'Animal life cycles', ar: 'دورة حياة الحيوان', icon: '🐣' },
  VI: { en: 'Compare', ar: 'قارن', icon: '🔎' },
  VII: { en: 'Offspring', ar: 'الصغار', icon: '🦒' },
  VIII: { en: 'Match', ar: 'وصّل', icon: '🐾' },
  IX: { en: 'Needs', ar: 'الاحتياجات', icon: '💧' },
  X: { en: 'Living things', ar: 'الكائنات الحية', icon: '🌱' },
  XI: { en: 'Fill in', ar: 'أكمل الفراغ', icon: '✏️' }
};

const TF = ['True', 'False'];

/* [lesson, word, arabic, meaning, emoji] */
const WORDS = [
  [0, 'Living things', 'الكائنات الحية', 'Living things grow and change.', '🌱'],
  [0, 'Nonliving things', 'الأشياء غير الحية', 'A chair is not alive.', '🪑'],
  [0, 'Food', 'غذاء', 'Living things need food.', '🍎'],
  [0, 'Water', 'ماء', 'Living things need water.', '💧'],
  [0, 'Air', 'هواء', 'Living things need air.', '💨'],
  [0, 'Shelter', 'مأوى', 'A place to stay safe.', '🏠'],
  [1, 'Environment', 'بيئة', 'Everything that is around a living thing.', '🌍'],
  [1, 'Forest', 'غابة', 'An environment with many trees.', '🌲'],
  [1, 'Meadow', 'مرج', 'An environment with lots of grasses.', '🌾'],
  [1, 'Desert', 'صحراء', 'An environment with sand and hard soil.', '🏜️'],
  [1, 'Wetland', 'أرض رطبة', 'Water covers the soil.', '🐸'],
  [1, 'Ocean', 'محيط', 'Lots of deep salt water.', '🌊'],
  [2, 'Seed', 'بذرة', 'A plant begins as a seed.', '🫘'],
  [2, 'Young plant', 'نبات صغير', 'A seed grows into a young plant.', '🌱'],
  [2, 'Adult plant', 'نبات بالغ', 'A grown plant.', '🌻'],
  [2, 'Stem', 'ساق', 'A plant part.', '🌿'],
  [2, 'Leaves', 'أوراق', 'Parent plants have more leaves.', '🍃'],
  [3, 'Life cycle', 'دورة الحياة', 'All living things have life cycles.', '🔄'],
  [3, 'Egg', 'بيضة', 'The life cycle of a chicken begins with an egg.', '🥚'],
  [3, 'Chick', 'كتكوت', 'A young chicken.', '🐥'],
  [3, 'Adult chicken', 'دجاجة بالغة', 'A grown chicken.', '🐔'],
  [4, 'Offspring', 'صغار', 'The young of a parent.', '🐾'],
  [4, 'Parent', 'أب أو أم', 'Parents are adult animals.', '🦒'],
  [4, 'Fur', 'فراء', 'All prairie dogs have fur.', '🐿️'],
  [4, 'Kit', 'صغير الأرنب', 'A young rabbit.', '🐇'],
  [4, 'Lamb', 'حمل', 'A young sheep.', '🐑'],
  [4, 'Calf', 'عجل', 'A young cow.', '🐄'],
  [4, 'Duckling', 'فرخ البط', 'A young duck.', '🦆'],
  [4, 'Poult', 'فرخ الديك الرومي', 'A young turkey.', '🦃'],
  [4, 'Smaller', 'أصغر', 'Young animals are smaller than their parents.', '🐾']
];

/* word card → picture from the sheet (img/sci/<name>.webp) */
const WORD_PICS = {
  'Living things': 'flower', 'Nonliving things': 'chair', Food: 'food', Water: 'water', Air: 'air', Shelter: 'shelter',
  Forest: 'forest', Meadow: 'meadow', Desert: 'desert', Wetland: 'wetland', Ocean: 'ocean',
  Seed: 'seed', 'Young plant': 'young-plant', 'Adult plant': 'adult-plant', Leaves: 'tomato-plants',
  Egg: 'egg', Chick: 'chick', 'Adult chicken': 'hen',
  Offspring: 'tapirs', Parent: 'giraffes', Fur: 'prairie-dogs',
  Kit: 'kit', Lamb: 'lamb', Calf: 'calf', Duckling: 'duckling', Poult: 'poult'
};

/* how a picture is named in feedback and reviews */
const PIC_LABEL = {
  'boy-desk': 'Boy', 'green-fish': 'Fish', tv: 'TV', hen: 'Adult chicken',
  'tapir-1': 'Newborn tapir', 'tapir-2': 'Young tapir', 'tapir-3': 'Adult tapir',
  'young-plant': 'Young plant', 'adult-plant': 'Adult plant', 'parent-flower': 'Parent plant', 'young-leaves': 'Young plant',
  'prairie-dogs': 'Prairie dogs', 'frog-tadpole': 'Frog and tadpole'
};

/* Sheet pictures that are hard to see get a clear colour drawing next to them (img/sci/help/<name>.svg) */
const PIC_HELP = Object.fromEntries(['tapir-1', 'tapir-2', 'tapir-3', 'forest', 'meadow', 'desert', 'wetland', 'ocean'].map(n => [n, n]));

const AR = Object.fromEntries(WORDS.map(w => [w[1].toLowerCase(), w[2]]));
Object.assign(AR, {
  true: 'صح', false: 'خطأ', same: 'نفس', more: 'أكثر', sizes: 'الأحجام', alike: 'متشابهتان', different: 'مختلفتان',
  salt: 'مالح', fresh: 'عذب', spring: 'ينبوع', rock: 'صخرة', book: 'كتاب', books: 'كتب', toys: 'ألعاب',
  'it is taller': 'أطول', 'it is smaller': 'أصغر', 'it is bigger': 'أكبر', fruit: 'ثمرة'
});

const QUESTIONS = [];
/* q(part, lesson, sentence, answer, options, explanation, arabic, extra)
   extra: scene (pictures above the question) · pics (options are pictures) · type 'multi' | 'order' | 'spot' · fixed · sheetOrder */
function q(sec, lesson, s, a, opts, e, ar, extra = {}) { QUESTIONS.push({ id: QUESTIONS.length, sec, lesson, s, a, opts, e, ar, ...extra }); }

// I – Choose the correct answer
const SO = { sheetOrder: true };
q('I', 1, 'You can find sand and hard soil in the ___ environment.', 'desert', ['desert', 'ocean', 'wetland'], 'Deserts have sand and hard soil.', 'يمكنك أن تجد الرمل والتربة الصلبة في بيئة ___.', SO);
q('I', 1, 'An ___ is everything that is around a living thing.', 'environment', ['environment', 'rock', 'book'], 'Everything around a living thing is its environment.', '___ هي كل ما يحيط بالكائن الحي.', SO);
q('I', 0, 'Which of these is a living thing?', 'boy-desk', ['boy-desk', 'pencil', 'scissors'], 'People are living things.', 'أيٌّ من هذه كائن حي؟', { ...SO, pics: true });
q('I', 1, '___ covers the soil in a wetland.', 'Water', ['Books', 'Toys', 'Water'], 'Water covers the soil in a wetland.', '___ يغطي التربة في الأرض الرطبة.', SO);
q('I', 1, 'The ocean contains ___ water.', 'salt', ['fresh', 'salt', 'spring'], 'Ocean water is salt water.', 'المحيط يحتوي على ماء ___.', SO);
q('I', 1, 'You can find lots of deep salt water in the ___ environment.', 'ocean', ['desert', 'ocean', 'meadow'], 'The ocean has lots of deep salt water.', 'يمكنك أن تجد الكثير من الماء المالح العميق في بيئة ___.', SO);
q('I', 1, 'You can find lots of grasses in the ___ environment.', 'meadow', ['desert', 'ocean', 'meadow'], 'A meadow has lots of grasses.', 'يمكنك أن تجد الكثير من الأعشاب في بيئة ___.', SO);
q('I', 4, 'How is the young dog different from its parent?', 'it is smaller', ['it is taller', 'it is smaller', 'it is bigger'], 'A young dog is smaller than its parent.', 'كيف يختلف الكلب الصغير عن والده؟', SO);
q('I', 2, 'What comes after a seed in the plant life cycle?', 'young plant', ['young plant', 'adult plant', 'fruit'], 'A seed grows into a young plant.', 'ماذا يأتي بعد البذرة في دورة حياة النبات؟', SO);
q('I', 1, 'Which animal lives in the ocean?', 'fish', ['fish', 'bird', 'ball'], 'Fish live in the ocean.', 'أي حيوان يعيش في المحيط؟', { ...SO, pics: true });

// II – True / False
[
  [4, 'Young animals are bigger than their parents.', false, 'Young animals are smaller than their parents.', 'صغار الحيوانات أكبر من آبائها.'],
  [0, 'Only animals are living things.', false, 'Plants and people are living things too.', 'الحيوانات فقط هي الكائنات الحية.'],
  [0, 'Living things need food, water, and air to live.', true, 'Living things need food, water and air.', 'الكائنات الحية تحتاج إلى الغذاء والماء والهواء لتعيش.'],
  [3, 'The life cycle of a chicken begins with an egg.', true, 'A chick hatches from an egg.', 'دورة حياة الدجاجة تبدأ ببيضة.'],
  [2, 'A watermelon plant begins as a seed.', true, 'It grows from a seed.', 'نبات البطيخ يبدأ كبذرة.'],
  [0, 'All living things have life cycles.', true, 'Living things grow and change.', 'كل الكائنات الحية لها دورات حياة.'],
  [0, 'All living things grow and change.', true, 'Growing is part of life.', 'كل الكائنات الحية تنمو وتتغير.'],
  [4, 'Parents are newborn animals.', false, 'Parents are adult animals.', 'الآباء حيوانات حديثة الولادة.'],
  [1, 'A wetland is very deep.', false, 'The ocean is very deep.', 'الأرض الرطبة عميقة جدًا.'],
  [0, 'Plant and animal parts are important for us.', true, 'Plant and animal parts are important for us.', 'أجزاء النبات والحيوان مهمة لنا.']
].forEach(([l, s, t, e, ar]) => q('II', l, s, t ? 'True' : 'False', TF, e, ar, { fixed: true }));

// III – Name the environment
const ENVS = ['Forest', 'Meadow', 'Desert', 'Wetland', 'Ocean'];
ENVS.forEach(n => q('III', 1, 'Name the environment.', n, ENVS, 'This is the ' + n.toLowerCase() + '.', 'ما اسم هذه البيئة؟', { scene: [n.toLowerCase()] }));

// IV – Life cycle of a plant
const PLANT = [['seed', 'seed'], ['young plant', 'young-plant'], ['adult plant', 'adult-plant']];
PLANT.forEach(([n, pic]) => q('IV', 2, 'Name this stage of the plant life cycle.', n, PLANT.map(p => p[0]), 'Seed → young plant → adult plant.', 'ما اسم هذه المرحلة من دورة حياة النبات؟', { scene: [pic] }));
q('IV', 2, 'Plant life cycle: tap the pictures in order (1-2-3).', PLANT.map(p => p[1]), PLANT.map(p => p[1]), 'Seed → young plant → adult plant.', 'دورة حياة النبات: اضغط الصور بالترتيب.', { type: 'order', pics: true });

// V – Arrange the life cycle of each animal
q('V', 3, 'Tapir life cycle: tap the pictures in order (1-2-3).', ['tapir-1', 'tapir-2', 'tapir-3'], ['tapir-1', 'tapir-2', 'tapir-3'], 'Newborn tapir → young tapir → adult tapir.', 'دورة حياة التابير: اضغط الصور بالترتيب.', { type: 'order', pics: true });
q('V', 3, 'Chicken life cycle: tap the pictures in order (1-2-3).', ['egg', 'chick', 'hen'], ['egg', 'chick', 'hen'], 'Egg → chick → adult chicken.', 'دورة حياة الدجاجة: اضغط الصور بالترتيب.', { type: 'order', pics: true });

// VI – Compare and contrast
const PARTS_AR = ['الساق', 'الأوراق', 'الشكل', 'الحجم', 'عدد الأوراق', 'عدد الثمار'];
['Stems', 'Leaves', 'Shape', 'Size', 'Number of leaves', 'Number of fruits'].forEach((s, i) =>
  q('VI', 2, 'Look at the two plants. ' + s + ': alike or different?', i < 3 ? 'Alike' : 'Different', ['Alike', 'Different'],
    i < 3 ? 'The plants are alike in ' + s.toLowerCase() + '.' : 'The plants are different in ' + s.toLowerCase() + '.',
    'انظر إلى النبتتين. ' + PARTS_AR[i] + ': متشابهتان أم مختلفتان؟', { scene: ['tomato-plants'], fixed: true }));
q('VI', 2, 'Which is the young plant?', 'young-leaves', ['parent-flower', 'young-leaves'], 'The young plant is smaller and has no flower yet.', 'أيهما النبات الصغير؟', { pics: true });
q('VI', 2, 'Which is the parent plant?', 'parent-flower', ['parent-flower', 'young-leaves'], 'The parent plant is grown. It has a flower.', 'أيهما النبات الأم؟', { pics: true });
q('VI', 4, 'Which animals have the same body parts?', 'prairie-dogs', ['prairie-dogs', 'frog-tadpole'], 'The prairie dogs have the same body parts.', 'أي الحيوانات لها نفس أجزاء الجسم؟', { pics: true });

// VII – Circle the offspring or young (tap it on the picture). zone = [left, top, right, bottom] as parts of the picture
[['giraffes', [.50, .36, 1, 1], 'الزرافة'], ['kangaroos', [.04, .50, .36, .86], 'الكنغر'], ['tapirs', [.52, .36, 1, .92], 'التابير']].forEach(([pic, zone, ar]) =>
  q('VII', 4, 'Tap the offspring (the young).', 'hit', [], 'The offspring is the young one. It is smaller than its parent.', 'اضغط على صغير ' + ar + '.', { type: 'spot', spot: { img: pic, zone } }));

// VIII – Match the parent and its young
const PAIRS = [['rabbit', 'kit', 'الأرنب'], ['sheep', 'lamb', 'الخروف'], ['cow', 'calf', 'البقرة'], ['duck', 'duckling', 'البطة'], ['turkey', 'poult', 'الديك الرومي']];
const cap = s => s[0].toUpperCase() + s.slice(1);
PAIRS.forEach(([p, y, ar]) => q('VIII', 4, 'Find the young of the ' + p + '.', y, PAIRS.map(x => x[1]), cap(p) + ' → ' + y + '.', 'اختر صغير ' + ar + '.', { scene: [p], pics: true }));

// IX – Needs of living things, X – Living things (tap all)
q('IX', 0, 'Tap all the needs of living things.', ['water', 'food', 'air', 'shelter'], ['tv', 'water', 'books', 'food', 'air', 'bag', 'shelter'], 'Living things need water, food, air and shelter.', 'اضغط على كل احتياجات الكائنات الحية.', { type: 'multi', pics: true });
q('X', 0, 'Tap all the living things.', ['green-fish', 'dog', 'snake', 'boy', 'flower'], ['green-fish', 'book', 'dog', 'snake', 'boy', 'chair', 'flower', 'ball'], 'Animals, people and plants are living things.', 'اضغط على كل الكائنات الحية.', { type: 'multi', pics: true });

// XI – Complete with the words from the box
const FILL_WORDS = ['same', 'more', 'smaller', 'sizes', 'fur'];
[
  ['Cats and their young have the ___ body parts.', 'same', 4, 'القطط وصغارها لها ___ أجزاء الجسم.'],
  ['Young animals are ___ than their parents.', 'smaller', 4, 'صغار الحيوانات ___ من آبائها.'],
  ['Parent plants have ___ leaves.', 'more', 2, 'النباتات الأم لها أوراق ___.'],
  ['All prairie dogs have ___.', 'fur', 4, 'كل كلاب البراري لها ___.'],
  ['A young plant and a parent plant are different in ___.', 'sizes', 2, 'النبات الصغير والنبات الأم مختلفان في ___.']
].forEach(([s, a, l, ar]) => q('XI', l, s, a, FILL_WORDS, s.replace('___', a), ar));

/* ---------- games ---------- */
const MEMORY = [...PAIRS.map(([p, y]) => [{ img: p }, { img: y }]),
  [{ img: 'hen' }, { img: 'chick' }], [{ img: 'tapir-3' }, { img: 'tapir-2' }], [{ img: 'adult-plant' }, { img: 'young-plant' }]];

const MATCH_SETS = [
  { id: 'baby', icon: '🐾', en: 'Find My Baby', ar: 'اعثر على الصغير', pairs: PAIRS.map(([p, y]) => [{ img: p }, { img: y }]) },
  { id: 'names', icon: '🔗', en: 'Word → Picture', ar: 'وصّل الكلمة بالصورة',
    pairs: [...ENVS.map(n => [{ text: n }, { img: n.toLowerCase() }]), [{ text: 'Seed' }, { img: 'seed' }], [{ text: 'Young plant' }, { img: 'young-plant' }], [{ text: 'Adult plant' }, { img: 'adult-plant' }], [{ text: 'Egg' }, { img: 'egg' }]] }
];

const CYCLES = [
  { name: 'Plant', ar: 'النبات', steps: [['Seed', 'seed'], ['Young plant', 'young-plant'], ['Adult plant', 'adult-plant']] },
  { name: 'Tapir', ar: 'التابير', steps: [['Newborn', 'tapir-1'], ['Young', 'tapir-2'], ['Adult', 'tapir-3']] },
  { name: 'Chicken', ar: 'الدجاجة', steps: [['Egg', 'egg'], ['Chick', 'chick'], ['Adult chicken', 'hen']] }
];

/* [label, bin, picture] */
const SORTS = [
  { id: 'living', icon: '🌱', en: 'Living or nonliving?', ar: 'حي أم غير حي؟',
    bins: [{ k: 'y', label: '🌱 Living', ar: 'حي' }, { k: 'n', label: '🪨 Nonliving', ar: 'غير حي' }],
    items: [['Fish', 'y', 'green-fish'], ['Book', 'n', 'book'], ['Dog', 'y', 'dog'], ['Snake', 'y', 'snake'], ['Boy', 'y', 'boy'], ['Chair', 'n', 'chair'], ['Flower', 'y', 'flower'], ['Ball', 'n', 'ball']] },
  { id: 'needs', icon: '💧', en: 'Need or not a need?', ar: 'احتياج أم لا؟',
    bins: [{ k: 'y', label: '👍 Need', ar: 'احتياج' }, { k: 'n', label: '👎 Not a need', ar: 'ليس احتياجًا' }],
    items: [['Water', 'y', 'water'], ['Food', 'y', 'food'], ['Air', 'y', 'air'], ['Shelter', 'y', 'shelter'], ['TV', 'n', 'tv'], ['Books', 'n', 'books'], ['Bag', 'n', 'bag']] }
];
