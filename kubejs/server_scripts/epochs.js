// Эпохи сервера и вооружение разбойников (пилладжеров) оружием TaCZ.
// Эпоха растёт, когда любой игрок впервые получает предмет-веху. После вехи разбойники
// перевооружаются плавно за 5 игровых дней; в открытом мире ~25% остаются со старым оружием.
// Капитаны и защитники построек (persistent) всегда вооружены по текущей эпохе.
// Броня — по тем же эпохам, что и оружие; на иллагерах её рисует наш клиентский мод tools/illagerarmor.
// Стрельбу, перезарядку и выпадение патронов делает мод Guard Villagers TACZ Support
// (его случайная выдача оружия выключена в config/guardvillagerstaczsupport-common.toml).
// Админ-команда: /epoch (статус), /epoch set <0-7>.
// Эпоха 5 («хром») начинается с первой победы над Генералом (general.js); при старте выдаётся скрытое
// достижение mcpack:chrome_era — от него Chromeware начинает хромировать разбойников.
// Эпоха 6 («космос») — с победы над Генералом в хроме. На Земле у разбойников остаётся всё от эпохи 5
// (GEAR_LAST), рецепты ракеты открывает epoch_lock.js, сами рецепты — rocket.js.
// Эпоха 7 («разлом») — с победы над Генералом на Марсе (general.js, planets.js), epoch_lock.js открывает Create Riftborne.

