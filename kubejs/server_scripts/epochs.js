// Эпохи сервера и вооружение разбойников (пилладжеров) оружием TaCZ.
// Эпоха растёт, когда любой игрок впервые получает предмет-веху. После вехи разбойники
// перевооружаются плавно за 5 игровых дней; в открытом мире ~25% остаются со старым оружием.
// Капитаны и защитники построек (persistent) всегда вооружены по текущей эпохе.
// Стрельбу, перезарядку и выпадение патронов делает мод Guard Villagers TACZ Support
// (его случайная выдача оружия выключена в config/guardvillagerstaczsupport-common.toml).
// Админ-команда: /epoch (статус), /epoch set <0-4>.

const EPOCH_TRIGGERS = {
  1: ['create:brass_ingot'],
  2: ['create:precision_mechanism'],
  3: ['tfmg:steel_ingot'],
  4: ['tfmg:plastic_sheet', 'tfmg:gasoline_bucket', 'tfmg:diesel_bucket', 'tfmg:kerosene_bucket', 'tfmg:naphtha_bucket', 'tfmg:lpg_bucket']
}
const EPOCH_NAMES = { 0: 'начало', 1: 'латунь', 2: 'точный механизм', 3: 'сталь', 4: 'нефть' }
const EPOCH_RUMORS = {
  1: 'Говорят, разбойники раздобыли револьверы и дробовики…',
  2: 'У разбойников видели автоматы. Кто-то им продаёт механизмы.',
  3: 'Разбойники перевооружаются: современные автоматы, снайперы, пулемёты.',
  4: 'В лагерях разбойников заметили тяжёлое оружие. Будьте осторожны.'
}
// Доля нового оружия по дням перехода (день 0..4), дальше держится последнее значение.
const TRANSITION = [0.10, 0.30, 0.50, 0.65, 0.75]
const TRANSITION_DAYS = TRANSITION.length
const DAY_TICKS = 24000
const ROLE_WEIGHTS = {
  1: { rifleman: 0.85, marksman: 0.15, heavy: 0 },
  2: { rifleman: 0.75, marksman: 0.25, heavy: 0 },
  3: { rifleman: 0.60, marksman: 0.25, heavy: 0.15 },
  4: { rifleman: 0.55, marksman: 0.25, heavy: 0.20 }
}
const EquipmentSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot')
const IntegerArgumentType = Java.loadClass('com.mojang.brigadier.arguments.IntegerArgumentType')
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
   "minigun",
   "rpg7"
  ],
  "captain": [
   "hcar",
   "aa12",
   "pkm"
  ]
 }
}
const GUN_INFO = {"uzi":{"mode":"AUTO","mag":20},"hk_mk23":{"mode":"SEMI","mag":12},"spr15hb":{"mode":"SEMI","mag":15},"m700":{"mode":"SEMI","mag":5},"m95":{"mode":"SEMI","mag":5},"cz75":{"mode":"AUTO","mag":16},"db_long":{"mode":"SEMI","mag":2},"fn_evolys":{"mode":"AUTO","mag":75},"vector45":{"mode":"AUTO","mag":20},"qbz_191":{"mode":"AUTO","mag":30},"scar_l":{"mode":"AUTO","mag":30},"type_81":{"mode":"AUTO","mag":30},"springfield1873":{"mode":"SEMI","mag":1},"ump45":{"mode":"AUTO","mag":25},"g36k":{"mode":"AUTO","mag":30},"hk_mp5a5":{"mode":"AUTO","mag":30},"qr_24":{"mode":"AUTO","mag":32},"aug":{"mode":"AUTO","mag":30},"taurus943":{"mode":"SEMI","mag":8},"scar_h":{"mode":"SEMI","mag":20},"ak74m":{"mode":"AUTO","mag":30},"hcar":{"mode":"AUTO","mag":20},"m1866":{"mode":"AUTO","mag":5},"p90":{"mode":"AUTO","mag":50},"db_short":{"mode":"BURST","mag":2},"mrad":{"mode":"SEMI","mag":10},"rhino357":{"mode":"SEMI","mag":6},"rpg7":{"mode":"SEMI","mag":1},"m1911":{"mode":"SEMI","mag":7},"timeless50":{"mode":"SEMI","mag":8},"hk416d":{"mode":"AUTO","mag":30},"m249":{"mode":"AUTO","mag":75},"fn_fal":{"mode":"SEMI","mag":20},"m16a1":{"mode":"AUTO","mag":20},"hk_mp7a1":{"mode":"AUTO","mag":20},"kar98":{"mode":"SEMI","mag":4},"deagle":{"mode":"SEMI","mag":7},"glock_17":{"mode":"SEMI","mag":17},"urgi":{"mode":"AUTO","mag":30},"tec_9":{"mode":"AUTO","mag":20},"spas_12":{"mode":"SEMI","mag":5},"qbz_95":{"mode":"AUTO","mag":30},"deagle_golden":{"mode":"SEMI","mag":9},"aa12":{"mode":"SEMI","mag":8},"taurus500":{"mode":"SEMI","mag":5},"ai_awp":{"mode":"SEMI","mag":5},"b93r":{"mode":"BURST","mag":20},"m9a4":{"mode":"SEMI","mag":17},"m4a1":{"mode":"AUTO","mag":30},"m107":{"mode":"SEMI","mag":10},"scar_mk20":{"mode":"SEMI","mag":10},"minigun":{"mode":"AUTO","mag":100},"m1897":{"mode":"AUTO","mag":5},"mk18":{"mode":"AUTO","mag":30},"m870":{"mode":"SEMI","mag":5},"m1014":{"mode":"SEMI","mag":6},"rpk":{"mode":"AUTO","mag":40},"m16a4":{"mode":"BURST","mag":30},"hm50b":{"mode":"SEMI","mag":10},"lonetrail":{"mode":"SEMI","mag":1},"mk14":{"mode":"SEMI","mag":10},"p320":{"mode":"SEMI","mag":12},"sks_tactical":{"mode":"SEMI","mag":10},"m320":{"mode":"SEMI","mag":1},"hk_g3":{"mode":"SEMI","mag":20},"svd":{"mode":"SEMI","mag":10},"mcx_spear_lt":{"mode":"AUTO","mag":30},"pkm":{"mode":"AUTO","mag":75},"ak47":{"mode":"AUTO","mag":30},"ak12":{"mode":"AUTO","mag":30}}

