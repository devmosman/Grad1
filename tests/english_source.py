"""Optional source audit. Supply the original, unmarked and marked English PDFs in order."""
import difflib
import json
from pathlib import Path
import re
import sys

import fitz
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]


def lines(page):
    return [line.strip() for line in page.get_text().splitlines() if line.strip()]


def images(page):
    for ref, *_ in page.get_images():
        pix = fitz.Pixmap(page.parent, ref)
        if pix.n in (1, 3):
            yield Image.frombytes('L' if pix.n == 1 else 'RGB', (pix.width, pix.height), pix.samples).convert('RGB')


def verify(original, paper, marked):
    assert len(original) == len(paper) == len(marked) == 16
    rows = json.loads((ROOT / 'english.json').read_text())['questions']
    assets = {(q['page'], q['asset']) for q in rows if q['asset']}
    assert len(assets) == 37
    answers = []
    for number, (a, b, c) in enumerate(zip(original, paper, marked), 1):
        assert a.get_text() == b.get_text(), number
        assert a.get_pixmap().samples == b.get_pixmap().samples, number
        source = list(images(b))
        for n, path in assets:
            if n == number:
                with Image.open(ROOT / path) as stored:
                    assert any(stored.size == img.size and stored.convert('RGB').tobytes() == img.tobytes() for img in source), path
        answers.extend(re.sub(r'^[AB]\. ', '', line[2:]) for line in difflib.ndiff(lines(b), lines(c)) if line.startswith('+ '))
    assert len(answers) == 111 and answers[103:105] == ['read', 'run']
    answers[103:105] = [answers[103:105]]
    assert answers == json.loads((ROOT / 'tests/english-key.json').read_text())
    print('16 matching pages, 37 original images and 110 key entries verified')


if __name__ == '__main__':
    verify(*(fitz.open(path) for path in sys.argv[1:]))
