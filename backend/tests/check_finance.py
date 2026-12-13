"""CRUD integration checks. Use only with isolated test accounts in a disposable DB."""
import os
import requests

base = 'http://127.0.0.1:5789/api/finance'
owner = {'Authorization': 'Bearer ' + os.environ['TEST_OWNER_TOKEN']}
other = {'Authorization': 'Bearer ' + os.environ['TEST_OTHER_TOKEN']}


def call(method, path, body=None, headers=owner, status=200):
    response = requests.request(method, base + path, headers=headers, json=body, timeout=10)
    assert response.status_code == status, (method, path, response.status_code, response.text[:300])
    if status == 200:
        return response.json()


period = '?month=2026-01'
call('GET', period, headers={}, status=401)
call('GET', '?month=2026-13', status=400)
op = dict(type='expense', amount=12.34, date='2025-12-31', category='Кава', comment='тест')
goal = dict(title='Книги', saved=10, target=100, contribution=5)
for bad in [dict(amount=0), dict(amount=0.001), dict(date='2026-02-30'), dict(type='other'), dict(category=' ')]:
    call('POST', '/operations', op | bad, status=400)
call('POST', '/goals', goal | dict(saved=-1), status=400)
for kind, item in [('goals', goal), ('operations', op)]:
    url = '/' + kind
    key = call('POST', url, item)['id']
    path = url + '/' + key
    assert not call('GET', '?month=2025-12', headers=other)[kind]
    call('PUT', path, item, headers=other, status=404)
    call('DELETE', path, headers=other, status=404)
    data = call('GET', period)
    if kind == 'operations':
        assert not data[kind]
        assert data['trend'] == [dict(year=2025, month=12, income=0, expense=12.34)]
        item = op | dict(date='2026-01-01', type='income', amount=58.09)
    else:
        item = goal | dict(saved=100)
    call('PUT', path, item)
    assert call('GET', period)[kind] == [item | dict(id=key)]
    call('DELETE', path, status=204)
    assert not call('GET', period)[kind]
print('Finance CRUD, month boundary, cents and ownership checks passed')
