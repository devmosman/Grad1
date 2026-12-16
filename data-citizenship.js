/* Citizenship Adventure – Grade 1 · 1st Term · Quiz 2
   Content taken from the school revision sheet (Weeks 9–12). */

const SUBJECT = { id: 'citizenship', key: 'citizenship-g1-q2', title: 'Citizenship Adventure', icon: '🌍', imgDir: 'img/', examQuota: null };

const LESSONS = [
  { icon: '🌍', en: "Earth’s Landforms", ar: 'تضاريس الأرض', week: 9 },
  { icon: '🐪', en: 'Deserts (Hot – Cold)', ar: 'الصحاري (الحارة والباردة)', week: 10 },
  { icon: '🏘️', en: 'My Neighbors', ar: 'جيراني', week: 11 },
  { icon: '🎁', en: 'Caring by Sharing', ar: 'الاهتمام بالمشاركة', week: 12 }
];

const SECTIONS = {
  A: { en: 'Choose', ar: 'اختر الإجابة', icon: '🔤' },
  B: { en: 'Fill in', ar: 'أكمل الفراغ', icon: '✏️' },
  C: { en: 'Pictures', ar: 'الصور', icon: '🖼️' },
  D: { en: 'True / False', ar: 'صح أم خطأ', icon: '✅' }
};

/* Words that have a picture in img/<name>.webp */
const PICS = ['Mountain', 'Desert', 'Plain', 'Penguin', 'Oasis', 'Neighbor', 'Camel', 'Valley', 'Island'];

/* [lesson, word, arabic, meaning, emoji] */
const WORDS = [
  [0, 'Continent', 'قارة', 'A very large area of land on Earth.', '🗺️'],
  [0, 'Asia', 'آسيا', 'One of the seven continents on Earth.', '🌏'],
  [0, 'Mountain', 'جبل', 'Very high land.', '⛰️'],
  [0, 'Peak', 'قمة', 'The very top of a mountain.', '🏔️'],
  [0, 'Valley', 'وادٍ', 'Low land between hills or mountains.', '🏞️'],
  [0, 'Plain', 'سهل', 'A wide area of flat land.', '🌾'],
  [0, 'Flat', 'مستوٍ', 'Not high and not low.', '➖'],
  [0, 'Island', 'جزيرة', 'A piece of land with water all around it.', '🏝️'],
  [1, 'Desert', 'صحراء', 'Dry land that gets very little rain.', '🏜️'],
  [1, 'Antarctica', 'القارة القطبية الجنوبية', 'A cold desert covered mostly by snow and ice.', '🧊'],
  [1, 'Ice', 'جليد', 'Frozen water.', '🧊'],
  [1, 'Oasis', 'واحة', 'A place in a desert with water.', '🌴'],
  [1, 'Camel', 'جمل', 'Camels have long eyelashes to keep sand out.', '🐪'],
  [1, 'Penguin', 'بطريق', 'An animal that lives in a cold desert. Thick feathers keep it warm.', '🐧'],
  [1, 'Sand dunes', 'كثبان رملية', 'Hills of sand made by the wind.', '🏜️'],
  [2, 'Country', 'دولة', 'An area of land with its own government.', '🏳️'],
  [2, 'Saudi Arabia', 'المملكة العربية السعودية', 'Saudi Arabia is a country.', '🇸🇦'],
  [2, 'Government', 'حكومة', 'Leaders who run the country.', '🏛️'],
  [2, 'Border', 'حدود', 'Where one country ends and the other begins.', '🚧'],
  [2, 'Neighbor', 'جار', 'Someone who lives near you.', '🏘️'],
  [2, 'Neighborhood', 'حي', 'The area where you live.', '🏡'],
  [3, 'Sharing', 'مشاركة', 'Sharing makes our friends happy.', '🤝'],
  [3, 'Gifts', 'هدايا', 'We share gifts and treats during Eid.', '🎁'],
  [3, 'Smile', 'ابتسامة', 'A friendly smile makes people happy.', '😊'],
  [3, 'Taking turns', 'تبادل الأدوار', 'Taking turns is a way of sharing.', '🔄'],
  [3, 'Sadaqah', 'صدقة', 'A friendly smile can be Sadaqah.', '💝']
];

