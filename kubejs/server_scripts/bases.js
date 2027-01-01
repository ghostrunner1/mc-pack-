// Базы разбойников: гарнизон вместо спавнеров и награда за зачистку.
// База — постройка из BASE_KINDS (Pillagers Arise, ванильный аванпост, замки LTAB, корабли Structures Arise). Когда игрок подходит, спавнеры в ней
// убираются и один раз появляется гарнизон с капитанами (оружие и броню выдаёт epochs.js: защитники всегда
// по текущей эпохе). Перебили капитанов и три четверти охраны (в штабе ещё и Генерала, general.js) — база зачищена, участники получают награду.
// Через BASE_RESPAWN_DAYS база заселяется снова, но чертёж даёт только один раз.
// Состояние: persistentData.mcpackBases (true — чертёж этой базы уже выдан) и mcpackGarrisons.
// Админу: /base (что за база рядом), /base reset (заселить заново), /base clear (засчитать зачистку).
const BASE_KINDS = {
  'create_pillagers_arise:pillagercreatetower': ['Башня разбойников', 'small'],
  'create_pillagers_arise:createpillagerhousesmall': ['Хутор разбойников', 'small'],
  'create_pillagers_arise:createpillagersmallhouse': ['Мастерская разбойников', 'small'],
  'minecraft:pillager_outpost': ['Аванпост разбойников', 'small'],
  'create_pillagers_arise:createpillageroutpost': ['Крепость разбойников', 'large'],
  'create_pillagers_arise:createpillagercamp': ['Лагерь разбойников', 'large'],
  'create_pillagers_arise:createpillagervillage': ['Деревня разбойников', 'large'],
  'create_pillagers_arise:createpillagerfortgate': ['Застава разбойников', 'large'],
  'create_pillagers_arise:createchinatower': ['Пагода разбойников', 'large'],
  'create_pillagers_arise:createpillagerblimp': ['Дирижабль разбойников', 'large'],
  'create_pillagers_arise:cathedral_create': ['Собор разбойников', 'hq'],
  // Чужие постройки, где моды селят своих разбойников: их заменяет наш гарнизон
  'create_ltab:snow_fort': ['Снежный форт разбойников', 'small'],
  'create_structures_arise:crimsite_tower': ['Багровая башня разбойников', 'small'],
  'create_ltab:kings_castle': ['Королевский замок разбойников', 'large'],
  'create_ltab:thecastle': ['Замок разбойников', 'large'],
  'create_ltab:pillage': ['Захваченная деревня', 'large'],
  'create_ltab:oil_rig': ['Нефтяная вышка разбойников', 'large'],
  'create_structures_arise:pillagersteampunkairship': ['Паровой дирижабль разбойников', 'large'],
  'create_structures_arise:pillager_boat': ['Корабль разбойников', 'large'],
  // Базы на планетах: пустуют, пока разбойники не прилетели (planets.js)
  'northstar:lunar_base': ['Лунная база', 'moon'],
  'northstar:martian_base': ['Марсианская база', 'mars']
}
// guards — рядовых (от, до); spurs — доля от награды за капитана; parts — множитель деталей
const BASE_TIERS = {
  small: { guards: [5, 6], captains: 1, blueprints: 1, spurs: 1, parts: 1, ammo: 60 },
  large: { guards: [10, 13], captains: 2, blueprints: 2, spurs: 3, parts: 2, ammo: 120 },
  hq: { guards: [18, 20], captains: 4, blueprints: 3, spurs: 6, parts: 4, ammo: 240 },
  moon: { guards: [5, 6], captains: 1, blueprints: 1, spurs: 2, parts: 2, ammo: 120 },
  mars: { guards: [12, 14], captains: 2, blueprints: 2, spurs: 4, parts: 3, ammo: 180 },
  final: { guards: [16, 18], captains: 3, blueprints: 3, spurs: 6, parts: 4, ammo: 240 }
}
const BASE_PARTS = {
  0: [['minecraft:iron_ingot', 8], ['create:andesite_alloy', 8]],
  1: [['create:brass_sheet', 6], ['create:cogwheel', 12]],
  2: [['create:precision_mechanism', 2], ['create:brass_ingot', 8]],
  3: [['tfmg:heavy_plate', 6], ['tfmg:steel_mechanism', 1]],
  4: [['tfmg:plastic_sheet', 8], ['tfmg:steel_mechanism', 2]],
  5: [['tfmg:aluminum_sheet', 6], ['tfmg:circuit_board', 1]]
}
const BASE_RESPAWN_DAYS = 10
const BASE_WAKE = 40          // с какого расстояния до постройки (блоков) просыпается гарнизон
const BASE_CREDIT = 64        // в каком радиусе от постройки игрок считается участником зачистки
const BASE_KILL_SHARE = 0.75
const BASE_MAX_HEIGHT = 36     // выше этого от низа постройки внутри никого не ставим
const BaseBlockPos = Java.loadClass('net.minecraft.core.BlockPos')
const BaseSectionPos = Java.loadClass('net.minecraft.core.SectionPos')
const BaseBlocks = Java.loadClass('net.minecraft.world.level.block.Blocks')
const BaseHeightmap = Java.loadClass('net.minecraft.world.level.levelgen.Heightmap$Types')
const BaseSpawnerEntity = Java.loadClass('net.minecraft.world.level.block.entity.SpawnerBlockEntity')
const BaseTacz = Java.loadClass('com.tacz.guns.api.TimelessAPI')
const BaseAmmo = Java.loadClass('com.tacz.guns.api.item.builder.AmmoItemBuilder')
const BaseLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
// Кэш на время работы сервера: чанк → базы в нём; база → чанки, где спавнеры уже убраны
const BASE_CACHE = { chunks: {}, count: 0, swept: {} }