function epochData(server) {
  const d = server.persistentData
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
  const d = epochData(server)
  return Math.floor((dayTime(server) - Number(d.getLong('epochStart'))) / DAY_TICKS)
}

function startEpoch(server, epoch) {
  const d = epochData(server)
  d.putInt('epoch', epoch)
  d.putLong('epochStart', dayTime(server))
  server.tell(Text.gold('⚔ ' + (EPOCH_RUMORS[epoch] || '')).italic())
  console.info('[epochs] эпоха ' + epoch + ' (' + EPOCH_NAMES[epoch] + ') началась')
}

// Следующая эпоха стартует, только когда переход предыдущей закончен.
function updateEpoch(server) {
  const d = epochData(server)
  const epoch = d.getInt('epoch')
  const target = d.getInt('epochTarget')
  if (target > epoch && (epoch === 0 || daysSinceStart(server) >= TRANSITION_DAYS)) {
    startEpoch(server, epoch + 1)
  }
}

function reachEpoch(server, epoch, player) {
  const d = epochData(server)
  if (epoch <= d.getInt('epochTarget')) return
  d.putInt('epochTarget', epoch)
  console.info('[epochs] веха эпохи ' + epoch + ' достигнута игроком ' + player.username)
  updateEpoch(server)
}

function pickWeighted(weights) {
  let r = Math.random()
  for (const k in weights) {
    r -= weights[k]
    if (r <= 0) return k
  }
  return 'rifleman'
}

function pickFrom(list) {
  return list[Math.floor(Math.random() * list.length)]
}