const EPOCH_TRIGGERS = {
  1: ['create:brass_ingot'],
  2: ['create:precision_mechanism'],
  3: ['tfmg:steel_ingot'],
  4: ['tfmg:plastic_sheet', 'tfmg:gasoline_bucket', 'tfmg:diesel_bucket', 'tfmg:kerosene_bucket', 'tfmg:naphtha_bucket', 'tfmg:lpg_bucket']
}
const EPOCH_NAMES = { 0: 'начало', 1: 'латунь', 2: 'точный механизм', 3: 'сталь', 4: 'нефть', 5: 'хром', 6: 'космос', 7: 'разлом' }
const EPOCH_LAST = 7
const GEAR_LAST = 5  // последняя эпоха, для которой есть своё снаряжение разбойников
const EPOCH_RUMORS = {
  1: 'Говорят, разбойники раздобыли револьверы и дробовики…',
  2: 'У разбойников видели автоматы. Кто-то им продаёт механизмы.',
  3: 'Разбойники перевооружаются: современные автоматы, снайперы, пулемёты.',
  4: 'В лагерях разбойников заметили тяжёлое оружие. Будьте осторожны.',
  5: 'Разбойники начали ставить себе импланты. Они уже не совсем люди.',
  6: 'В бумагах Генерала нашли чертежи ракеты. Тот, кто его собирал, сидит не на Земле.',
  7: 'Чип Генерала поймал направление. Сигнал идёт из Разлома, и дорогу туда теперь можно построить.'
}
const RUMOR_DELAY = { 5: 600, 6: 600, 7: 600 }  // задержка сообщения о новой эпохе, тики
// Доля нового оружия по дням перехода (день 0..4), дальше держится последнее значение.
const TRANSITION = [0.10, 0.30, 0.50, 0.65, 0.75]
const TRANSITION_DAYS = TRANSITION.length
const DAY_TICKS = 24000
const ROLE_WEIGHTS = {
  1: { rifleman: 0.85, marksman: 0.15, heavy: 0 },
  2: { rifleman: 0.75, marksman: 0.25, heavy: 0 },
  3: { rifleman: 0.60, marksman: 0.25, heavy: 0.15 },
  4: { rifleman: 0.55, marksman: 0.25, heavy: 0.20 },
  5: { rifleman: 0.55, marksman: 0.25, heavy: 0.20 }
}
const EquipmentSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot')
const IntegerArgumentType = Java.loadClass('com.mojang.brigadier.arguments.IntegerArgumentType')
const Raid = Java.loadClass('net.minecraft.world.entity.raid.Raid')
const Registries = Java.loadClass('net.minecraft.core.registries.Registries')
const EntityType = Java.loadClass('net.minecraft.world.entity.EntityType')
const MobSpawnType = Java.loadClass('net.minecraft.world.entity.MobSpawnType')
const POOLS = {
 "1": {
  "rifleman": [
   "taurus943",
   "rhino357",
   "m1911",
   "glock_17",
   "m9a4",
   "db_short",
   "db_long",
   "m870",
   "m1897"
  ],
  "marksman": [
   "m1866",
   "springfield1873",
   "kar98"
  ],
  "heavy": [],
  "captain": [
   "m1897",
   "kar98",
   "rhino357"
  ]
 },
 "2": {
  "rifleman": [
   "cz75",
   "b93r",
   "p320",
   "hk_mk23",
   "tec_9",
   "deagle",
   "lonetrail",
   "uzi",
   "hk_mp5a5",
   "ump45",
   "m1014",
   "spas_12",
   "ak47",
   "type_81",
   "ak74m",
   "m16a1",
   "m16a4"
  ],
  "marksman": [
   "sks_tactical",
   "m700"
  ],
  "heavy": [],
  "captain": [
   "ak47",
   "m16a4",
   "m1014"
  ]
 },
 "3": {
  "rifleman": [
   "hk_mp7a1",
   "p90",
   "vector45",
   "m4a1",
   "mk18",
   "hk416d",
   "scar_l",
   "g36k",
   "aug",
   "ak12",
   "qbz_95",
   "qbz_191",
   "urgi",
   "qr_24",
   "mcx_spear_lt",
   "fn_fal",
   "hk_g3",
   "scar_h",
   "deagle_golden",
   "timeless50"
  ],
  "marksman": [
   "mk14",
   "scar_mk20",
   "spr15hb",
   "svd"
  ],
  "heavy": [
   "rpk",
   "m249",
   "m320"
  ],
  "captain": [
   "scar_h",
   "hk416d",
   "m249"
  ]
 },
 "4": {
  "rifleman": [
   "aa12",
   "hcar",
   "taurus500",
   "hk_mp7a1",
   "p90",
   "vector45",
   "m4a1",
   "mk18",
   "hk416d",
   "scar_l",
   "g36k",
   "aug",
   "ak12",
   "qbz_95",
   "qbz_191",
   "urgi",
   "qr_24",
   "mcx_spear_lt",
   "fn_fal",
   "hk_g3",
   "scar_h",
   "deagle_golden",
   "timeless50"
  ],
  "marksman": [
   "ai_awp",
   "mrad",
   "m107",
   "m95",
   "hm50b"
  ],
  "heavy": [
   "pkm",
   "fn_evolys",
   "m249",
   "rpg7"
  ],
  "captain": [
   "hcar",
   "aa12",
   "pkm"
  ]
 }
}
// Эпоха 5 — ганпак Cyber Armorer. Не берём: Yukimura и Dian (умные пули), copperhead_psalm, grad_05 и grad_borzaya (взрывные).
// Миниган не даём никому: он берёт патроны из инвентаря, а у моба их нет, и такой разбойник не стреляет.
POOLS['5'] = {
  rifleman: ['copperhead', 'ajax', 'saratoga', 'unity', 'overture'].map(g => 'cyber_armorer:' + g),
  marksman: ['cyber_armorer:grad'],
  heavy: ['cyber_armorer:carnage', 'cyber_armorer:m2038', 'pkm', 'fn_evolys'],
  captain: ['3516', 'ajax_moron_labe', 'ajax_pit_bull', 'saratoga_fenrir', 'm2038_bloody_maria', 'carnage_guts'].map(g => 'cyber_armorer:' + g)
}
const GUN_INFO = {"uzi":{"mode":"AUTO","mag":20},"hk_mk23":{"mode":"SEMI","mag":12},"spr15hb":{"mode":"SEMI","mag":15},"m700":{"mode":"SEMI","mag":5},"m95":{"mode":"SEMI","mag":5},"cz75":{"mode":"AUTO","mag":16},"db_long":{"mode":"SEMI","mag":2},"fn_evolys":{"mode":"AUTO","mag":75},"vector45":{"mode":"AUTO","mag":20},"qbz_191":{"mode":"AUTO","mag":30},"scar_l":{"mode":"AUTO","mag":30},"type_81":{"mode":"AUTO","mag":30},"springfield1873":{"mode":"SEMI","mag":1},"ump45":{"mode":"AUTO","mag":25},"g36k":{"mode":"AUTO","mag":30},"hk_mp5a5":{"mode":"AUTO","mag":30},"qr_24":{"mode":"AUTO","mag":32},"aug":{"mode":"AUTO","mag":30},"taurus943":{"mode":"SEMI","mag":8},"scar_h":{"mode":"SEMI","mag":20},"ak74m":{"mode":"AUTO","mag":30},"hcar":{"mode":"AUTO","mag":20},"m1866":{"mode":"AUTO","mag":5},"p90":{"mode":"AUTO","mag":50},"db_short":{"mode":"BURST","mag":2},"mrad":{"mode":"SEMI","mag":10},"rhino357":{"mode":"SEMI","mag":6},"rpg7":{"mode":"SEMI","mag":1},"m1911":{"mode":"SEMI","mag":7},"timeless50":{"mode":"SEMI","mag":8},"hk416d":{"mode":"AUTO","mag":30},"m249":{"mode":"AUTO","mag":75},"fn_fal":{"mode":"SEMI","mag":20},"m16a1":{"mode":"AUTO","mag":20},"hk_mp7a1":{"mode":"AUTO","mag":20},"kar98":{"mode":"SEMI","mag":4},"deagle":{"mode":"SEMI","mag":7},"glock_17":{"mode":"SEMI","mag":17},"urgi":{"mode":"AUTO","mag":30},"tec_9":{"mode":"AUTO","mag":20},"spas_12":{"mode":"SEMI","mag":5},"qbz_95":{"mode":"AUTO","mag":30},"deagle_golden":{"mode":"SEMI","mag":9},"aa12":{"mode":"SEMI","mag":8},"taurus500":{"mode":"SEMI","mag":5},"ai_awp":{"mode":"SEMI","mag":5},"b93r":{"mode":"BURST","mag":20},"m9a4":{"mode":"SEMI","mag":17},"m4a1":{"mode":"AUTO","mag":30},"m107":{"mode":"SEMI","mag":10},"scar_mk20":{"mode":"SEMI","mag":10},"minigun":{"mode":"AUTO","mag":100},"m1897":{"mode":"AUTO","mag":5},"mk18":{"mode":"AUTO","mag":30},"m870":{"mode":"SEMI","mag":5},"m1014":{"mode":"SEMI","mag":6},"rpk":{"mode":"AUTO","mag":40},"m16a4":{"mode":"BURST","mag":30},"hm50b":{"mode":"SEMI","mag":10},"lonetrail":{"mode":"SEMI","mag":1},"mk14":{"mode":"SEMI","mag":10},"p320":{"mode":"SEMI","mag":12},"sks_tactical":{"mode":"SEMI","mag":10},"m320":{"mode":"SEMI","mag":1},"hk_g3":{"mode":"SEMI","mag":20},"svd":{"mode":"SEMI","mag":10},"mcx_spear_lt":{"mode":"AUTO","mag":30},"pkm":{"mode":"AUTO","mag":75},"ak47":{"mode":"AUTO","mag":30},"ak12":{"mode":"AUTO","mag":30}}
Object.assign(GUN_INFO, {
  'cyber_armorer:copperhead': { mode: 'AUTO', mag: 30 },
  'cyber_armorer:ajax': { mode: 'AUTO', mag: 30 },
  'cyber_armorer:saratoga': { mode: 'AUTO', mag: 40 },
  'cyber_armorer:unity': { mode: 'SEMI', mag: 11 },
  'cyber_armorer:overture': { mode: 'SEMI', mag: 6 },
  'cyber_armorer:grad': { mode: 'SEMI', mag: 3 },
  'cyber_armorer:carnage': { mode: 'SEMI', mag: 3 },
  'cyber_armorer:m2038': { mode: 'SEMI', mag: 7 },
  'cyber_armorer:3516': { mode: 'SEMI', mag: 10 },
  'cyber_armorer:ajax_moron_labe': { mode: 'AUTO', mag: 30 },
  'cyber_armorer:ajax_pit_bull': { mode: 'AUTO', mag: 20 },
  'cyber_armorer:saratoga_fenrir': { mode: 'AUTO', mag: 40 },
  'cyber_armorer:m2038_bloody_maria': { mode: 'SEMI', mag: 7 },
  'cyber_armorer:carnage_guts': { mode: 'SEMI', mag: 5 }
})