// Марсианская база, где собирают Генерала (planets.js), сильнее обычной
function baseTier(server, b) {
  return BASE_TIERS[planetFinal(server) === b.key ? 'final' : BASE_KINDS[b.id][1]]
}

function baseStates(server) {
  var d = server.persistentData
  if (!d.contains('mcpackGarrisons')) d.put('mcpackGarrisons', {})
  return d.getCompound('mcpackGarrisons')
}

function baseState(server, key) {
  var all = baseStates(server)
  if (!all.contains(key)) all.put(key, { state: 'new' })
  return all.getCompound(key)
}

function baseDay(server) {
  return Math.floor(Number(server.overworld().getDayTime()) / 24000)
}

// Базы, задевающие чанк: [{ key, id, x0, y0, z0, x1, y1, z1 }]
function basesInChunk(level, cx, cz) {
  var ck = level.dimension + ' ' + cx + ',' + cz
  if (BASE_CACHE.chunks[ck]) return BASE_CACHE.chunks[ck]
  if (!level.hasChunk(cx, cz)) return []
  var out = []
  var manager = level.structureManager()
  var registry = level.registryAccess().registryOrThrow(BpRegistries.STRUCTURE)
  var pos = new BaseBlockPos(cx * 16 + 8, 64, cz * 16 + 8)
  manager.getAllStructuresAt(pos).keySet().forEach(structure => {
    var id = String(registry.getKey(structure))
    if (!BASE_KINDS[id]) return
    manager.startsForStructure(BaseSectionPos.of(pos), structure).forEach(start => {
      if (!start.isValid()) return
      // Рамка самой постройки: у start.getBoundingBox() лишние 12 блоков под сглаживание рельефа
      var b = { key: id + '@' + start.getChunkPos().x + ',' + start.getChunkPos().z, id: id, x0: 1e9, y0: 1e9, z0: 1e9, x1: -1e9, y1: -1e9, z1: -1e9 }
      start.getPieces().forEach(piece => {
        var bb = piece.getBoundingBox()
        b.x0 = Math.min(b.x0, bb.minX()); b.y0 = Math.min(b.y0, bb.minY()); b.z0 = Math.min(b.z0, bb.minZ())
        b.x1 = Math.max(b.x1, bb.maxX()); b.y1 = Math.max(b.y1, bb.maxY()); b.z1 = Math.max(b.z1, bb.maxZ())
        // Первая деталь — вход: базы на планетах под землёй, наружная охрана стоит у него
        if (b.ex === undefined) {
          b.ex = (bb.minX() + bb.maxX()) >> 1
          b.ez = (bb.minZ() + bb.maxZ()) >> 1
        }
      })
      out.push(b)
    })
  })
  if (++BASE_CACHE.count > 20000) {
    BASE_CACHE.chunks = {}
    BASE_CACHE.count = 0
  }
  BASE_CACHE.chunks[ck] = out
  return out
}