/* Arabic help for answer options */
const AR = {
  valley: 'وادٍ', continent: 'قارة', mountain: 'جبل', plain: 'سهل', peak: 'قمة', desert: 'صحراء',
  high: 'مرتفعة', low: 'منخفضة', flat: 'مستوية', rain: 'مطر', sand: 'رمل', sunshine: 'ضوء الشمس',
  cold: 'باردة', sandy: 'رملية', hot: 'حارة', country: 'دولة', planet: 'كوكب', car: 'سيارة',
  stranger: 'غريب', enemy: 'عدو', neighbors: 'جيران', neighbor: 'جار', air: 'هواء', government: 'حكومة',
  ignore: 'نتجاهل', share: 'نشارك', break: 'نكسر', gifts: 'هدايا', neighborhood: 'حي', ice: 'جليد',
  asia: 'آسيا', smile: 'ابتسامة', island: 'جزيرة', sharing: 'مشاركة', oasis: 'واحة', penguin: 'بطريق',
  camel: 'جمل', true: 'صح', false: 'خطأ'
};

const BANK = ['Asia', 'gifts', 'neighborhood', 'flat', 'ice', 'island', 'smile', 'oasis', 'sharing', 'penguin'];
const TF = ['True', 'False'];

/* Sheet order is kept: A 1–10, B 1–10, C 1–9, D 1–17 */
const QUESTIONS = [
  // A – Multiple choice
  { sec: 'A', lesson: 0, s: 'A ___ is a very large area of land on Earth.', a: 'continent', opts: ['valley', 'continent', 'mountain'], e: 'A continent is a very large area of land.', ar: '___ هي مساحة كبيرة جدًا من اليابسة على الأرض.' },
  { sec: 'A', lesson: 0, s: 'The ___ is the very top of a mountain.', a: 'peak', opts: ['plain', 'peak', 'desert'], e: 'The peak is the top of a mountain.', ar: '___ هي أعلى نقطة في الجبل.' },
  { sec: 'A', lesson: 0, s: 'A valley is ___ land between hills or mountains.', a: 'low', opts: ['high', 'low', 'flat'], e: 'A valley is low land.', ar: 'الوادي أرض ___ بين التلال أو الجبال.' },
  { sec: 'A', lesson: 1, s: 'A desert gets very little ___.', a: 'rain', opts: ['rain', 'sand', 'sunshine'], e: 'Deserts get very little rain.', ar: 'الصحراء ينزل عليها القليل جدًا من ___.' },
  { sec: 'A', lesson: 1, s: 'Antarctica is a ___ desert.', a: 'cold', opts: ['cold', 'sandy', 'hot'], e: 'Antarctica is a cold desert.', ar: 'القارة القطبية الجنوبية صحراء ___.' },
  { sec: 'A', lesson: 2, s: 'Saudi Arabia is a ___.', a: 'country', opts: ['country', 'planet', 'car'], e: 'Saudi Arabia is a country.', ar: 'المملكة العربية السعودية ___.' },
  { sec: 'A', lesson: 2, s: 'People who live on the same street are ___.', a: 'neighbors', opts: ['stranger', 'enemy', 'neighbors'], e: 'Neighbors live near us.', ar: 'الناس الذين يسكنون في نفس الشارع هم ___.' },
  { sec: 'A', lesson: 2, s: 'A country is an area of land with its own ___.', a: 'government', opts: ['rain', 'air', 'government'], e: 'A government runs a country.', ar: 'الدولة مساحة من الأرض لها ___ خاصة بها.' },
  { sec: 'A', lesson: 1, s: 'Dry land that gets very little rain is a ___.', a: 'desert', opts: ['valley', 'mountain', 'desert'], e: 'A desert is dry land with very little rain.', ar: 'الأرض الجافة التي ينزل عليها مطر قليل جدًا هي ___.' },
  { sec: 'A', lesson: 3, s: 'When a friend needs an eraser, we can ___ it.', a: 'share', opts: ['ignore', 'share', 'break'], e: 'Sharing helps our friends.', ar: 'عندما يحتاج صديقنا إلى ممحاة يمكننا أن ___ بها.' },

  // B – Fill in the blanks (word bank)
  { sec: 'B', lesson: 3, s: 'We share ___ and treats during Eid.', a: 'gifts', opts: BANK, ar: 'نتشارك ___ والحلوى في العيد.' },
  { sec: 'B', lesson: 2, s: 'A ___ is the area where you live.', a: 'neighborhood', opts: BANK, ar: '___ هو المنطقة التي تعيش فيها.' },
  { sec: 'B', lesson: 1, s: 'Antarctica is covered mostly by snow and ___.', a: 'ice', opts: BANK, ar: 'القارة القطبية الجنوبية مغطاة غالبًا بالثلج و ___.' },
  { sec: 'B', lesson: 0, s: 'A plain is a wide area of ___ land.', a: 'flat', opts: BANK, ar: 'السهل مساحة واسعة من الأرض ___.' },
  { sec: 'B', lesson: 0, s: '___ is one of the seven continents on Earth.', a: 'Asia', opts: BANK, ar: '___ إحدى القارات السبع على الأرض.' },
  { sec: 'B', lesson: 3, s: 'A friendly ___ makes people happy.', a: 'smile', opts: BANK, ar: '___ اللطيفة تجعل الناس سعداء.' },
  { sec: 'B', lesson: 0, s: 'A piece of land with water all around it is an ___.', a: 'island', opts: BANK, ar: 'قطعة الأرض التي يحيط بها الماء من كل الجهات هي ___.' },
  { sec: 'B', lesson: 3, s: 'We can help our neighbors by ___ food.', a: 'sharing', opts: BANK, ar: 'يمكننا مساعدة جيراننا عن طريق ___ الطعام.' },
  { sec: 'B', lesson: 1, s: 'An ___ is a place in a desert with water.', a: 'oasis', opts: BANK, ar: '___ مكان في الصحراء فيه ماء.' },
  { sec: 'B', lesson: 1, s: 'A ___ is an animal that lives in a cold desert.', a: 'penguin', opts: BANK, ar: '___ حيوان يعيش في الصحراء الباردة.' },

  // C – Matching (word → picture)
  { sec: 'C', lesson: 0, a: 'Mountain', e: 'A mountain is very high land.' },
  { sec: 'C', lesson: 1, a: 'Desert', e: 'A desert is dry land with very little rain.' },
  { sec: 'C', lesson: 0, a: 'Plain', e: 'A plain is a wide area of flat land.' },
  { sec: 'C', lesson: 1, a: 'Penguin', e: 'Penguins live in a cold desert.' },
  { sec: 'C', lesson: 1, a: 'Oasis', e: 'An oasis is a place in a desert with water.' },
  { sec: 'C', lesson: 2, a: 'Neighbor', e: 'A neighbor lives near you.' },
  { sec: 'C', lesson: 1, a: 'Camel', e: 'Camels have long eyelashes to keep sand out.' },
  { sec: 'C', lesson: 0, a: 'Valley', e: 'A valley is low land between mountains.' },
  { sec: 'C', lesson: 0, a: 'Island', e: 'An island has water all around it.' },

  // D – True / False
  { sec: 'D', lesson: 3, s: 'Sharing makes our friends happy.', a: 'True', e: 'Sharing is caring.', ar: 'المشاركة تجعل أصدقاءنا سعداء.' },
  { sec: 'D', lesson: 3, s: 'We should keep all our toys to ourselves.', a: 'False', e: 'We should share our toys.', ar: 'يجب أن نحتفظ بكل ألعابنا لأنفسنا.' },
  { sec: 'D', lesson: 2, s: 'The government is made up of leaders who run the country.', a: 'True', e: 'Leaders run the country.', ar: 'الحكومة تتكون من قادة يديرون الدولة.' },
  { sec: 'D', lesson: 2, s: 'A border is where one country ends and the other begins.', a: 'True', e: 'A border is between two countries.', ar: 'الحدود هي المكان الذي تنتهي عنده دولة وتبدأ دولة أخرى.' },
  { sec: 'D', lesson: 1, s: 'All deserts are hot.', a: 'False', e: 'Antarctica is a cold desert.', ar: 'كل الصحاري حارة.' },
  { sec: 'D', lesson: 1, s: 'Camels have long eyelashes to keep sand out.', a: 'True', e: 'Long eyelashes protect their eyes.', ar: 'للجمال رموش طويلة تمنع دخول الرمل.' },
  { sec: 'D', lesson: 3, s: 'Taking turns is a way of sharing.', a: 'True', e: 'Everyone gets a turn.', ar: 'تبادل الأدوار طريقة من طرق المشاركة.' },
  { sec: 'D', lesson: 2, s: 'We should be unkind to our neighbors.', a: 'False', e: 'We should be kind to our neighbors.', ar: 'يجب أن نكون غير لطفاء مع جيراننا.' },
  { sec: 'D', lesson: 3, s: 'A friendly smile can be Sadaqah.', a: 'True', e: 'A smile is a kind act.', ar: 'الابتسامة اللطيفة يمكن أن تكون صدقة.' },
  { sec: 'D', lesson: 3, s: 'We should push others when playing.', a: 'False', e: 'We play kindly and take turns.', ar: 'يجب أن ندفع الآخرين أثناء اللعب.' },
  { sec: 'D', lesson: 2, s: 'A neighbor is someone who lives far away from you.', a: 'False', e: 'A neighbor lives near you.', ar: 'الجار هو شخص يعيش بعيدًا عنك.' },
  { sec: 'D', lesson: 2, s: 'Countries that are next to each other aren’t neighbors.', a: 'False', e: 'Countries next to each other are neighbors.', ar: 'الدول المتجاورة ليست جيرانًا.' },
  { sec: 'D', lesson: 2, s: 'Countries can have borders.', a: 'True', e: 'Borders are between countries.', ar: 'الدول يمكن أن يكون لها حدود.' },
  { sec: 'D', lesson: 0, s: 'A mountain can have a peak.', a: 'True', e: 'The peak is the top of a mountain.', ar: 'الجبل يمكن أن يكون له قمة.' },
  { sec: 'D', lesson: 1, s: 'Sand dunes are hills of sand made by the wind.', a: 'True', e: 'The wind makes sand dunes.', ar: 'الكثبان الرملية تلال من الرمل تصنعها الرياح.' },
  { sec: 'D', lesson: 1, s: 'Trees grow easily in the freezing cold of Antarctica.', a: 'False', e: 'It is too cold for trees to grow easily.', ar: 'الأشجار تنمو بسهولة في البرد القارس للقارة القطبية الجنوبية.' },
  { sec: 'D', lesson: 1, s: 'Penguins have thick feathers to help keep them warm.', a: 'True', e: 'Thick feathers keep penguins warm.', ar: 'للبطاريق ريش سميك يساعدها على البقاء دافئة.' }
].map((q, id) => {
  q.id = id;
  if (q.sec === 'A') q.sheetOrder = true;                       // exam keeps the a-b-c order of the sheet
  if (q.sec === 'B') { q.e = q.s.replace('___', q.a); q.bank = true; }   // practice shows 4 words, exam the whole box
  if (q.sec === 'C') { q.s = 'Find the picture: ' + q.a; q.ar = 'اختر صورة: ' + AR[q.a.toLowerCase()]; q.opts = PICS; q.pics = true; q.few = 4; }
  if (q.sec === 'D') { q.opts = TF; q.fixed = true; }
  return q;
});

