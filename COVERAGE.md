# Source coverage · first term 2026/2027

Science (55) and Citizenship (46) retain their original data and 69 files under img/. The three additional sources have 312 records. Across all subjects there are 413 source activities and 47 lesson groups.

| PDF | Pages inspected | Manifest | Activities | Unique WebP |
|---|---:|---|---:|---:|
| G 1 final math .pdf | 20 | math.json | 150 | 150 |
| G 1 Final English .pdf | 16 | english.json | 110 | 37 |
| G1 final arabic.pdf | 3 | arabic.json | 52 | 0 |

Each v1 manifest records subject, stable ID, physical PDF page, lesson, source number within the printed sequence or exercise group, text, options, answer, explanation, asset and ambiguity. Unnumbered writing items use appearance order. Punctuation, spacing, dotted blanks and equations are normalized for display. Each original math image is retained alongside its transcription. PDF text was extracted with PyMuPDF and all pages inspected visually. Embedded images were sorted by page position, using the visible overlay for covered answers in math. Logos, page counters, decorations and covers were excluded. Assets were deduplicated by pixel hash and saved as lossless WebP. No complete PDFs or student fields are included.

## Science

The 17 slides in `Grade 1 Science Revision for Quiz 2_261228_170258.pdf` were compared visually with the existing bank. Slides 2–6 cover 10 choices and 10 true/false statements. Slides 7–9 cover five environments, three plant stages, one plant sequence and two animal sequences. Slides 10–13 cover nine comparisons, three offspring targets and five animal matches. Slides 14–16 cover two multiple-selection tasks and five blanks. The cover and closing slide contain no questions. All 55 activities are represented. Slide 16 repeats the numeral VII. The app keeps that exercise as XI. No new copy of the bank or images is needed.

## Version 14 source audit

The five PDFs in the latest bundle matched earlier copies on all 63 pages at 144 dpi and in extracted text. See the [file mapping and test results](V14-REVIEW-AR.md). The 413 activities, IDs and school answer fixtures are unchanged. Where a prompt has been clarified, the original stays in `text` and the learner sees `corrected`.

## Mathematics

The original images for 60, 78, 101 and 114 are kept in the parent notes. Practice, exams and worksheets now use an extended number line for 60, a corrected ten-frame for 78 and corrected equations for 101 and 114. Bilingual walkthroughs cover all 150 questions and generated arithmetic in all 20 lessons.


`G1 math answers.pdf` contains 144 machine-readable marked choices and six image answers. The two shapes (56, 101) and four completed fact-family houses (89–92) were transcribed visually. [The school key](tests/math-key.json) retains the actual mark of 15 for question 78. The sole discrepancy among 150 answers is intentional and tested.


Each group through 4.1 has eight questions in order from 1 to 88 (2.1–2.7, 3.1, 3.4, 3.5, 4.1). Then 4.4 covers 89–94, 4.5 covers 95–102, 4.6 **Continue to Use Addition to Subtract** covers 103–110. Chapter 5 covers 111–118, 119–126, 127–132, 133–140, 141–146 and 147–150. Houses 89–92 require all four facts in any row order.

- 60. The printed line stops at 15. The lab continues to 20. 8 + 8 = 16.
- 78. The picture shows 15 and the choices are 2 and 15. The first expression is 9 + 5, so the corrected question uses 10 + 4 and accepts 14. The source image, transcription and printed choices are retained.
- 101. The upper drawing uses a dash where equality is intended. The lower addition points to the upright rectangle.
- 114. The equals sign before 12 is missing. 7 + 5 = 12.

## English

Vocabulary A1 now describes a hare without equating it with a rabbit. Vocabulary B4 includes the article before burger. The eleven verb questions use sentence contexts while preserving the school choices and scoring. The parent key includes the original wording.

Vocabulary A/B 8 each, Phonics A/B 15 each, Colors in Nature, Animals on the Farm and Sounds Around Us 5 each, regular plurals 12, common/proper nouns 10, irregular plurals 10, verbs 11, three picture prompts and three copy sentences. The 37 images cover 16 vocabulary items, 15 missing-letter items, three passages and three scenes.

The 16 pages of `1g eng exam question .pdf` matched the earlier paper in text and rendered pixels. All 37 school pictures matched decoded pixels on their source pages. The marked copy `1g eng exam.pdf` supplies the independent test fixture in `tests/english-key.json`. Extra answer spans are grouped in school order. The last verb item has two marks, **read** and **run**, counted as one question. The six responses marked “Answers will vary” are for adult review.

Phonics B12 now uses **sing**, while Phonics A6 keeps **sang**. Phonics B15 uses **with**. The first vocabulary prompt expects hare among the choices, although rabbits and hares are different animals. B4 omits the article before burger. The source records preserve those notes. The school exam uses original choice order and asks for a typed letter on the 15 missing-letter items.

## العربية

يطلب البند 13 في الاختيار تحديد كلمة تنتهي بحرف الهاء. وعند قبول ترتيب بديل في الجملتين 3 و6، يطابق ترقيم الكلمات ترتيب الطفل الصحيح.

أكمل النشيد ١٠، اختر الإجابة الصحيحة ١٤، صواب أم خطأ ١٧، التحليل الصوتي ٥، ترتيب الكلمات ٦. لا توجد صور تعليمية في هذه الورقة.

The marked paper `G1 arabic answers.pdf` resolves all six former review items. The [key](tests/arabic-key.json) retains the app's vowel marks. [Source verification](tests/arabic_source.py) checks 24 red choices, 17 shaded cells and 11 rows of red text. It compares base letters, preserves syllable boundaries, handles visual-order lam-alef and uses the spelling المرمى from the word tiles for sentence 4.

- Page 1, poem 5–6. المعطاء and نقاء. The unmarked paper printed صفاء. Its options remain in `printedOptions` and the scored choices use the marked revision.
- Page 2, true/false 2, 10 and 11. True, false, false. The attribution to فواز in item 10 is marked false.
- Page 3. The marked paper supplies four boxes for مَدْ / رَ / سَ / ةُ. Sentence answers 3 and 6 now start with the noun as in the key. Verb-first alternatives still score.

## Generated practice

Generated tasks use separate IDs with version, lesson index and seed in each subject's storage. Sessions draw up to ten distinct prompts or choice sets from lesson templates, vocabulary and reading passages. Finite lessons can yield fewer. A generated worksheet keeps the same set when the answer key is toggled. Validation exercises 100 seeds per lesson across 47 groups. This is a test sample, not a claim of 4,700 distinct questions.

## How the app uses these records

- 306 of the 312 imported activities are graded. Six English writing tasks remain for adult review. Including Science and Citizenship, 407 of 413 are graded.
- Fact-family houses 89–92 use four true facts. Arabic syllables and word order use selectable tiles.
- The school exam keeps answer order and saves graded answers locally. Writing stays temporary. The three reading illustrations can be enlarged and print once per passage.
- Parents can review skill accuracy and record three writing criteria per task. These checks never add points to an exam.

## Verification

See the [V13 Arabic implementation report](V13-IMPLEMENTATION-AR.md) and [test commands](README.md). Math arithmetic is checked independently. The English tests compare the engine with the separate marked key. Science and Citizenship use transcribed answer keys. The Arabic and math fixtures can be checked against the locally supplied school PDFs using the source scripts in the README.

[Subjects](docs/subjects.png) · [Math lab](docs/house.png) · [Reading](docs/reading.png) · [Arabic syllables](docs/syllables.png)