function baseDistance(b, e) {
  var dx = Math.max(b.x0 - e.getX(), 0, e.getX() - b.x1)
  var dy = Math.max(b.y0 - e.getY(), 0, e.getY() - b.y1)
  var dz = Math.max(b.z0 - e.getZ(), 0, e.getZ() - b.z1)
  return Math.sqrt(dx * dx + dy * dy + dz * dz)
}

function basesNear(level, player, radius) {
  var seen = {}
  var out = []
  var cx = Math.floor(player.getX() / 16)
  var cz = Math.floor(player.getZ() / 16)
  var r = Math.ceil(radius / 16)
  for (var x = cx - r; x <= cx + r; x++) {
    for (var z = cz - r; z <= cz + r; z++) {
      basesInChunk(level, x, z).forEach(b => {
        if (seen[b.key] || baseDistance(b, player) > radius) return
        seen[b.key] = true
        out.push(b)
      })
    }
  }
  return out
}

function baseEachChunk(level, b, fn) {
  for (var x = b.x0 >> 4; x <= b.x1 >> 4; x++) {
    for (var z = b.z0 >> 4; z <= b.z1 >> 4; z++) {
      if (level.hasChunk(x, z)) fn(x, z)
    }
  }
}

// Спавнеры убираем по мере загрузки чанков постройки и запоминаем их места: там автор базы задумал бойцов.
function baseSweepSpawners(level, b) {
  var swept = BASE_CACHE.swept[b.key] || (BASE_CACHE.swept[b.key] = {})
  var spots = []
  baseEachChunk(level, b, (x, z) => {
    var ck = x + ',' + z
    if (swept[ck]) return
    swept[ck] = true
    var found = []
    level.getChunk(x, z).getBlockEntities().forEach((pos, be) => {
      if (!(be instanceof BaseSpawnerEntity)) return
      if (pos.getX() < b.x0 || pos.getX() > b.x1 || pos.getY() < b.y0 || pos.getY() > b.y1 || pos.getZ() < b.z0 || pos.getZ() > b.z1) return
      found.push(pos)
    })
    found.forEach(pos => {
      level.setBlock(pos, BaseBlocks.AIR.defaultBlockState(), 3)
      spots.push(pos)
    })
  })
  return spots
}

function baseCanStand(level, pos) {
  var below = pos.below()
  if (!level.getBlockState(below).isFaceSturdy(level, below, 'up')) return false
  for (var i = 0; i < 2; i++) {
    var p = pos.above(i)
    var st = level.getBlockState(p)
    if (!st.getCollisionShape(level, p).isEmpty() || !st.getFluidState().isEmpty()) return false
  }
  return true
}

// Место рядом с точкой интереса (бывший спавнер, сундук): до 4 блоков в сторону, до 3 по высоте.
function baseSpotNear(level, anchor) {
  for (var i = 0; i < 24; i++) {
    var p = anchor.offset(Math.floor(Math.random() * 9) - 4, 0, Math.floor(Math.random() * 9) - 4)
    for (var dy = 1; dy >= -3; dy--) {
      if (baseCanStand(level, p.above(dy))) return p.above(dy)
    }
  }
  return null
}

