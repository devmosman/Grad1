const LESSONS=[['🌱','Living things','الكائنات الحية'],['🌍','Environments','البيئات'],['🌻','Plant life cycle','دورة حياة النبات'],['🐣','Animal life cycle','دورة حياة الحيوان'],['🐾','Parents and young','الآباء والصغار']].map(([icon,en,ar])=>({icon,en,ar,week:'Science'}));
const SECTIONS={A:{en:'Choose',ar:'اختر',icon:'🔤'},D:{en:'True / False',ar:'صح أو خطأ',icon:'✅'},E:{en:'Environments',ar:'البيئات',icon:'🌍'},L:{en:'Life cycles',ar:'دورات الحياة',icon:'🌱'},P:{en:'Compare',ar:'قارن',icon:'🔎'},M:{en:'Animal families',ar:'صغار الحيوانات',icon:'🐾'},N:{en:'Needs and living things',ar:'الكائنات واحتياجاتها',icon:'💧'},F:{en:'Fill in',ar:'أكمل',icon:'✏️'}};
const PICS=[], BANK=[], TF=['True','False'];
const WORDS=[
[0,'Living things','الكائنات الحية','Living things grow and change.','🌱'],[0,'Nonliving things','غير الحية','A book is not alive.','📚'],[0,'Food','غذاء','Living things need food.','🍎'],[0,'Water','ماء','Living things need water.','💧'],[0,'Air','هواء','Living things need air.','💨'],[0,'Shelter','مأوى','A place to stay safe.','🏠'],
[1,'Environment','بيئة','Everything around a living thing.','🌍'],[1,'Forest','غابة','An environment with many trees.','🌲'],[1,'Meadow','مرج','An environment with lots of grasses.','🌾'],[1,'Desert','صحراء','An environment with sand and hard soil.','🏜️'],[1,'Wetland','أرض رطبة','Water covers the soil.','🐸'],[1,'Ocean','محيط','Deep salt water.','🌊'],
[2,'Seed','بذرة','A plant begins as a seed.','🫘'],[2,'Young plant','نبات صغير','A seed grows into a young plant.','🌱'],[2,'Adult plant','نبات بالغ','A grown plant.','🌻'],[2,'Stem','ساق','A plant part.','🌿'],[2,'Leaves','أوراق','Plant parts.','🍃'],
[3,'Life cycle','دورة الحياة','Living things grow and change.','🔄'],[3,'Egg','بيضة','A chicken begins as an egg.','🥚'],[3,'Chick','كتكوت','A young chicken.','🐥'],[3,'Adult chicken','دجاجة بالغة','A grown chicken.','🐔'],
[4,'Offspring','صغار','The young of a parent.','🐾'],[4,'Parent','أب أو أم','An adult animal.','🐕'],[4,'Fur','فراء','Prairie dogs have fur.','🐾'],[4,'Kit','صغير الأرنب','A young rabbit.','🐇'],[4,'Lamb','حمل','A young sheep.','🐑'],[4,'Calf','عجل','A young cow.','🐄'],[4,'Duckling','فرخ البط','A young duck.','🦆'],[4,'Poult','فرخ الديك الرومي','A young turkey.','🦃'],[4,'Smaller','أصغر','Young animals are smaller than their parents.','🐾']];
const AR=Object.fromEntries(WORDS.map(w=>[w[1].toLowerCase(),w[2]]));
Object.assign(AR,{true:'صح',false:'خطأ',same:'نفس',more:'أكثر',sizes:'الأحجام',alike:'متشابهتان',different:'مختلفتان',
  salt:'مالح',fresh:'عذب',spring:'ينبوع',rock:'صخرة',book:'كتاب',books:'كتب',toys:'ألعاب',boy:'ولد',pencil:'قلم رصاص',scissors:'مقص',
  'it is taller':'أطول','it is smaller':'أصغر','it is bigger':'أكبر',fruit:'ثمرة',fish:'سمكة',bird:'طائر',ball:'كرة',
  'small plant':'نبات صغير','flowering plant':'نبات مزهر','prairie dogs':'كلاب البراري','frog and tadpole':'ضفدع وشرغوف',
  yes:'نعم',no:'لا',living:'حي',nonliving:'غير حي'});

/* q(section, lesson, sentence, answer, options, explanation, arabic, extra)
   extra.scene = pictures shown above the question, extra.art = picture for each option (drawn by science-visual.js) */
const QUESTIONS=[];
function q(sec,lesson,s,a,opts,e,ar='',extra={}){QUESTIONS.push({id:QUESTIONS.length+1,sec,lesson,s,a,opts,e,ar,...extra});}

