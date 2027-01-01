// Налёты на базу игроков, с эпохи 3: раз в RAID_DAYS игровых дней отряд появляется в стороне и идёт прямо к базе.
// База — место, где стоит кровать игрока в обычном мире. Налёт начинается днём и только если рядом с кроватью кто-то есть,
// иначе ждёт. За минуту приходит предупреждение. Каждый третий налёт вместо капитана ведёт Килла (bosses.js).
// Отряд ничего не ломает: гранатомётов у него нет (epochs.js), стекло от его пуль не бьётся (startup_scripts/raid_glass.js).
// Состояние: persistentData.mcpackRaids (passed — сколько дней прошло с последнего налёта, day — день прошлой проверки, count — сколько налётов было).
// Тем же кодом идут налёты на Луне и Марсе (planets.js): там свой отряд и свой счёт дней.
// Админу: /epoch raid — налёт прямо сейчас, /epoch raid killa — с Киллой, /epoch raid when — когда следующий и чего не хватает.
const RAID_EPOCH = 3
const RAID_DAYS = 5
const RAID_SQUAD = [6, 8]
const RAID_KILLA_EACH = 3
const RAID_HOME = 32           // так близко к кровати кто-то должен быть
// Расстояние от кровати, на котором появляется отряд, и сколько блоков должно быть до игроков.
// Второй и третий вариант — для малой дальности прорисовки, когда дальние чанки не загружены.
const RAID_FROM = [[60, 80, 40], [44, 60, 32], [28, 44, 20]]
const RAID_WARN_TICKS = 1200
const RAID_LIMIT_TICKS = 18000 // через 15 минут недобитые уходят
const RaidBed = Java.loadClass('net.minecraft.world.level.block.BedBlock')
const RAID_LIVE = { raid: null }

function raidData(server) {
  var d = server.persistentData
  if (!d.contains('mcpackRaids')) d.put('mcpackRaids', { day: baseDay(server), passed: 0, count: 0 })
  return d.getCompound('mcpackRaids')
}

function raidTell(level, home, text) {
  level.server.players.forEach(p => {
    if (p.level === level && Math.hypot(p.getX() - home.getX(), p.getZ() - home.getZ()) < 160) p.tell(text)
  })
}

// Кровати игроков, рядом с которыми сейчас кто-то есть
function raidHomes(level) {
  var out = []
  level.server.players.forEach(p => {
    var bed = p.getRespawnPosition()
    if (!bed || String(p.getRespawnDimension().location()) !== String(level.dimension)) return
    if (!level.hasChunk(bed.getX() >> 4, bed.getZ() >> 4) || !(level.getBlockState(bed).getBlock() instanceof RaidBed)) return
    var near = level.server.players.some(q => q.level === level && !q.isSpectator() && !q.isCreative() && q.distanceToSqr(bed.getX(), bed.getY(), bed.getZ()) < RAID_HOME * RAID_HOME)
    if (near) out.push(bed)
  })
  return out
}

function raidSurface(level, x, z) {
  if (!level.hasChunk(x >> 4, z >> 4)) return null
  var pos = new BaseBlockPos(x, level.getHeight(BaseHeightmap.MOTION_BLOCKING_NO_LEAVES, x, z), z)
  return baseCanStand(level, pos) ? pos : null
}

function raidPlace(level, home) {
  for (var i = 0; i < RAID_FROM.length * 60; i++) {
    var from = RAID_FROM[Math.floor(i / 60)]
    var a = Math.random() * Math.PI * 2
    var r = from[0] + Math.random() * (from[1] - from[0])
    var x = Math.floor(home.getX() + Math.cos(a) * r)
    var z = Math.floor(home.getZ() + Math.sin(a) * r)
    var pos = raidSurface(level, x, z)
    if (!pos || Math.abs(pos.getY() - home.getY()) > 40) continue
    // Не на глазах у игрока, но и не там, где мобы стоят на месте
    if (!level.isPositionEntityTicking(pos)) continue
    if (level.server.players.some(p => p.level === level && p.distanceToSqr(x, pos.getY(), z) < from[2] * from[2])) continue
    return pos
  }
  return null
}

function raidMember(level, pos, id, captain) {
  var mob = EntityType.PILLAGER.create(level)
  mob.setPos(pos.getX() + 0.5, pos.getY(), pos.getZ() + 0.5)
  mob.finalizeSpawn(level, level.getCurrentDifficultyAt(pos), MobSpawnType.EVENT, null)
  if (captain) mob.setPatrolLeader(true)
  mob.setPersistenceRequired()
  mob.persistentData.putString('mcpackRaid', id)
  mob.setAttributeBaseValue('minecraft:generic.follow_range', 40)
  return level.addFreshEntity(mob) ? mob : null
}