function makeGun(id) {
  const info = GUN_INFO[id] || { mode: 'SEMI', mag: 10 }
  return Item.of('tacz:modern_kinetic_gun[minecraft:custom_data={GunId:"tacz:' + id + '",GunFireMode:"' + info.mode + '",GunCurrentAmmoCount:' + info.mag + ',HasBulletInBarrel:1b}]')
}

function chooseGun(server, captain, defender) {
  updateEpoch(server)
  const d = epochData(server)
  const epoch = d.getInt('epoch')
  if (epoch <= 0) return null
  let e = epoch
  if (!captain && !defender && epoch > 1) {
    const share = TRANSITION[Math.min(daysSinceStart(server), TRANSITION_DAYS - 1)]
    if (Math.random() > share) e = epoch - 1
  } else if (!captain && !defender && epoch === 1) {
    const share = TRANSITION[Math.min(daysSinceStart(server), TRANSITION_DAYS - 1)]
    if (Math.random() > share) return null
  }
  const pools = POOLS[e]
  if (captain) return pickFrom(pools.captain)
  let role = pickWeighted(ROLE_WEIGHTS[e])
  if (!pools[role] || pools[role].length === 0) role = 'rifleman'
  return pickFrom(pools[role])
}

PlayerEvents.inventoryChanged(event => {
  const id = event.item.id
  for (const epoch in EPOCH_TRIGGERS) {
    if (EPOCH_TRIGGERS[epoch].indexOf(id) >= 0) {
      reachEpoch(event.server, parseInt(epoch), event.player)
    }
  }
})

EntityEvents.spawned('minecraft:pillager', event => {
  try { armPillager(event) } catch (e) { console.error('[epochs] ошибка вооружения: ' + e) }
})

function armPillager(event) {
  const entity = event.entity
  if (event.level.isClientSide()) return
  const pd = entity.persistentData
  if (pd.getBoolean('epochArmed')) return
  pd.putBoolean('epochArmed', true)
  const head = entity.getItemBySlot(EquipmentSlot.HEAD)
  const captain = entity.isPatrolLeader() || (!head.isEmpty() && head.id === 'minecraft:white_banner')
  const defender = entity.isPersistenceRequired()
  const gunId = chooseGun(event.server, captain, defender)
  if (!gunId) return
  entity.setItemSlot(EquipmentSlot.MAINHAND, makeGun(gunId))
  entity.setDropChance(EquipmentSlot.MAINHAND, 0)
}

ServerEvents.tick(event => {
  if (event.server.tickCount % 1200 === 0) updateEpoch(event.server)
})

ServerEvents.commandRegistry(event => {
  const { commands: Commands } = event
  const status = ctx => {
    try {
      const server = ctx.source.server
      updateEpoch(server)
      const d = epochData(server)
      const epoch = d.getInt('epoch')
      ctx.source.sendSystemMessage(Text.of('Эпоха ' + epoch + ' (' + EPOCH_NAMES[epoch] + '), цель ' + d.getInt('epochTarget') + ', дней с начала: ' + daysSinceStart(server)))
    } catch (e) {
      ctx.source.sendSystemMessage(Text.red('/epoch: ' + e))
    }
    return 1
  }
  const setEpoch = ctx => {
    try {
      const server = ctx.source.server
      const v = Math.max(0, Math.min(4, IntegerArgumentType.getInteger(ctx, 'value')))
      const d = epochData(server)
      d.putInt('epochTarget', v)
      d.putInt('epoch', v)
      d.putLong('epochStart', Math.floor(dayTime(server) - TRANSITION_DAYS * DAY_TICKS))
      ctx.source.sendSystemMessage(Text.of('Эпоха установлена: ' + v + ' (' + EPOCH_NAMES[v] + ', переход завершён)'))
    } catch (e) {
      ctx.source.sendSystemMessage(Text.red('/epoch set: ' + e))
    }
    return 1
  }
  event.register(Commands.literal('epoch')
    .requires(src => src.hasPermission(2))
    .executes(status)
    .then(Commands.literal('set').then(Commands.argument('value', IntegerArgumentType.integer(0, 4)).executes(setEpoch)))
  )
})
