"""Run against a local API with the current course. Guest calls never award account XP."""
import json
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen


def api(path='', submission=None):
    body = None if submission is None else json.dumps(submission).encode()
    req = Request('http://localhost:5028/api/learning' + path, data=body,
                  headers={'Content-Type': 'application/json'})
    with urlopen(req, timeout=10) as response:
        return json.load(response)


def check_lesson(lesson, version):
    path = '/lessons/' + lesson['id']
    public = api(path)
    assert public['version'] == version and public['theory'] == lesson['theory']
    assert public['questions'] == [
        {k: q[k] for k in ('id', 'prompt', 'options')} for q in lesson['questions']
    ]
    answers = {q['id']: q['correctOptionId'] for q in lesson['questions']}
    result = api(path + '/quiz', {'version': version, 'answers': answers})
    assert result['passed'] and result['awardedXp'] == 0
    assert all(f['correct'] and f['explanation'] for f in result['feedback'])
    first = lesson['questions'][0]
    answers[first['id']] = next(o['id'] for o in first['options'] if o['id'] != first['correctOptionId'])
    failed = api(path + '/quiz', {'version': version, 'answers': answers})
    assert not failed['passed'] and not failed['feedback'][0]['correct']
    try:
        api(path + '/quiz', {'version': version, 'answers': {}})
    except HTTPError as error:
        assert error.code == 400
    else:
        raise AssertionError('Accepted incomplete answers')


if __name__ == '__main__':
    course = json.loads((Path(__file__).resolve().parents[2] / 'curriculum/course.json').read_text())
    catalog = api()
    assert not catalog['signedIn'] and not catalog['completed'] and catalog['xp'] == 0
    assert len(catalog['modules']) == len(course['modules']) == 8
    for module, public_module in zip(course['modules'], catalog['modules']):
        assert module['title'] == public_module['title']
        assert len(module['lessons']) == len(public_module['lessons']) == 5
        for item, summary in zip(module['lessons'], public_module['lessons']):
            assert item['id'] == summary['id'] and item['title'] == summary['title']
            check_lesson(item, course['version'])
    print('All 40 lessons passed API checks.')