function epochData(server) {
  var d = server.persistentData
  if (!d.contains('epoch')) {
    d.putInt('epoch', 0)
    d.putInt('epochTarget', 0)
    d.putLong('epochStart', 0)
  }
  return d
}

function dayTime(server) {
  return Number(server.overworld().getDayTime())
}

function daysSinceStart(server) {
  var d = epochData(server)
  return Math.floor((dayTime(server) - Number(d.getLong('epochStart'))) / DAY_TICKS)
}

function tellRumor(server, epoch) {
  server.tell(Text.gold('⚔ ' + (EPOCH_RUMORS[epoch] || '')).italic())
}

function startEpoch(server, epoch) {
  var d = epochData(server)
  d.putInt('epoch', epoch)
  d.putLong('epochStart', dayTime(server))
  // Эпохи 5–7 начинаются со смертью Генерала: слух придерживаем, чтобы не тонул в сообщениях о зачистке
  server.scheduleInTicks(RUMOR_DELAY[epoch] || 1, () => {
    tellRumor(server, epoch)
    syncSpaceEra(server)
  })
  console.info('[epochs] эпоха ' + epoch + ' (' + EPOCH_NAMES[epoch] + ') началась')
  syncChromeEra(server)
}

// С эпохи 5 выдаём скрытое достижение: по нему Chromeware поднимает уровень мира до 100.
// Уровень мира считается по первому получившему, поэтому достаточно любого игрока онлайн.
function syncChromeEra(server) {
  var d = epochData(server)
  if (d.getInt('epoch') < 5 || d.getBoolean('chromeEra')) return
  if (server.playerList.playerCount < 1) return
  server.runCommandSilent('advancement grant @a only mcpack:chrome_era')
  d.putBoolean('chromeEra', true)
  console.info('[epochs] эра хрома: достижение mcpack:chrome_era выдано')
}