function raidSpawn(level, home, killa) {
  var place = raidPlace(level, home)
  if (!place) return false
  var id = String(level.server.tickCount) + ':' + Math.floor(Math.random() * 1e6)
  var planet = PLANETS[String(level.dimension)]
  var squad = planet ? planet.squad : RAID_SQUAD
  var need = squad[0] + Math.floor(Math.random() * (squad[1] - squad[0] + 1))
  var mobs = []
  RAID_LIVE.raid = { id: id, level: level, phase: 'go', home: home, since: level.server.tickCount, mobs: mobs, killa: killa }
  if (killa) {
    var boss = bossSpawn(level, place, 'killa', false)
    if (boss) {
      boss.persistentData.putString('mcpackRaid', id)
      mobs.push(boss)
    }
  } else {
    var cap = raidMember(level, place, id, true)
    if (cap) mobs.push(cap)
  }
  for (var i = 0; i < need * 4 && mobs.length < need + 1; i++) {
    var spot = raidSurface(level, place.getX() + Math.floor(Math.random() * 13) - 6, place.getZ() + Math.floor(Math.random() * 13) - 6)
    var m = spot ? raidMember(level, spot, id, false) : null
    if (m) mobs.push(m)
  }
  console.info('[raids] налёт на ' + home.getX() + ' ' + home.getZ() + ': бойцов ' + mobs.length + (killa ? ', Килла' : '') + ', от ' + place.getX() + ' ' + place.getZ())
  return mobs.length > 0
}

function raidSide(home, mob) {
  var dx = mob.getX() - home.getX()
  var dz = mob.getZ() - home.getZ()
  return Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'востока' : 'запада') : (dz > 0 ? 'юга' : 'севера')
}

// Ведём сами: ванильный патруль ходит в случайные точки
function raidMarch(level, raid, mob) {
  var target = mob.getTarget()
  if (target && target.isAlive()) return
  var dx = raid.home.getX() + 0.5 - mob.getX()
  var dz = raid.home.getZ() + 0.5 - mob.getZ()
  var dist = Math.hypot(dx, dz)
  if (dist < 48) {
    var prey = null
    level.server.players.forEach(p => {
      if (p.level !== level || p.isSpectator() || p.isCreative() || !p.isAlive()) return
      var d = p.distanceToSqr(mob)
      if (d < 40 * 40 && (!prey || d < prey.d) && mob.hasLineOfSight(p)) prey = { d: d, p: p }
    })
    if (prey) {
      mob.setTarget(prey.p)
      return
    }
  }
  if (dist < 8) return
  var step = Math.min(1, 16 / dist)
  var side = (Math.random() - 0.5) * 6
  var x = Math.floor(mob.getX() + dx * step + side)
  var z = Math.floor(mob.getZ() + dz * step - side)
  if (!level.hasChunk(x >> 4, z >> 4)) return
  mob.getNavigation().moveTo(x + 0.5, level.getHeight(BaseHeightmap.MOTION_BLOCKING_NO_LEAVES, x, z), z + 0.5, 1.0)
}

function raidGo(level, raid) {
  var left = raid.mobs.filter(m => m.isAlive() && !m.isRemoved())
  raid.mobs.forEach(m => {
    if (m.isRemoved() && !m.isDeadOrDying()) raid.lost = true
  })
  if (left.length === 0) {
    if (!raid.lost) {
      raidTell(level, raid.home, Text.green('Налёт отбит!'))
      level.server.players.forEach(p => {
        if (p.level === level && !p.isSpectator() && Math.hypot(p.getX() - raid.home.getX(), p.getZ() - raid.home.getZ()) < 160) questGrant(p, 'raid')
      })
    }
    RAID_LIVE.raid = null
    return
  }
  if (level.server.tickCount - raid.since > RAID_LIMIT_TICKS) {
    left.forEach(m => m.discard())
    raidTell(level, raid.home, Text.gray('Налётчики отступили.'))
    RAID_LIVE.raid = null
    return
  }
  left.forEach(m => raidMarch(level, raid, m))
}

function raidWarn(level, home, killa) {
  RAID_LIVE.raid = { level: level, phase: 'warn', home: home, since: level.server.tickCount, killa: killa }
  raidTell(level, home, Text.red('⚔ Дозорные заметили отряд разбойников: через минуту будут у базы.').append(killa ? Text.darkRed(' Их ведёт Килла!') : Text.of('')))
}

// Дни копим сами: /time set возвращает мир в день 0, и простая разница дней обнулилась бы
function raidDays(server) {
  var d = raidData(server)
  var day = baseDay(server)
  if (day > d.getInt('day')) d.putInt('passed', d.getInt('passed') + day - d.getInt('day'))
  if (day !== d.getInt('day')) d.putInt('day', day)
  return d.getInt('passed')
}

