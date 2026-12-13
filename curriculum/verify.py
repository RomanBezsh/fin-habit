"""Запуск без -O. Числові контрольні приклади прив’язані до порядку уроків версії 1."""
import json
import re
from math import ceil
from pathlib import Path
from collections import Counter

if not __debug__:
    raise RuntimeError('Run without -O')
root = Path(__file__).parent
course = json.loads((root / 'course.json').read_text())
sources = json.loads((root / 'sources.json').read_text())
library = {s['id']: s for s in sources}
assert len(library) == len(sources)
assert all(s['url'].startswith('https://') and s['access'] and s['rights'] for s in sources)
# Кожен рядок містить результати практики та правильні числові відповіді на тест.
checks = [
    ([600-500], [None,300-250]),
    ([240-150], [None,650-400]),
    ([900,900+300+200], [700]),
    ([440-400,100*(440-400)/400], [100*(50-40)/40,200/50]),
    ([800+500-350,950-920], [1000-300-15]),
    ([120+80+50,500-250], [260-60,260+30]),
    ([1200/4,1200/4+500], [1800-300,1500/3]),
    ([12000-8400-1800], [9000-6500-900,1600/4]),
    ([950-700], [11,600-400,400+1800-600]),
    ([8500-7000-1000,10000-8500], [4500,4500-4000]),
    ([1300-900], [None,1000-450,450/3]),
    ([7500+1500,22500/9000], [6000+3000,18000/9000]),
    ([1200*.05,2800*.05,4000*.05], [2500*.04,1250*.04]),
    ([2700-2000], [800,1200-800]),
    ([2000*1.2,2000*1.1**2,2000*.1**2], [1000*1.05,1050*.05]),
    ([(6000-1000)/5], [3600-600,3000/3]),
    ([4100/6,ceil(4100/6),684*5,4100-684*5], [ceil(1001/3),1001-2*334]),
    ([2000/2,1500-1000,900-500], [800+600-1200,1200-800]),
    ([18000-10000,1600*4,8000-6400], [1500*4,7200-6000,ceil(7200/1500)]),
    ([3000/8000*100,4000-3000,8000-3000,5000/5], [4800/120,6000-4800,7200/6]),
    ([900-100,4000-800], [1300-150-50,6000-1100]),
    ([6*1000+180+6*30,6360-6000], [4*2100+100,8500-8000]),
    ([3150*3,3050*3+400,9550-9450], [2550*2+250,5350-2650*2]),
    ([500*.03,500*.01,15-5], [600*.04,600*(.04-.02)]),
    ([2400-1500], [3000-1800]),
    ([180+70,250-200,200-180], [350-320,320+150-350]),
    ([1500*.8+100,1300-1250], [1000*.7,700+90,790-760]),
    ([650+150,800-500], [450-100,380-350]),
    ([99+149+199,199*3], [120+180,180*6]),
    ([80*4,80*3,3/4*100], [150*4,4/5*100]),
    ([5000*.12,5000*.88], [4000*.15,4000*.85]),
    ([1000*.08], [2000*.06]),
    ([3000*.2,600/10000*100,10000-600], [8000/4,200/8000*100]),
    ([2000+20,2150-30,2120-2020,100/2020*100], [980+20,1080-30,50/1000*100]),
    ([10800/10000,1+.12,(1.08/1.12-1)*100], [(5500-5000)/50,5500/550,(5500/550-5000/500)*10]),
    ([], []), ([], []), ([], []),
    ([2000*.3], [1800-1000,1000+300]),
    ([850], [120+600])
]

def numbers(text):
    values = re.findall(r'−?\d+(?: \d{3})*(?:,\d+)?', text)
    return [round(float(v.replace(' ', '').replace(',', '.').replace('−', '-')), 2) for v in values]

lessons = []
ids = set()
answers = Counter()
prompts = set()
assert len(course['modules']) == 8
for i, module in enumerate(course['modules'], 1):
    assert module['id'] == f'M{i:02}' and module['order'] == i and len(module['lessons']) == 5
    for j, lesson in enumerate(module['lessons'], 1):
        assert lesson['id'] == module['id'] + f'L{j:02}' and lesson['order'] == j
        lessons.append(lesson)
assert len(lessons) == len(checks) == 40
count = 0
for l, (practice, test) in zip(lessons, checks):
    assert l['xp'] == 50 and 3 <= l['durationMinutes'] <= 5
    assert all(l[k] for k in ['title','objective','theory','examples','takeaways','sources'])
    assert l['practice']['task'] and l['practice']['solution'] and 'грн' in l['practice']['task']
    for s in l['sources']:
        assert all(library[s['id']][k] == v for k,v in s.items())
    assert 3 <= len(l['questions']) <= 5
    for expected in practice:
        assert round(expected,2) in numbers(l['practice']['solution']), (l['id'], expected)
        count += 1
    for n,q in enumerate(l['questions'],1):
        assert q['id'] == l['id'] + f'Q{n}' and q['id'] not in ids
        ids.add(q['id'])
        assert q['prompt'] not in prompts and q['explanation'].strip()
        prompts.add(q['prompt'])
        opts = {o['id']:o['text'] for o in q['options']}
        assert len(opts) == len(q['options']) == len(set(opts.values())) == 3 and all(opts.values())
        answer = opts[q['correctOptionId']]
        answers[q['correctOptionId']] += 1
        if n <= len(test) and test[n-1] is not None:
            assert numbers(answer) == [round(test[n-1],2)], (q['id'], answer)
            count += 1
print('Modules 8 | Lessons 40 | Questions',len(ids),'| XP',sum(l['xp'] for l in lessons))
print('Numerical checks',count,'| Sources',len(sources),'| Correct options',dict(answers))
