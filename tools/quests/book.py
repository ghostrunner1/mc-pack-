#!/usr/bin/env python3
"""Книга квестов FTB Quests: python3 tools/quests/book.py → config/ftbquests/quests и записи в tools/spec.json.
Тексты и дерево — здесь, файлы .snbt руками не править. id считаются из ключа: ключ не менять, иначе слетит прогресс."""
import hashlib, json, os, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = 'config/ftbquests/quests'
LANG = {}

def hid(key):
    return '%016X' % (int(hashlib.sha256(key.encode()).hexdigest()[:16], 16) & 0x7FFFFFFFFFFFFFFF | 0x1000000000000000)

class Raw(str): pass

def snbt(v, d=0):
    t, n = '\t' * d, '\t' * (d + 1)
    if isinstance(v, Raw): return str(v)
    if isinstance(v, bool): return 'true' if v else 'false'
    if isinstance(v, int): return str(v)
    if isinstance(v, float): return '%sd' % v
    if isinstance(v, str): return json.dumps(v, ensure_ascii=False)
    if isinstance(v, list): return '[]' if not v else '[\n' + ''.join(n + snbt(x, d + 1) + '\n' for x in v) + t + ']'
    return '{ }' if not v else '{\n' + ''.join('%s%s: %s\n' % (n, k if k.isidentifier() else json.dumps(k), snbt(x, d + 1)) for k, x in v.items()) + t + '}'

def stack(item):
    """'мод:предмет', 'ammo:калибр' или 'gun:модель'; чужой ганпак — 'gun:cyber_armorer/ajax'"""
    ns = lambda s: s.replace('/', ':') if '/' in s else 'tacz:' + s
    if item.startswith('ammo:'):
        return {'id': 'tacz:ammo', 'count': 1, 'components': {'minecraft:custom_data': {'AmmoId': ns(item[5:])}}}
    if item.startswith('bench:'):
        a, b = item[6:].split('/')
        return {'id': 'tacz:workbench_' + a, 'count': 1, 'components': {'minecraft:custom_data': {'BlockId': 'tacz:' + b}}}
    if item.startswith('gun:'):
        return {'id': 'tacz:modern_kinetic_gun', 'count': 1, 'components': {'minecraft:custom_data': {'GunId': ns(item[4:]), 'GunFireMode': 'SEMI', 'GunCurrentAmmoCount': 0}}}
    return {'id': item, 'count': 1}

# --- задачи и награды ---
def item(i, n=1): return ('item', i, n)
def adv(name, title, icon): return ('adv', name, title, icon)   # достижение mcpack:quest/<name>, выдаёт kubejs/server_scripts/quests.js
def kill(e, n, title, icon): return ('kill', e, n, title, icon)
def check(): return ('check',)
def give(i, n=1): return ('item', i, n)
def xp(n): return ('xp', n)
SPUR = {8: 'numismatics:bevel', 16: 'numismatics:sprocket', 64: 'numismatics:cog'}
def money(n):
    out = []
    for v in (64, 16, 8):
        if n // v: out.append(give(SPUR[v], n // v)); n %= v
    return out

def task(qkey, i, t):
    k = hid('%s/task%d' % (qkey, i)); r = {'id': k}
    if t[0] == 'item':
        r.update(type='item', item=stack(t[1]))
        if t[2] > 1: r['count'] = Raw('%dL' % t[2])
    elif t[0] == 'adv':
        r.update(type='advancement', advancement='mcpack:quest/' + t[1], criterion='', icon=stack(t[3])); LANG['task.%s.title' % k] = t[2]
    elif t[0] == 'kill':
        r.update(type='kill', entity=t[1], value=Raw('%dL' % t[2]), icon=stack(t[4])); LANG['task.%s.title' % k] = t[3]
    else: r['type'] = 'checkmark'; LANG['task.%s.title' % k] = 'Понятно'
    return r

def reward(qkey, i, t):
    k = hid('%s/reward%d' % (qkey, i))
    if t[0] == 'xp': return {'id': k, 'type': 'xp', 'xp': t[1]}
    r = {'id': k, 'type': 'item', 'item': stack(t[1])}
    if t[2] > 1: r['count'] = t[2]
    return r

