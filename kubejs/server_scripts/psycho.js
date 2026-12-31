// Киберпсих, с эпохи 5: примерно раз в PSYCHO_DAYS игровых дней ночью появляется недалеко от случайного игрока.
// Сам босс (здоровье, хром, пушка, награда) — в bosses.js, нападать на всё живое его заставляет Chromeware.
// Рядом с кроватями, колокольнями деревень, колониями MineColonies и базами разбойников не появляется; кто дома — того не трогает.
// Состояние: persistentData.mcpackPsycho (passed — дней прошло, day — день прошлой проверки). Срок ухода — на самом мобе (mcpackLeave).
// Админу: /epoch psycho — призвать рядом, /epoch psycho hunt — выпустить на охоту по всем правилам, кроме дней и ночи.
const PSYCHO_EPOCH = 5
const PSYCHO_DAYS = 4
const PSYCHO_STAY = 18000      // через 15 минут уходит
const PSYCHO_SAFE = 64         // сколько блоков должно быть до кроватей, деревень и колоний
const PSYCHO_FROM = [[60, 80, 40], [44, 60, 32]]  // от, до, сколько до других игроков
const PsychoPoi = Java.loadClass('net.minecraft.world.entity.ai.village.poi.PoiTypes')
const PsychoOccupancy = Java.loadClass('net.minecraft.world.entity.ai.village.poi.PoiManager$Occupancy')
const PsychoColonies = Platform.isLoaded('minecolonies') ? Java.loadClass('com.minecolonies.api.colony.IColonyManager') : null

function psychoData(server) {
  var d = server.persistentData
  if (!d.contains('mcpackPsycho')) d.put('mcpackPsycho', { day: baseDay(server), passed: 0 })
  return d.getCompound('mcpackPsycho')
}

// Дни копим сами: /time set возвращает мир в день 0 (как в raids.js)
function psychoDays(server) {
  var d = psychoData(server)
  var day = baseDay(server)
  if (day > d.getInt('day')) d.putInt('passed', d.getInt('passed') + day - d.getInt('day'))
  if (day !== d.getInt('day')) d.putInt('day', day)
  return d.getInt('passed')
}

function psychoSafePlace(level, pos, radius) {
  var homes = level.getPoiManager().getCountInRange(t => t.is(PsychoPoi.HOME) || t.is(PsychoPoi.MEETING), pos, radius, PsychoOccupancy.ANY)
  if (Number(homes) > 0) return true
  if (!PsychoColonies) return false
  for (var dx = -1; dx <= 1; dx++) {
    for (var dz = -1; dz <= 1; dz++) {
      if (PsychoColonies.getInstance().isCoordinateInAnyColony(level, pos.offset(dx * radius, 0, dz * radius))) return true
    }
  }
  return false
}

function psychoPrey(level) {
  return level.server.players.filter(p => p.level === level && p.isAlive() && !p.isSpectator() && !p.isCreative() && !psychoSafePlace(level, p.blockPosition(), PSYCHO_SAFE))
}

function psychoPlace(level, player) {
  for (var i = 0; i < PSYCHO_FROM.length * 40; i++) {
    var from = PSYCHO_FROM[Math.floor(i / 40)]
    var a = Math.random() * Math.PI * 2
    var r = from[0] + Math.random() * (from[1] - from[0])
    var x = Math.floor(player.getX() + Math.cos(a) * r)
    var z = Math.floor(player.getZ() + Math.sin(a) * r)
    var pos = raidSurface(level, x, z)
    if (!pos || !level.isPositionEntityTicking(pos) || basesInChunk(level, x >> 4, z >> 4).length > 0) continue
    if (level.server.players.some(p => p.level === level && p.distanceToSqr(x, pos.getY(), z) < from[2] * from[2])) continue
    if (!psychoSafePlace(level, pos, PSYCHO_SAFE)) return pos
  }
  return null
}

function psychoHunt(level) {
  var prey = psychoPrey(level)
  if (prey.length === 0) return null
  var player = prey[Math.floor(Math.random() * prey.length)]
  var pos = psychoPlace(level, player)
  if (!pos) return null
  var mob = bossSpawn(level, pos, 'psycho', false)
  if (!mob) return null
  mob.persistentData.putLong('mcpackLeave', Number(level.time) + PSYCHO_STAY)
  level.server.tell(Text.red('⚠ Киберпсих вышел на охоту').append(Text.gold(' к ' + { востока: 'востоку', запада: 'западу', юга: 'югу', севера: 'северу' }[raidSide(player.blockPosition(), mob)] + ' от ' + player.username + '.')).append(Text.gray(' Он бросается на всё живое.')))
  return mob
}

ServerEvents.tick(event => {
  var server = event.server
  if (server.tickCount % 20 !== 13) return
  var level = server.overworld()
  try {
    for (var id in BOSS_LIVE) {
      var mob = BOSS_LIVE[id].mob
      if (String(mob.persistentData.getString('mcpackBoss')) !== 'psycho' || !mob.isAlive() || mob.isRemoved()) continue
      var leave = Number(mob.persistentData.getLong('mcpackLeave'))
      if (leave > 0 && Number(mob.level.time) > leave) {
        mob.discard()
        server.tell(Text.gray('Киберпсих скрылся.'))
        continue
      }
      if (leave > 0) psychoMarch(level, mob)
    }
    if (server.tickCount % 600 !== 13 || server.persistentData.getInt('epoch') < PSYCHO_EPOCH) return
    var hour = Number(level.getDayTime()) % 24000
    if (psychoDays(server) < PSYCHO_DAYS || hour < 13000 || hour > 20000 || String(server.getWorldData().getDifficulty()) === 'PEACEFUL') return
    if (psychoHunt(level)) psychoData(server).putInt('passed', 0)
  } catch (e) { console.error('[psycho] ' + e) }
})

// Пока никого не видит — идёт к ближайшему игроку, но не к домам
function psychoMarch(level, mob) {
  var target = mob.getTarget()
  if ((target && target.isAlive()) || mob.level !== level) return
  var near = null
  level.server.players.forEach(p => {
    if (p.level !== level || !p.isAlive() || p.isSpectator() || p.isCreative()) return
    var d = p.distanceToSqr(mob)
    if (d < 128 * 128 && (!near || d < near.d)) near = { d: d, p: p }
  })
  if (!near) return
  var dist = Math.max(1, Math.sqrt(near.d))
  var step = Math.min(1, 16 / dist)
  var x = Math.floor(mob.getX() + (near.p.getX() - mob.getX()) * step)
  var z = Math.floor(mob.getZ() + (near.p.getZ() - mob.getZ()) * step)
  if (!level.hasChunk(x >> 4, z >> 4)) return
  var pos = new BaseBlockPos(x, level.getHeight(BaseHeightmap.MOTION_BLOCKING_NO_LEAVES, x, z), z)
  if (psychoSafePlace(level, pos, 40)) return
  mob.getNavigation().moveTo(x + 0.5, pos.getY(), z + 0.5, 1.0)
}

function psychoCommand(ctx) {
  try {
    var mob = psychoHunt(ctx.source.server.overworld())
    ctx.source.sendSystemMessage(mob ? Text.of('Киберпсих: ' + mob.blockPosition().toShortString()) : Text.gray('Некого искать или негде поставить: все рядом с кроватями, деревнями или колониями'))
  } catch (err) { ctx.source.sendSystemMessage(Text.red('/epoch psycho hunt: ' + err)) }
  return 1
}