// Достижения эпох 6 и 7 получают все, и те, кто зайдёт позже: повторная выдача ничего не делает.
function syncSpaceEra(server) {
  var epoch = epochData(server).getInt('epoch')
  if (epoch < 6 || server.playerList.playerCount < 1) return
  server.runCommandSilent('advancement grant @a only mcpack:space_era')
  if (epoch >= 7) server.runCommandSilent('advancement grant @a only mcpack:rift_era')
}

// Следующая эпоха стартует, только когда переход предыдущей закончен.
function updateEpoch(server) {
  var d = epochData(server)
  var epoch = d.getInt('epoch')
  var target = d.getInt('epochTarget')
  if (target > epoch && (epoch === 0 || daysSinceStart(server) >= TRANSITION_DAYS)) {
    startEpoch(server, epoch + 1)
  }
}

function reachEpoch(server, epoch, player) {
  var d = epochData(server)
  if (epoch <= d.getInt('epochTarget')) return
  d.putInt('epochTarget', epoch)
  console.info('[epochs] веха эпохи ' + epoch + ' достигнута игроком ' + player.username)
  updateEpoch(server)
}

function pickWeighted(weights) {
  var r = Math.random()
  for (var k in weights) {
    r -= weights[k]
    if (r <= 0) return k
  }
  return 'rifleman'
}

function pickFrom(list) {
  return list[Math.floor(Math.random() * list.length)]
}

function makeGun(id) {
  var info = GUN_INFO[id] || { mode: 'SEMI', mag: 10 }
  var gun = id.indexOf(':') < 0 ? 'tacz:' + id : id
  return Item.of('tacz:modern_kinetic_gun[minecraft:custom_data={GunId:"' + gun + '",GunFireMode:"' + info.mode + '",GunCurrentAmmoCount:' + info.mag + ',HasBulletInBarrel:1b}]')
}