def quest(key, x, y, icon, title, sub, text, tasks, rewards=(), deps=(), shape='', size=0.0, optional=False):
    q = {'id': hid(key), 'x': float(x), 'y': float(y), 'icon': stack(icon)}
    if shape: q['shape'] = shape
    if size: q['size'] = float(size)
    if deps: q['dependencies'] = [hid(d) for d in deps]
    if optional: q['optional'] = True
    q['tasks'] = [task(key, i, t) for i, t in enumerate(tasks)]
    if rewards: q['rewards'] = [reward(key, i, t) for i, t in enumerate(rewards)]
    LANG['quest.%s.title' % q['id']] = title
    if sub: LANG['quest.%s.quest_subtitle' % q['id']] = sub
    LANG['quest.%s.quest_desc' % q['id']] = [p for i, line in enumerate(text) for p in (([''] if i else []) + [line])]
    return q

def link(key, to, x, y, size=1.0):
    return {'id': hid(key), 'linked_quest': hid(to), 'x': float(x), 'y': float(y), 'shape': 'diamond', 'size': size}

GROUPS = [('g_progress', 'Прогресс'), ('g_war', 'Война')]

import sys; sys.modules.setdefault("book", sys.modules[__name__])
from chapters import CHAPTERS  # noqa: E402

def main():
    base = os.path.join(ROOT, OUT); shutil.rmtree(base, ignore_errors=True); os.makedirs(base + '/chapters'); os.makedirs(base + '/lang')
    def write(p, v): open(os.path.join(base, p), 'w', encoding='utf-8').write(snbt(v) + '\n')
    LANG['file.0000000000000001.title'] = 'Create Aeronautics'
    write('data.snbt', {
        'version': 13, 'default_reward_team': False, 'default_consume_items': False, 'default_autoclaim_rewards': 'disabled',
        'default_quest_shape': 'circle', 'default_quest_disable_jei': False, 'emergency_items_cooldown': 300, 'drop_loot_crates': False,
        'disable_gui': False, 'grid_scale': 0.5, 'pause_game': False, 'lock_message': '', 'progression_mode': 'flexible', 'detection_delay': 20,
        'show_lock_icons': False, 'drop_book_on_death': False, 'hide_excluded_quests': False, 'fallback_locale': 'ru_ru', 'verify_on_load': False})
    write('chapter_groups.snbt', {'chapter_groups': [{'id': hid(k)} for k, _ in GROUPS]})
    for k, t in GROUPS: LANG['chapter_group.%s.title' % hid(k)] = t
    keys = set()
    for order, c in enumerate(CHAPTERS):
        LANG['chapter.%s.title' % hid(c['key'])] = c['title']; LANG['chapter.%s.chapter_subtitle' % hid(c['key'])] = [c['sub']]
        write('chapters/%s.snbt' % c['key'], {
            'id': hid(c['key']), 'group': hid(c['group']), 'order_index': order, 'filename': c['key'], 'icon': stack(c['icon']), 'default_quest_shape': '',
            'default_hide_dependency_lines': False, 'autofocus_id': hid(c['focus']), 'quest_links': c.get('links', []), 'quests': c['quests']})
        keys |= {q['id'] for q in c['quests']}
    for c in CHAPTERS:
        for q in c['quests']:
            assert set(q.get('dependencies', [])) <= keys, 'нет зависимости у ' + LANG['quest.%s.title' % q['id']]
    write('lang/ru_ru.snbt', dict(sorted(LANG.items())))
    spec = os.path.join(ROOT, 'tools/spec.json'); s = json.load(open(spec, encoding='utf-8'))
    s['entries'] = [e for e in s['entries'] if not e['path'].startswith(OUT)]
    for d, _, fs in sorted(os.walk(base)):
        for f in sorted(fs):
            p = os.path.relpath(os.path.join(d, f), ROOT); s['entries'].append({'path': p, 'local': 'repo:' + p, 'side': 'both'})
    open(spec, 'w', encoding='utf-8').write(json.dumps(s, ensure_ascii=False, indent=1))
    print('глав', len(CHAPTERS), 'квестов', len(keys))

if __name__ == '__main__':

    main()