function raidDaytime(level) {
  var hour = Number(level.getDayTime()) % 24000
  return hour >= 1000 && hour <= 9000
}

function raidPlan(level) {
  var server = level.server
  if (server.persistentData.getInt('epoch') < RAID_EPOCH) return
  if (raidDays(server) < RAID_DAYS || !raidDaytime(level) || String(server.getWorldData().getDifficulty()) === 'PEACEFUL') return
  var homes = raidHomes(level)
  if (homes.length === 0) return
  raidWarn(level, homes[Math.floor(Math.random() * homes.length)], (raidData(server).getInt('count') + 1) % RAID_KILLA_EACH === 0)
}

function raidWhen(ctx) {
  var server = ctx.source.server
  var level = server.overworld()
  var say = (ok, text) => ctx.source.sendSystemMessage(ok ? Text.green('✔ ' + text) : Text.red('✘ ' + text))
  try {
    var epoch = server.persistentData.getInt('epoch')
    var passed = epoch < RAID_EPOCH ? 0 : raidDays(server)
    if (RAID_LIVE.raid) ctx.source.sendSystemMessage(Text.gold(RAID_LIVE.raid.phase === 'warn' ? 'Налёт начнётся меньше чем через минуту' : 'Налёт уже идёт'))
    say(epoch >= RAID_EPOCH, 'Эпоха ' + epoch + ' (нужна ' + RAID_EPOCH + ' или выше)')
    say(passed >= RAID_DAYS, 'Прошло дней: ' + passed + ' из ' + RAID_DAYS)
    say(raidDaytime(level), 'Сейчас день')
    say(String(server.getWorldData().getDifficulty()) !== 'PEACEFUL', 'Сложность не мирная')
    say(raidHomes(level).length > 0, 'Игрок в выживании не дальше ' + RAID_HOME + ' блоков от своей кровати (в ней надо было лечь)')
  } catch (err) { ctx.source.sendSystemMessage(Text.red('/epoch raid when: ' + err)) }
  return 1
}

ServerEvents.tick(event => {
  if (event.server.tickCount % 20 !== 11) return
  try {
    var raid = RAID_LIVE.raid
    var level = raid ? raid.level : event.server.overworld()
    if (raid && raid.phase === 'go') raidGo(level, raid)
    else if (raid && event.server.tickCount - raid.since >= RAID_WARN_TICKS) {
      RAID_LIVE.raid = null
      if (raidSpawn(level, raid.home, raid.killa)) {
        if (PLANETS[String(level.dimension)]) planetRaided(event.server, String(level.dimension))
        else {
          var d = raidData(event.server)
          d.putInt('day', baseDay(event.server))
          d.putInt('passed', 0)
          d.putInt('count', d.getInt('count') + 1)
        }
        raidTell(level, raid.home, Text.red('⚔ Налёт! Отряд идёт с ' + raidSide(raid.home, RAID_LIVE.raid.mobs[0]) + '.'))
      } else console.warn('[raids] негде поставить отряд у ' + raid.home)
    } else if (!raid && event.server.tickCount % 600 === 11) raidPlan(level)
  } catch (e) { console.error('[raids] ' + e) }
})

// Недобитые из прошлого запуска сервера: их налёт забыт, убираем
EntityEvents.spawned('minecraft:pillager', event => {
  var id = String(event.entity.persistentData.getString('mcpackRaid'))
  if (!id || event.level.isClientSide()) return
  if (!RAID_LIVE.raid || RAID_LIVE.raid.id !== id) event.cancel()
})

function raidCommand(ctx, killa) {
  try {
    var level = PLANETS[String(ctx.source.level.dimension)] ? ctx.source.level : ctx.source.server.overworld()
    if (RAID_LIVE.raid) {
      ctx.source.sendSystemMessage(Text.gray('Налёт уже идёт'))
      return 1
    }
    if (String(level.server.getWorldData().getDifficulty()) === 'PEACEFUL') {
      ctx.source.sendSystemMessage(Text.red('Мирная сложность: разбойники сразу исчезнут'))
      return 1
    }
    var ok = raidSpawn(level, BaseBlockPos.containing(ctx.source.position), killa)
    ctx.source.sendSystemMessage(ok ? Text.red('⚔ Налёт! Отряд идёт с ' + raidSide(RAID_LIVE.raid.home, RAID_LIVE.raid.mobs[0]) + '.') : Text.gray('Рядом негде поставить отряд'))
  } catch (err) { ctx.source.sendSystemMessage(Text.red('/epoch raid: ' + err)) }
  return 1
}