// Эпоха, по которой снаряжается этот разбойник: 0 — эпохи ещё не начались, иначе текущая или
// (в открытом мире, пока идёт переход) предыдущая. После GEAR_LAST снаряжение не меняется.
function chooseGearEpoch(server, captain, defender) {
  updateEpoch(server)
  var d = epochData(server)
  var epoch = d.getInt('epoch')
  if (epoch <= 0 || captain || defender) return Math.min(epoch, GEAR_LAST)
  var share = TRANSITION[Math.min(daysSinceStart(server), TRANSITION_DAYS - 1)]
  return Math.min(Math.random() > share ? epoch - 1 : epoch, GEAR_LAST)
}

function chooseGun(epoch, captain) {
  var pools = POOLS[epoch]
  if (captain) return { id: pickFrom(pools.captain), role: 'captain' }
  var role = pickWeighted(ROLE_WEIGHTS[epoch])
  if (!pools[role] || pools[role].length === 0) role = 'rifleman'
  return { id: pickFrom(pools[role]), role: role }
}

// Броня: набор — [шлем, нагрудник, поножи, ботинки], null — пусто; parts — шанс каждой части.
// rank — рядовые, heavy и marksman — по роли оружия (нет своего набора — как рядовые), captain — капитан.
const ARMOR_IMM = k => ['helmet', 'chestplate', 'leggings', 'boots'].map(s => 'immersive_armors:' + k + '_' + s)
const ARMOR_VAN = k => ['helmet', 'chestplate', 'leggings', 'boots'].map(s => 'minecraft:' + k + '_' + s)
const ARMOR_FP = (head, chest, legs, boots) => [head, chest, legs, boots].map(s => 'fracturepoint:' + s)
const ARMOR_IRON = ARMOR_VAN('iron')
const ARMOR_STEAM = ARMOR_IMM('steampunk')
const ARMOR_CHAIN = ARMOR_VAN('chainmail')
const RAIDER_ARMOR = {
  0: { rank: [], captain: { set: ['minecraft:leather_helmet', null, null, null], parts: 1 } },
  1: { rank: [{ set: ARMOR_CHAIN, parts: 0.35 }], captain: { set: [ARMOR_STEAM[0], ARMOR_STEAM[1], null, ARMOR_STEAM[3]], parts: 1 } },
  2: { rank: [{ set: ARMOR_CHAIN, parts: 0.7 }, { set: ARMOR_IRON, parts: 0.7 }], captain: { set: ARMOR_STEAM, parts: 1 } },
  3: {
    rank: [{ set: ARMOR_FP('ratnik_helmet', 'ratnik_chestplate', 'ratnik_leggings', 'ratnik_boots'), parts: 0.9 }],
    heavy: [{ set: ARMOR_FP('ru_helmet', 'mashinegunner_ru_chestplate', 'ratnik_leggings', 'ratnik_boots'), parts: 1 }],
    captain: { set: ARMOR_FP('ru_helmet', 'squad_lider_ru_chestplate', 'ratnik_leggings', 'ratnik_boots'), parts: 1 }
  },
  4: {
    rank: [{ set: ARMOR_FP('fsb_soldier_helmet', 'fsb_soldier_chestplate', 'fsb_leggings', 'fsb_boots'), parts: 1 }],
    heavy: [{ set: ARMOR_FP('fsb_machine_gunner_helmet', 'fsb_machine_gunner_chestplate', 'fsb_leggings', 'fsb_boots'), parts: 1 }],
    marksman: [{ set: ARMOR_FP('sso_soldier_helmet', 'sso_soldier_chestplate', 'sso_soldier_leggings', 'sso_boots'), parts: 1 }],
    captain: { set: ARMOR_FP('sso_squad_leader_helmet', 'sso_squad_leader_chestplate', 'sso_squad_leader_leggings', 'sso_boots'), parts: 1 }
  },
  5: {
    rank: [{ set: ARMOR_FP('rys_t_black_helmet', 'beta7_chestplate', 'beta7_leggings', 'beta7_boots'), parts: 1 }],
    heavy: [{ set: ARMOR_FP('insurgency_commander_helmet', 'insurgency_commander_chestplate', 'beta7_leggings', 'beta7_boots'), parts: 1 }],
    captain: { set: ARMOR_FP('beta7_nvg_helmet', 'beta7_chestplate', 'beta7_leggings', 'beta7_boots'), parts: 1 }
  }
}

