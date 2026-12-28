"""Read the school's marked choices, including the misprint in Q78."""
import json
from pathlib import Path
import re
import sys

import fitz

ROOT = Path(__file__).resolve().parents[1]

# Six image-only answers transcribed from the marked paper, pages 8, 13 and 14.
VISUAL = {
    56: '△',
    89: '8+4=12, 4+8=12, 12-8=4, 12-4=8',
    90: '6+5=11, 5+6=11, 11-6=5, 11-5=6',
    91: '8+2=10, 2+8=10, 10-8=2, 10-2=8',
    92: '9+3=12, 3+9=12, 12-9=3, 12-3=9',
    101: '▯',
}


def read_key(doc):
    assert len(doc) == 20
    answers = {}
    for page in list(doc)[1:]:
        # Later pages store the number labels after the answers in the PDF stream.
        numbers, marks = [], []
        for block in page.get_text('dict', flags=0)['blocks']:
            for line in block.get('lines', []):
                for span in line['spans']:
                    text = span['text'].strip()
                    if text.isdigit():
                        numbers.append(int(text))
                    match = re.fullmatch(r'[ab]\.\s+(\d+|True|False)', text)
                    if match and span['color'] == 0x0b2340:
                        marks.append(match[1])
        start = 1 + (page.number - 1) * 8
        assert numbers == list(range(start, min(start + 8, 151)))
        choices = [n for n in numbers if n not in VISUAL]
        answers.update(zip(choices, marks, strict=True))
    assert len(answers) == 144
    answers.update(VISUAL)
    return [answers[n] for n in range(1, 151)]


if __name__ == '__main__':
    with fitz.open(sys.argv[1]) as doc:
        key = read_key(doc)
    assert key == json.loads((ROOT / 'tests/math-key.json').read_text())
    questions = json.loads((ROOT / 'math.json').read_text())['questions']
    assert len(questions) == len(key)
    differences = [(q['number'], mark, q['answer']) for q, mark in zip(questions, key)
                   if q['answer'] != mark]
    assert differences == [(78, '15', '14')], differences
    print('144 marked choices and 6 visual answers verified. Only Q78 differs (9 + 5 = 14).')