// Место снаружи: у подножия постройки, не на крыше.
function baseSpotOutside(level, b) {
  if (planetOfBase(b)) return baseSpotEntrance(level, b)
  for (var i = 0; i < 24; i++) {
    var x = b.x0 - 6 + Math.floor(Math.random() * (b.x1 - b.x0 + 13))
    var z = b.z0 - 6 + Math.floor(Math.random() * (b.z1 - b.z0 + 13))
    if (!level.hasChunk(x >> 4, z >> 4)) continue
    var y = level.getHeight(BaseHeightmap.MOTION_BLOCKING_NO_LEAVES, x, z)
    if (y < b.y0 - 6 || y > b.y0 + 10) continue
    var p = new BaseBlockPos(x, y, z)
    if (baseCanStand(level, p)) return p
  }
  return null
}

function baseSpotEntrance(level, b) {
  for (var i = 0; i < 24; i++) {
    var x = b.ex - 16 + Math.floor(Math.random() * 33)
    var z = b.ez - 16 + Math.floor(Math.random() * 33)
    if (!level.hasChunk(x >> 4, z >> 4)) continue
    var p = new BaseBlockPos(x, level.getHeight(BaseHeightmap.MOTION_BLOCKING_NO_LEAVES, x, z), z)
    if (baseCanStand(level, p)) return p
  }
  return null
}

function baseAnchors(level, b, spawners) {
  var out = spawners.slice()
  baseEachChunk(level, b, (x, z) => {
    level.getChunk(x, z).getBlockEntities().forEach((pos, be) => {
      if (typeof be.getLootTable === 'function' && pos.getY() >= b.y0 && pos.getY() <= b.y1 && pos.getX() >= b.x0 && pos.getX() <= b.x1 && pos.getZ() >= b.z0 && pos.getZ() <= b.z1) out.push(pos)
    })
  })
  // Шпили и чердаки высоких построек не заселяем: оттуда гарнизон не выковырять
  var low = out.filter(pos => pos.getY() <= b.y0 + BASE_MAX_HEIGHT)
  return low.length > 0 ? low : out
}

function baseSpawnGuard(level, pos, key, captain) {
  var mob = EntityType.PILLAGER.create(level)
  mob.setPos(pos.getX() + 0.5, pos.getY(), pos.getZ() + 0.5)
  mob.finalizeSpawn(level, level.getCurrentDifficultyAt(pos), MobSpawnType.STRUCTURE, null)
  if (captain) mob.setPatrolLeader(true)
  mob.setPersistenceRequired()
  mob.restrictTo(pos, 14)
  mob.persistentData.putString('mcpackBase', key)
  if (captain) mob.persistentData.putBoolean('mcpackBaseCaptain', true)
  return level.addFreshEntity(mob)
}

// Местные разбойники (от спавнеров, аванпоста, самой постройки): в гарнизон не входят, только путают счёт.
// late — база уже заселена: убираем лишь жильцов дальних чанков, которых не было при заселении; патрули не трогаем.
function baseSweepStrays(level, b, late) {
  level.getEntitiesWithin(AABB.of(b.x0 - 8, b.y0 - 8, b.z0 - 8, b.x1 + 8, b.y1 + 8, b.z1 + 8)).forEach(e => {
    if (!/^minecraft:(pillager|evoker|vindicator|vex)$/.test(String(e.type))) return
    if (e.persistentData.getString('mcpackBase')) return
    // Имя «Капитан разбойников» выдаёт epochs.js, это не чужой именной моб
    if (e.hasCustomName() && !(String(e.type) === 'minecraft:pillager' && e.isPatrolLeader())) return
    if (late && !e.isPersistenceRequired()) return
    e.discard()
  })
}