function giveArmor(entity, epoch, captain, role) {
  var gear = RAIDER_ARMOR[epoch]
  if (!gear) return
  var pick = captain ? gear.captain : pickFrom(gear[role] || gear.rank)
  if (!pick) return
  var slots = [EquipmentSlot.HEAD, EquipmentSlot.CHEST, EquipmentSlot.LEGS, EquipmentSlot.FEET]
  for (var i = 0; i < 4; i++) {
    if (!pick.set[i] || Math.random() > pick.parts) continue
    if (!entity.getItemBySlot(slots[i]).isEmpty()) continue
    entity.setItemSlot(slots[i], Item.of(pick.set[i]))
    entity.setDropChance(slots[i], 0)
  }
}

// Здоровье капитана по эпохам (у обычного пилладжера 24): броня против пуль TaCZ его почти не спасает.
const CAPTAIN_HEALTH = { 1: 30, 2: 36, 3: 40, 4: 50, 5: 50 }

function giveCaptainHealth(entity, epoch) {
  var hp = CAPTAIN_HEALTH[epoch]
  if (!hp) return
  entity.setAttributeBaseValue('minecraft:generic.max_health', hp)
  entity.setHealth(hp)
}

PlayerEvents.inventoryChanged(event => {
  var pl = event.player
  if (pl.isCreative() || pl.isSpectator()) return
  var id = event.item.id
  for (var epoch in EPOCH_TRIGGERS) {
    if (EPOCH_TRIGGERS[epoch].indexOf(id) >= 0) {
      reachEpoch(event.server, parseInt(epoch), event.player)
    }
  }
})

EntityEvents.spawned('minecraft:pillager', event => {
  try { armPillager(event) } catch (e) { console.error('[epochs] ошибка вооружения: ' + e) }
})

// Капитана скрипты узнают по isPatrolLeader(). Игра вешает ему знамя на голову: сначала ставим флаг
// (на случай, если было только знамя), потом снимаем знамя, чтобы освободить место шлему.
function markCaptain(entity) {
  entity.setPatrolLeader(true)
  if (String(entity.getItemBySlot(EquipmentSlot.HEAD).id) === 'minecraft:white_banner') entity.setItemSlot(EquipmentSlot.HEAD, Item.of('minecraft:air'))
  if (!entity.hasCustomName()) entity.setCustomName(Text.gold('Капитан разбойников'))
}

const RAID_NO_GUNS = ['m320', 'rpg7']

function armPillager(event) {
  var entity = event.entity
  if (event.level.isClientSide()) return
  var pd = entity.persistentData
  if (pd.getBoolean('epochArmed')) return
  pd.putBoolean('epochArmed', true)
  var head = entity.getItemBySlot(EquipmentSlot.HEAD)
  var captain = entity.isPatrolLeader() || (!head.isEmpty() && String(head.id) === 'minecraft:white_banner')
  var defender = entity.isPersistenceRequired()
  if (captain) markCaptain(entity)
  // На планеты прилетают те, кто уже в снаряжении последней эпохи
  var gearEpoch = PLANETS[String(event.level.dimension)] ? GEAR_LAST : chooseGearEpoch(event.server, captain, defender)
  if (gearEpoch <= 0) {
    if (captain) giveArmor(entity, 0, true)
    return
  }
  var gun = chooseGun(gearEpoch, captain)
  // Налёт на базу игроков (raids.js): взрывчатка ломает блоки, её в отряд не даём
  while (pd.contains('mcpackRaid') && RAID_NO_GUNS.indexOf(gun.id) >= 0) gun = chooseGun(gearEpoch, captain)
  giveArmor(entity, gearEpoch, captain, gun.role)
  if (captain) giveCaptainHealth(entity, gearEpoch)
  entity.setItemSlot(EquipmentSlot.MAINHAND, makeGun(gun.id))
  entity.setDropChance(EquipmentSlot.MAINHAND, 0)
}

