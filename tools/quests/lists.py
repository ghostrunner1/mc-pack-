"""Списки для квестов, собранные из самих скриптов сборки: пушки (weapons_items.js) и заклинания (magic.js)."""
import os, re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
AMMO = {  # калибр: модели TaCZ (из data/guns ганпака tacz_default_gun)
    '9 мм': 'glock_17 m9a4 b93r cz75 tec_9 hk_mp5a5 uzi',
    '.45 ACP': 'm1911 m1866 hk_mk23 p320 ump45 vector45',
    '.357': 'rhino357 deagle_golden',
    '.22': 'taurus943',
    '12 калибр': 'db_long db_short m1897 m870 m1014 spas_12 aa12',
    '8 мм Маузер': 'kar98',
    '.45-70': 'springfield1873',
    '.50 AE': 'deagle timeless50',
    '.30-06': 'lonetrail m700 hcar',
    '7.62×39': 'ak47 type_81 sks_tactical rpk',
    '5.45×39': 'ak74m ak12 qr_24',
    '5.56×45': 'm16a1 m16a4 aug g36k hk416d m4a1 mk18 scar_l urgi spr15hb m249',
    '4.6 мм': 'hk_mp7a1',
    '5.7×28': 'p90',
    '.308': 'fn_fal hk_g3 scar_h mk14 scar_mk20 fn_evolys minigun',
    '.300 BLK': 'mcx_spear_lt',
    '5.8 мм': 'qbz_191 qbz_95',
    '7.62×54': 'svd pkm',
    'граната 40 мм': 'm320',
    '.500': 'taurus500',
    '.338': 'ai_awp mrad',
    '.50 BMG': 'hm50b m107 m95',
    'ракета РПГ': 'rpg7',
}
CALIBER = {g: a for a, gs in AMMO.items() for g in gs.split()}
CLASSES = [('pistol', 'Пистолеты'), ('smg', 'Пистолеты-пулемёты'), ('shotgun', 'Дробовики'), ('rifle', 'Винтовки и автоматы'),
           ('sniper', 'Снайперские'), ('mg', 'Пулемёты'), ('launcher', 'Гранатомёты')]
TAIL = re.compile(r' (?:(?:Service|Assault|Battle|Sniper|Tactical|Trapdoor|Multi-purpose|Offensive|Grenade|Machine|Hand|GPMG|PDW|SMG|Rifle|rifle|Shotgun|Revolver|Pistol|Launcher|Gun|Cannon|Carbine|Antimaterial|DMR)(?: |$))+$')

def _read(p): return open(os.path.join(ROOT, p), encoding='utf-8').read()

GUNS = [(int(e), c, i, n.strip()) for e, c, i, n in re.findall(r"\[(\d), '(\w+)', '(\w+)', '([^']+)', '\w+'\]", _read('kubejs/startup_scripts/weapons_items.js'))]

FIX = {'taurus500': 'Taurus Raging Hunter', 'sks_tactical': 'SKS Tactical', 'ai_awp': 'AWM', 'timeless50': 'Timeless .50'}

def short(name):
    name = re.sub(r' ["“][^"”]+["”]', '', name)
    return re.sub(TAIL, '', name).replace(' .50 Cal', '').replace('.22 Modle 943', 'Taurus 943').replace('.30-06 ', '').replace('.357 Rhino', 'Rhino').replace(' Z-Type', '').strip()

def arsenal(epoch):
    """Строка на класс оружия, внутри модели сгруппированы по патрону."""
    out = []
    for c, title in CLASSES:
        by = {}
        for e, k, i, n in GUNS:
            if e == epoch and k == c: by.setdefault(CALIBER[i], []).append(FIX.get(i) or short(n))
        if by: out.append('&6%s:&r ' % title + '; '.join('%s &7(%s)&r' % (', '.join(v), a) for a, v in by.items()) + '.')
    return out

def count(epoch): return sum(1 for g in GUNS if g[0] == epoch)

SPELL_RU = {
    'magic_missile': ('Магический снаряд', 'основной выстрел'), 'gust': ('Порыв', 'отбрасывает врагов'), 'heal': ('Исцеление', 'лечит вас'),
    'summon_horse': ('Призыв лошади', 'транспорт'), 'firebolt': ('Огненный снаряд', 'выстрел с поджогом'), 'shield': ('Магический щит', 'ловит пули, пока цел'),
    'root': ('Оплетение', 'держит врага на месте'), 'ray_of_frost': ('Морозный луч', 'урон и заморозка'), 'oakskin': ('Дубовая кожа', 'снижает урон по вам'),
    'healing_circle': ('Исцеляющий круг', 'лечит всю команду'), 'fire_arrow': ('Огненная стрела', 'взрыв при попадании'), 'frost_step': ('Ледяная поступь', 'рывок вперёд'),
    'lightning_lance': ('Копьё молнии', 'сильный бросок'), 'acid_orb': ('Кислотный плевок', 'разъедает броню'), 'fortify': ('Укрепление', 'запас здоровья команде'),
    'chain_lightning': ('Цепная молния', 'бьёт по группе'), 'cleanse': ('Очищение', 'снимает вредные эффекты'), 'fireball': ('Огненный шар', 'большой взрыв')}
SPELLS = [(i, int(e)) for i, e in re.findall(r"^  (\w+): \{ epoch: (\d)", _read('kubejs/server_scripts/magic.js'), re.M)]

def spells(epoch):
    return ['&d%s&r: %s.' % SPELL_RU[i] for i, e in SPELLS if e == epoch]