/* Sorting games – every item comes from the sheet's facts */
const SORTS = [
  {
    id: 'desert', icon: '🌡️', en: 'Hot or Cold desert?', ar: 'صحراء حارة أم باردة؟',
    bins: [{ k: 'hot', label: '☀️ Hot desert', ar: 'صحراء حارة' }, { k: 'cold', label: '❄️ Cold desert', ar: 'صحراء باردة' }],
    items: [['🐪 Camel', 'hot'], ['🏜️ Sand dunes', 'hot'], ['🌴 Oasis', 'hot'],
            ['🐧 Penguin', 'cold'], ['🧊 Ice', 'cold'], ['🌨️ Snow', 'cold'], ['🗺️ Antarctica', 'cold']]
  },
  {
    id: 'kind', icon: '💝', en: 'Kind or Not kind?', ar: 'تصرف لطيف أم غير لطيف؟',
    bins: [{ k: 'yes', label: '👍 Kind', ar: 'لطيف' }, { k: 'no', label: '👎 Not kind', ar: 'غير لطيف' }],
    items: [['Share an eraser', 'yes'], ['Take turns', 'yes'], ['A friendly smile', 'yes'],
            ['Share food with neighbors', 'yes'], ['Share gifts in Eid', 'yes'],
            ['Push others when playing', 'no'], ['Keep all toys to ourselves', 'no'],
            ['Be unkind to neighbors', 'no'], ['Ignore a friend who needs help', 'no']]
  }
];

/* Pictures for word cards and games */
const PIC_LABEL = {};
const PIC_HELP = {};   // no helper pictures needed here
const WORD_PICS = Object.fromEntries(PICS.map(p => [p, p]));
const MEMORY = PICS.map(p => [{ img: p }, { text: p }]);
const MATCH_SETS = [{ id: 'match', icon: '🔗', en: 'Word → Picture', ar: 'وصّل الكلمة بالصورة', pairs: PICS.map(p => [{ text: p }, { img: p }]) }];
const CYCLES = null;