function baseSettle(level, b, st, spawners) {
  baseSweepStrays(level, b, false)
  var tier = baseTier(level.server, b)
  var anchors = baseAnchors(level, b, spawners)
  var guards = tier.guards[0] + Math.floor(Math.random() * (tier.guards[1] - tier.guards[0] + 1))
  var need = guards + tier.captains
  var made = 0
  var captains = 0
  for (var i = 0; i < need; i++) {
    var captain = i < tier.captains
    // Капитаны сидят внутри, половина рядовых — снаружи
    var inside = anchors.length > 0 && (captain || i % 2 === 0)
    var spot = null
    for (var t = 0; t < 6 && !spot; t++) {
      spot = inside ? baseSpotNear(level, anchors[Math.floor(Math.random() * anchors.length)]) : baseSpotOutside(level, b)
      if (!spot && t === 2 && anchors.length > 0) inside = !inside
    }
    if (!spot || !baseSpawnGuard(level, spot, b.key, captain)) continue
    made++
    if (captain) captains++
  }
  if (made === 0) return false
  st.putString('state', 'active')
  st.putInt('total', made)
  st.putInt('killed', 0)
  st.putInt('captains', captains)
  st.putInt('captainsKilled', 0)
  st.putBoolean('general', false)
  st.putBoolean('generalCame', false)
  generalArrive(level, b, st, anchors)
  st.putBoolean('tagilla', bossTagillaArrive(level, b, anchors))
  console.info('[bases] ' + b.key + ': гарнизон ' + made + ', капитанов ' + captains)
  return true
}

function baseLeft(st) {
  var kills = Math.max(0, Math.ceil(st.getInt('total') * BASE_KILL_SHARE) - st.getInt('killed'))
  return { captains: Math.max(0, st.getInt('captains') - st.getInt('captainsKilled')), kills: kills, general: st.getBoolean('general') }
}

function baseHasHome(server, b) {
  var home = false
  var dim = planetOfBase(b) || 'minecraft:overworld'
  server.players.forEach(p => {
    var r = p.getRespawnPosition()
    if (r && String(p.getRespawnDimension().location()) === dim && r.getX() >= b.x0 - 16 && r.getX() <= b.x1 + 16 && r.getZ() >= b.z0 - 16 && r.getZ() <= b.z1 + 16) home = true
  })
  return home
}

function baseVisit(level, player, b) {
  var server = level.server
  if (planetOfBase(b) && !planetHeld(server, planetOfBase(b))) return
  var st = baseState(server, b.key)
  var name = BASE_KINDS[b.id][0]
  var spawners = baseSweepSpawners(level, b)
  if (st.getString('state') === 'cleared') {
    // /time set откатывает счёт дней назад — отсчёт начинаем заново, иначе база уснёт навсегда
    if (baseDay(server) < st.getInt('day')) st.putInt('day', baseDay(server))
    if (baseDay(server) - st.getInt('day') < BASE_RESPAWN_DAYS) return
    // Заселяется, только пока внутри никого нет и никто здесь не живёт
    if (server.players.some(p => p.level === level && baseDistance(b, p) < 8) || baseHasHome(server, b)) return
    st.putString('state', 'new')
  }
  if (st.getString('state') === 'new') {
    // Кто-то уже живёт здесь — гарнизон ему на голову не сажаем
    if (baseHasHome(server, b)) return
    if (!baseSettle(level, b, st, spawners)) return
    var left = baseLeft(st)
    server.players.forEach(p => {
      if (p.level === level && baseDistance(b, p) <= BASE_CREDIT) p.tell(Text.red(name + ': ').append(Text.gray('охраны ' + st.getInt('total') + ', из них капитанов ' + left.captains + '. Перебейте гарнизон, чтобы забрать награду.')).append(Text.darkRed(st.getBoolean('tagilla') ? ' Где-то внутри Тагилла.' : '')))
    })
    return
  }
  baseSweepStrays(level, b, true)
  // Штаб заняли ещё до эпохи Генерала и не добили — он приходит туда позже
  generalArrive(level, b, st, null)
  generalWatch(level, b, st)
  var l = baseLeft(st)
  if (baseDistance(b, player) <= 16) player.displayClientMessage(Text.gold(name + ': ' + (l.general ? 'Генерал жив, ' : '') + 'капитанов ' + l.captains + ', охраны ещё ' + Math.max(l.kills, l.captains)), true)
}

