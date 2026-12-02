"""Group the supplied word timings into 1-2 word captions (Ricks style) -> work/words.json"""
import json
d = json.load(open('Raw/script.json'))['words']; out = []; i = 0
SENT = {'In', 'A', 'At', 'So', 'But', 'The', "It's", 'And', 'Was', 'Tell', 'Then', 'Every', 'Nobody', 'You', 'There', 'Because', 'Exams', 'Imagine'}
while i < len(d):
    w = d[i]
    if i + 1 < len(d):
        n = d[i + 1]; txt = w['word'] + ' ' + n['word']; gap = n['start'] - w['end']
        short = len(w['word']) <= 3 or len(n['word']) <= 2
        if short and gap < 0.2 and len(txt) <= 12 and n['word'] not in SENT and n['word'][0].islower() or (short and n['word'] in ('15',) and gap < 0.2):
            out.append({'w': txt, 's': w['start'], 'e': n['end']}); i += 2; continue
    out.append({'w': w['word'], 's': w['start'], 'e': w['end']}); i += 1
json.dump(out, open('work/words.json', 'w')); print(len(out)); print(' | '.join(o['w'] for o in out))