// I – Choose the correct answer
q('A',1,'You can find sand and hard soil in the ___ environment.','desert',['desert','ocean','wetland'],'Deserts have sand and hard soil.','يمكنك أن تجد الرمل والتربة الصلبة في بيئة ___.');
q('A',1,'An ___ is everything around a living thing.','environment',['environment','rock','book'],'Everything around a living thing is its environment.','___ هي كل ما يحيط بالكائن الحي.');
q('A',0,'Which is a living thing?','👦 Boy',['👦 Boy','✏️ Pencil','✂️ Scissors'],'People are living things.','أيٌّ من هذه كائن حي؟');
q('A',1,'___ covers the soil in a wetland.','Water',['Books','Toys','Water'],'Water covers wetland soil.','___ يغطي التربة في الأرض الرطبة.');
q('A',1,'The ocean contains ___ water.','salt',['fresh','salt','spring'],'Ocean water is salty.','المحيط يحتوي على ماء ___.');
q('A',1,'Where is lots of deep salt water?','ocean',['desert','ocean','meadow'],'The ocean has deep salt water.','أين يوجد الكثير من الماء المالح العميق؟');
q('A',1,'Where can you find lots of grasses?','meadow',['desert','ocean','meadow'],'Meadows have lots of grasses.','أين تجد الكثير من الأعشاب؟');
q('A',4,'How is a young dog different from its parent?','It is smaller',['It is taller','It is smaller','It is bigger'],'Young dogs are smaller.','كيف يختلف الكلب الصغير عن والده؟');
q('A',2,'What comes after a seed?','young plant',['young plant','adult plant','fruit'],'A seed grows into a young plant.','ماذا يأتي بعد البذرة؟');
q('A',1,'Which animal lives in the ocean?','🐠 Fish',['🐠 Fish','🐦 Bird','⚾ Ball'],'Fish live in the ocean.','أي حيوان يعيش في المحيط؟');

// II – True / False
[
[4,'Young animals are bigger than their parents.',false,'Young animals are smaller.','صغار الحيوانات أكبر من آبائها.'],
[0,'Only animals are living things.',false,'Plants and people are living things too.','الحيوانات فقط هي الكائنات الحية.'],
[0,'Living things need food, water, and air to live.',true,'These are basic needs.','الكائنات الحية تحتاج إلى الغذاء والماء والهواء لتعيش.'],
[3,'The life cycle of a chicken begins with an egg.',true,'A chick hatches from an egg.','دورة حياة الدجاجة تبدأ ببيضة.'],
[2,'A watermelon plant begins as a seed.',true,'It grows from a seed.','نبات البطيخ يبدأ كبذرة.'],
[0,'All living things have life cycles.',true,'Living things grow and change.','كل الكائنات الحية لها دورات حياة.'],
[0,'All living things grow and change.',true,'Growth is part of life.','كل الكائنات الحية تنمو وتتغير.'],
[4,'Parents are newborn animals.',false,'Parents are adult animals.','الآباء حيوانات حديثة الولادة.'],
[1,'Wetland is very deep.',false,'The ocean is very deep.','الأرض الرطبة عميقة جدًا.'],
[0,'Plant and animal parts are important for us.',true,'Plant and animal parts are important.','أجزاء النبات والحيوان مهمة لنا.']
].forEach(([l,s,t,e,ar])=>q('D',l,s,t?'True':'False',TF,e,ar));

// III – Name the environment (picture above the question)
const ENVS=['Forest','Meadow','Desert','Wetland','Ocean'];
ENVS.forEach(n=>q('E',1,'Name the environment.',n,ENVS,n+' is the environment.','ما اسم هذه البيئة؟',{scene:[n]}));

// IV + V – Life cycles
const CYCLES=[['Plant',2,['🫘 Seed','🌱 Young plant','🌻 Adult plant'],'النبات'],['Tapir',3,['Newborn tapir','Young tapir','Adult tapir'],'التابير'],['Chicken',3,['🥚 Egg','🐥 Chick','🐔 Adult chicken'],'الدجاجة']];
const TAPIR_ART={'Newborn tapir':'baby:Tapir','Young tapir':'tapir-young','Adult tapir':'adult:Tapir'};
CYCLES.forEach(([n,l,steps,arName])=>steps.forEach((a,i)=>q('L',l,n+' life cycle: stage '+(i+1)+'?',a,steps,steps.join(' → '),'دورة حياة '+arName+': المرحلة '+(i+1)+'؟',n==='Tapir'?{art:TAPIR_ART}:{})));