// Разные пушки эпохи, без повторов
function baseRandomGuns(epoch, count) {
  var pool = global.mcpackWeapons.guns.filter(g => g[0] === Math.max(1, epoch) && !g[6]).map(g => g[2])
  var out = []
  while (out.length < count && pool.length > 0) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0])
  return out
}

function baseGiveAmmo(player, gun, count) {
  var model = global.mcpackWeapons.guns.filter(g => g[2] === gun)[0]
  var index = BaseTacz.getCommonGunIndex(BaseLocation.fromNamespaceAndPath((model && model[5]) || 'tacz', gun))
  if (!index.isPresent()) return
  // Снаряды гранатомётов и крупный калибр — поштучно, остальное пачками
  var per = Math.min(count, index.get().getGunData().getAmmoAmount() * 4)
  while (per > 0) {
    var part = Math.min(per, 60)
    player.give(BaseAmmo.create().setId(index.get().getGunData().getAmmoId()).setCount(part).build())
    per -= part
  }
}

function baseClear(level, b, killer) {
  var server = level.server
  var st = baseState(server, b.key)
  var tier = baseTier(server, b)
  var epoch = Math.max(0, Math.min(5, server.persistentData.getInt('epoch')))
  st.putString('state', 'cleared')
  st.putInt('day', baseDay(server))
  // Для объявления о возвращении Генерала (general.js): где стоит база, и отсчёт заново
  st.putInt('x0', b.x0)
  st.putInt('z0', b.z0)
  st.putInt('x1', b.x1)
  st.putInt('z1', b.z1)
  st.putInt('cx', Math.floor((b.x0 + b.x1) / 2))
  st.putInt('cz', Math.floor((b.z0 + b.z1) / 2))
  st.putBoolean('generalBack', false)
  var given = server.persistentData
  if (!given.contains('mcpackBases')) given.put('mcpackBases', {})
  given = given.getCompound('mcpackBases')
  // До первой эпохи чертежей нет: база прибережёт его до следующей зачистки
  var first = epoch >= 1 && !given.getBoolean(b.key)
  var team = []
  server.players.forEach(p => {
    if (p.level === level && !p.isSpectator() && !p.isFake() && baseDistance(b, p) <= BASE_CREDIT) team.push(p)
  })
  if (killer && !killer.isFake() && team.indexOf(killer) < 0) team.push(killer)
  if (team.length === 0) return
  var spurs = ECO_BOUNTY[Math.max(0, Math.min(5, server.persistentData.getInt('epoch')))] * tier.spurs
  if (!first && epoch >= 1) spurs = Math.floor(spurs / 2)
  var guns = baseRandomGuns(epoch, tier.blueprints)
  var owner = killer && !killer.isFake() ? killer : team[0]
  if (first) {
    given.putBoolean(b.key, true)
    guns.forEach(g => owner.give(Item.of('mcpack:blueprint_' + g)))
    BASE_PARTS[epoch].forEach(p => owner.give(Item.of(p[0], p[1] * tier.parts)))
  } else if (epoch === 0) {
    BASE_PARTS[0].forEach(p => owner.give(Item.of(p[0], p[1] * tier.parts)))
  }
  if (BASE_KINDS[b.id][1] === 'large' && epoch >= REPORT_EPOCH) owner.give(Item.of('mcpack:raider_report'))
  if (st.getBoolean('generalKilled')) {
    st.putBoolean('generalKilled', false)
    generalReward(level, b, owner, team, given)
  }
  team.forEach(p => {
    ecoPay(p, spurs)
    if (BASE_KINDS[b.id][1] !== 'hq' && !planetOfBase(b)) questGrant(p, 'base_' + BASE_KINDS[b.id][1])
    if (epoch >= 1) baseGiveAmmo(p, guns[0], tier.ammo)
    p.tell(Text.green(BASE_KINDS[b.id][0] + ' — зачищено! ').append(Text.gold('+' + spurs + ' сп.')).append(Text.gray(first ? ' Чертежи и детали забрал ' + owner.username + '.' : '')))
  })
  if (planetOfBase(b)) planetCleared(level, b, team)
  console.info('[bases] ' + b.key + ': зачищена, участников ' + team.length + ', чертежи ' + first)
}

