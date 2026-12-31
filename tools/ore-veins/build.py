"""Собирает config/paxi/datapacks/mcpack-ore-veins.zip. Крутить числа здесь."""
import json, os, zipfile

OUT = os.path.join(os.path.dirname(__file__), '../../config/paxi/datapacks/mcpack-ore-veins.zip')
files = {}

def ore(name, block, size, air=0.0, ns='minecraft'):
    t = lambda tag, b: {'target': {'predicate_type': 'minecraft:tag_match', 'tag': f'minecraft:{tag}_ore_replaceables'}, 'state': {'Name': b}}
    files[f'data/mcpack/worldgen/configured_feature/{name}.json'] = {
        'type': 'minecraft:ore',
        'config': {'size': size, 'discard_chance_on_air_exposure': air,
                   'targets': [t('stone', f'{ns}:{block}'), t('deepslate', f'{ns}:deepslate_{block}')]}}
    return f'mcpack:{name}'

def count(n):
    base, frac = int(n), round((n - int(n)) * 100)
    if not frac:
        c = base
    else:
        c = {'type': 'minecraft:weighted_list', 'distribution': [{'data': base, 'weight': 100 - frac}, {'data': base + 1, 'weight': frac}]}
    return {'type': 'minecraft:count', 'count': c}

def y(v):
    return v if isinstance(v, dict) else {'absolute': v}

def place(pid, feature, n, lo, hi, shape='uniform', extra=None, first=None):
    ns, path = pid.split(':')
    files[f'data/{ns}/worldgen/placed_feature/{path}.json'] = {
        'feature': feature,
        'placement': [first or count(n), {'type': 'minecraft:in_square'},
                      {'type': 'minecraft:height_range', 'height': {'type': f'minecraft:{shape}', 'min_inclusive': y(lo), 'max_inclusive': y(hi)}},
                      extra or {'type': 'minecraft:biome'}]}

exec(open(os.path.join(os.path.dirname(__file__), 'numbers.py'), encoding='utf-8').read())

files['pack.mcmeta'] = {'pack': {'pack_format': 48, 'description': 'mc-pack: крупные рудные жилы'}}
with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED) as z:
    for n in sorted(files):
        i = zipfile.ZipInfo(n, (2026, 12, 31, 0, 0, 0)); i.compress_type = zipfile.ZIP_DEFLATED
        z.writestr(i, json.dumps(files[n], ensure_ascii=False, indent=1))
print(len(files), 'файлов')