// VI – Compare and contrast (the two plants are shown above the question)
const PARTS_AR=['الساق','الأوراق','الشكل','الحجم','عدد الأوراق','عدد الثمار'];
['Stems','Leaves','Shape','Size','Number of leaves','Number of fruits'].forEach((s,i)=>q('P',2,'Look at the two plants. '+s+': alike or different?',i<3?'Alike':'Different',['Alike','Different'],i<3?'They are alike in '+s.toLowerCase()+'.':'They differ in '+s.toLowerCase()+'.','انظر إلى النبتتين. '+PARTS_AR[i]+': متشابهتان أم مختلفتان؟',{scene:['Young','Adult']}));
const PLANT_ART={'Parent plant':'Flower','Young plant':'Young'};
q('P',2,'Which is the young plant?','Young plant',['Parent plant','Young plant'],'The young plant is smaller.','أيهما النبات الصغير؟',{art:PLANT_ART});
q('P',2,'Which is the parent plant?','Parent plant',['Parent plant','Young plant'],'The parent plant is grown.','أيهما النبات الأم؟',{art:PLANT_ART});
q('P',4,'Which pair has the same body parts?','Prairie dogs',['Prairie dogs','Frog and tadpole'],'Prairie dogs have the same body parts.','أي زوج له نفس أجزاء الجسم؟');

// Circle the offspring (pictures) + match parent and young
[['Giraffe','الزرافة'],['Kangaroo','الكنغر'],['Tapir','التابير']].forEach(([n,ar])=>q('M',4,'Which one is the offspring?','Young '+n,['Adult '+n,'Young '+n],'Offspring means the young. It is smaller.','أيهما صغير '+ar+'؟',{art:{['Adult '+n]:'adult:'+n,['Young '+n]:'baby:'+n}}));
const PAIRS=[['🐇 Rabbit','Kit','الأرنب'],['🐑 Sheep','Lamb','الخروف'],['🐄 Cow','Calf','البقرة'],['🦆 Duck','Duckling','البطة'],['🦃 Turkey','Poult','الديك الرومي']];
PAIRS.forEach(([n,a,ar])=>q('M',4,'What is the young of '+n+'?',a,PAIRS.map(p=>p[1]),n+' → '+a,'ما اسم صغير '+ar+'؟'));

// IX – Needs of living things, X – Living things
[['📺 TV',0,'التلفاز'],['💧 Water',1,'الماء'],['📚 Books',0,'الكتب'],['🍎 Food',1,'الغذاء'],['💨 Air',1,'الهواء'],['🎒 Bag',0,'الحقيبة'],['🏠 Shelter',1,'المأوى']].forEach(([n,t,ar])=>q('N',0,'Do living things need '+n+' to live?',t?'Yes':'No',['Yes','No'],t?'Living things need it to live.':'Living things can live without it.','هل تحتاج الكائنات الحية إلى '+ar+' لتعيش؟'));
[['🐠 Fish',1,'السمكة'],['📚 Book',0,'الكتاب'],['🐕 Dog',1,'الكلب'],['🐍 Snake',1,'الثعبان'],['👦 Boy',1,'الولد'],['🪑 Chair',0,'الكرسي'],['🌸 Flower',1,'الزهرة'],['⚾ Ball',0,'الكرة']].forEach(([n,t,ar])=>q('N',0,'Is a '+n+' a living thing?',t?'Living':'Nonliving',['Living','Nonliving'],t?'It grows and changes.':'It is not alive.','هل '+ar+' كائن حي؟'));

// VII – Complete with the words from the box
const FILL_WORDS=['same','smaller','more','fur','sizes'];
[['Cats and their young have the ___ body parts.',4,'القطط وصغارها لها ___ أجزاء الجسم.'],['Young animals are ___ than their parents.',4,'صغار الحيوانات ___ من آبائها.'],['Parent plants have ___ leaves.',2,'النباتات الأم لها أوراق ___.'],['All prairie dogs have ___.',4,'كل كلاب البراري لها ___.'],['A young plant and a parent plant are different in ___.',2,'النبات الصغير والنبات الأم مختلفان في ___.']].forEach(([s,l,ar],i)=>q('F',l,s,FILL_WORDS[i],FILL_WORDS,s.replace('___',FILL_WORDS[i]),ar));
const SORTS=[{id:'living',icon:'🌱',en:'Living or nonliving',ar:'حي أم غير حي',bins:[{k:'y',label:'Living',ar:'حي'},{k:'n',label:'Nonliving',ar:'غير حي'}],items:[['🐠 Fish','y'],['📚 Book','n'],['🐕 Dog','y'],['🐍 Snake','y'],['👦 Boy','y'],['🪑 Chair','n'],['🌸 Flower','y'],['⚾ Ball','n']]},{id:'needs',icon:'💧',en:'Basic needs',ar:'الاحتياجات',bins:[{k:'y',label:'Need',ar:'احتياج'},{k:'n',label:'Not a need',ar:'ليس احتياجاً'}],items:[['💧 Water','y'],['🍎 Food','y'],['💨 Air','y'],['🏠 Shelter','y'],['📺 TV','n'],['📚 Books','n'],['🎒 Bag','n']]}];