function baseFind(level, key, player) {
  var hit = null
  basesNear(level, player, 160).forEach(b => { if (b.key === key) hit = b })
  return hit
}

ServerEvents.tick(event => {
  if (event.server.tickCount % 40 !== 20) return
  event.server.players.forEach(p => {
    var level = p.level
    if (p.isSpectator() || (level !== event.server.overworld() && !PLANETS[String(level.dimension)])) return
    try {
      basesNear(level, p, BASE_WAKE).forEach(b => baseVisit(level, p, b))
    } catch (e) { console.error('[bases] ' + e) }
  })
})

EntityEvents.death('minecraft:pillager', event => {
  var mob = event.entity
  var key = mob.persistentData.getString('mcpackBase')
  if (!key) return
  var st = baseState(event.server, key)
  if (st.getString('state') !== 'active') return
  if (mob.persistentData.getBoolean('mcpackGeneral')) {
    st.putBoolean('general', false)
    st.putBoolean('generalKilled', true)
  } else st.putInt('killed', st.getInt('killed') + 1)
  if (mob.persistentData.getBoolean('mcpackBaseCaptain')) st.putInt('captainsKilled', st.getInt('captainsKilled') + 1)
  var left = baseLeft(st)
  if (left.captains > 0 || left.kills > 0 || left.general) return
  var b = baseFind(event.level, key, mob)
  if (b) baseClear(event.level, b, event.source.player)
})

// Аванпост и замки сами бесконечно плодят разбойников: их заменяет гарнизон.
function baseNoNatural(event) {
  if (String(event.type) !== 'NATURAL') return
  var hit = false
  basesInChunk(event.level, Math.floor(event.x / 16), Math.floor(event.z / 16)).forEach(() => { hit = true })
  if (hit) event.cancel()
}
EntityEvents.checkSpawn('minecraft:pillager', event => baseNoNatural(event))
EntityEvents.checkSpawn('minecraft:vindicator', event => baseNoNatural(event))

function baseCommand(ctx, action) {
  try {
    var src = ctx.source
    var player = src.player
    var list = basesNear(src.level, player, 96)
    if (list.length === 0) {
      src.sendSystemMessage(Text.gray('Рядом баз нет'))
      return 1
    }
    list.forEach(b => {
      var st = baseState(src.server, b.key)
      if (action === 'reset') src.server.persistentData.getCompound('mcpackGarrisons').remove(b.key)
      if (action === 'clear' && st.getString('state') === 'active') baseClear(src.level, b, player)
      src.sendSystemMessage(Text.of(BASE_KINDS[b.id][0] + ' [' + b.x0 + ' ' + b.y0 + ' ' + b.z0 + '] ' + (action === 'reset' ? 'сброшена' : String(baseState(src.server, b.key)))))
    })
  } catch (err) {
    ctx.source.sendSystemMessage(Text.red('/base: ' + err))
  }
  return 1
}

ServerEvents.commandRegistry(event => {
  var Commands = event.commands
  event.register(Commands.literal('base')
    .requires(src => src.hasPermission(2))
    .executes(ctx => baseCommand(ctx, 'info'))
    .then(Commands.literal('reset').executes(ctx => baseCommand(ctx, 'reset')))
    .then(Commands.literal('clear').executes(ctx => baseCommand(ctx, 'clear')))
  )
})