ServerEvents.tick(event => {
  if (event.server.tickCount % 1200 === 0) {
    updateEpoch(event.server)
    syncChromeEra(event.server)
    syncSpaceEra(event.server)
  }
})

function epochStatusCommand(ctx) {
  try {
    var srv = ctx.source.server
    updateEpoch(srv)
    var data = epochData(srv)
    var cur = data.getInt('epoch')
    ctx.source.sendSystemMessage(Text.of('Эпоха ' + cur + ' (' + EPOCH_NAMES[cur] + '), цель ' + data.getInt('epochTarget') + ', дней с начала: ' + daysSinceStart(srv)))
  } catch (err) {
    ctx.source.sendSystemMessage(Text.red('/epoch: ' + err))
  }
  return 1
}

function epochSetCommand(ctx) {
  try {
    var srv = ctx.source.server
    var value = Math.max(0, Math.min(EPOCH_LAST, IntegerArgumentType.getInteger(ctx, 'value')))
    var data = epochData(srv)
    data.putInt('epochTarget', value)
    data.putInt('epoch', value)
    data.putLong('epochStart', Math.floor(dayTime(srv) - TRANSITION_DAYS * DAY_TICKS))
    syncChromeEra(srv)
    syncSpaceEra(srv)
    ctx.source.sendSystemMessage(Text.of('Эпоха установлена: ' + value + ' (' + EPOCH_NAMES[value] + ', переход завершён)'))
  } catch (err) {
    ctx.source.sendSystemMessage(Text.red('/epoch set: ' + err))
  }
  return 1
}

function epochCaptainCommand(ctx) {
  try {
    var src = ctx.source
    var level = src.level
    var pos = src.position
    var mob = EntityType.PILLAGER.create(level)
    mob.setPos(pos.x(), pos.y(), pos.z())
    mob.finalizeSpawn(level, level.getCurrentDifficultyAt(mob.blockPosition()), MobSpawnType.COMMAND, null)
    mob.setPatrolLeader(true)
    level.addFreshEntity(mob)
    src.sendSystemMessage(Text.of('Капитан призван'))
  } catch (err) {
    ctx.source.sendSystemMessage(Text.red('/epoch captain: ' + err))
  }
  return 1
}

ServerEvents.commandRegistry(event => {
  var Commands = event.commands
  event.register(Commands.literal('epoch')
    .requires(src => src.hasPermission(2))
    .executes(ctx => epochStatusCommand(ctx))
    .then(Commands.literal('killa').executes(ctx => bossCommand(ctx, 'killa')))
    .then(Commands.literal('tagilla').executes(ctx => bossCommand(ctx, 'tagilla')))
    .then(Commands.literal('psycho').executes(ctx => bossCommand(ctx, 'psycho')).then(Commands.literal('hunt').executes(ctx => psychoCommand(ctx))))
    .then(Commands.literal('raid').executes(ctx => raidCommand(ctx, false)).then(Commands.literal('killa').executes(ctx => raidCommand(ctx, true))).then(Commands.literal('when').executes(ctx => raidWhen(ctx))))
    .then(Commands.literal('captain').executes(ctx => epochCaptainCommand(ctx)))
    .then(Commands.literal('set').then(Commands.argument('value', IntegerArgumentType.integer(0, EPOCH_LAST)).executes(ctx => epochSetCommand(ctx))))
  )
})

// Зловещая бутылочка (запуск рейда): ваниль даёт её только за капитана со знаменем, поэтому отдаём сами.
EntityEvents.death('minecraft:pillager', event => {
  var mob = event.entity
  var killer = event.source.player
  if (!killer || killer.isFake() || !mob.isPatrolLeader() || mob.hasActiveRaid()) return
  mob.block.popItem(Item.of('minecraft:ominous_bottle[minecraft:ominous_bottle_amplifier=' + Math.floor(Math.random() * 5) + ']'))
})
