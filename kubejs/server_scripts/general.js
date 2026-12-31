// Штаб разбойников и Генерал.
// Донесения падают за зачистку крупных баз (с эпохи 3), три штуки и пустая карта — сводка, ПКМ по ней даёт
// карту к ближайшему собору. С эпохи 4 в соборе вместе с гарнизоном (bases.js) сидит Генерал: 200 здоровья,
// три фазы. Первая победа над ним открывает эпоху 5, победа над Генералом в хроме (он приходит с эпохи 5) — эпоху 6. Сейф и фуражка — один раз с каждого собора.
// Состояние — в mcpackGarrisons базы: general (жив ли), generalCame (уже приходил), generalPhase.
const GENERAL_EPOCH = 4
const REPORT_EPOCH = 3
const GENERAL_HEALTH = 200
const GENERAL_SPURS = 12       // во сколько раз больше награды за капитана
const GENERAL_GUNS = { 1: 'ai_awp', 2: 'fn_evolys', 3: 'pkm' }  // AA-12 в упор убивает в полной броне за полсекунды
const GENERAL_ARMOR = ['mcpack:general_cap', 'fracturepoint:insurgency_commander_chestplate', 'fracturepoint:beta7_leggings', 'fracturepoint:beta7_boots']
const GENERAL_HELPERS = 6
const GENERAL_LINES = {
  1: 'Кто пустил сюда этих? Снять их!',
  2: 'Резерв, ко мне! Подавить огнём!',
  3: 'Хватит. Я сам с вами разберусь.'
}
// С эпохи 5 Генерал приходит в хроме (импланты Chromeware ставит ChromeBoss из mcpack-fixes).
// armor: броня с имплантами упирается в потолок 30, и пули почти не берут; минус возвращает урон по нему к разумному.
// Штанов и ботинок на нём нет: видны киберноги (limbs), а их защита возвращена в armor и toughness.
// Берсерк ему не давать: на 11 секунд он делает владельца неуязвимым. Щиты вблизи и второе сердце тоже отсеиваем.
const GENERAL_CHROME = { epoch: 5, health: 250, armor: -19, toughness: 7, limbs: 'LEFT_LEG,RIGHT_LEG,BODY', metal: 0x454B54, trim: 0x343941, build: 'GUN', tier: 5, need: 'sandevistan', avoid: 'second_heart,optical_camo,countershell,peripheral_inverse,proxishield' }
const GENERAL_CHROME_LINES = {
  1: 'Думали, похоронили? Меня собрали заново.',
  2: 'Половина меня из стали. Чем бить будете? Резерв, огонь!',
  3: 'Хватит. Отключаю болевой порог.'
}
const ChromeBoss = Java.loadClass('ru.oleg.fixes.ChromeBoss')
const GENERAL_LIVE = {}        // ключ базы → { mob, bar }: только на время работы сервера
const HqTagKey = Java.loadClass('net.minecraft.tags.TagKey')
const HqMapItem = Java.loadClass('net.minecraft.world.item.MapItem')
const HqMapData = Java.loadClass('net.minecraft.world.level.saveddata.maps.MapItemSavedData')
const HqMapIcons = Java.loadClass('net.minecraft.world.level.saveddata.maps.MapDecorationTypes')
const HqBossBar = Java.loadClass('net.minecraft.server.level.ServerBossEvent')
const HqBarColor = Java.loadClass('net.minecraft.world.BossEvent$BossBarColor')
const HqBarStyle = Java.loadClass('net.minecraft.world.BossEvent$BossBarOverlay')

ServerEvents.recipes(event => {
  event.shapeless('mcpack:hq_plan', ['mcpack:raider_report', 'mcpack:raider_report', 'mcpack:raider_report', 'minecraft:map']).id('mcpack:hq_plan')
  global.mcpackWeapons.guns.forEach(g => {
    if (g[0] === 4) event.stonecutting('mcpack:blueprint_' + g[2], 'mcpack:general_case').id('mcpack:general_case/' + g[2])
  })
})

ItemEvents.rightClicked('mcpack:hq_plan', event => {
  var player = event.player
  var level = event.level
  if (level.isClientSide()) return
  if (level !== event.server.overworld()) {
    player.tell(Text.gray('Отсюда штаб не найти, вернитесь в обычный мир.'))
    return
  }
  var tag = HqTagKey.create(BpRegistries.STRUCTURE, BaseLocation.fromNamespaceAndPath('mcpack', 'raider_hq'))
  var pos = level.findNearestMapStructure(tag, player.blockPosition(), 8, false)
  if (!pos) {
    player.tell(Text.gray('В этих краях штаба нет.'))
    return
  }
  var key = 'create_pillagers_arise:cathedral_create@' + (pos.getX() >> 4) + ',' + (pos.getZ() >> 4)
  var st = baseState(event.server, key)
  var wait = st.getString('state') === 'cleared' ? BASE_RESPAWN_DAYS - (baseDay(event.server) - st.getInt('day')) : 0
  if (wait > 0) {
    player.tell(Text.gray('Ближайший штаб разбит, разбойники вернутся туда дней через ' + wait + '. Сводка ещё пригодится.'))
    return
  }
  var map = HqMapItem.create(level, pos.getX(), pos.getZ(), 2, true, true)
  HqMapItem.renderBiomePreviewMap(level, map)
  HqMapData.addTargetDecoration(map, pos, '+', HqMapIcons.RED_X)
  map.setCustomName(Text.red('Штаб разбойников').italic(false))
  event.item.shrink(1)
  player.give(map)
  player.tell(Text.gold('Штаб разбойников: X ' + pos.getX() + ', Z ' + pos.getZ() + '.').append(Text.gray(event.server.persistentData.getInt('epoch') < GENERAL_EPOCH ? ' Генерал появится там в эпоху нефти.' : ' Говорят, там сам Генерал.')))
})

function generalEquip(mob, phase) {
  mob.setItemSlot(EquipmentSlot.MAINHAND, makeGun(GENERAL_GUNS[phase]))
  mob.setDropChance(EquipmentSlot.MAINHAND, 0)
}

function generalSay(level, mob, text) {
  level.server.players.forEach(p => {
    if (p.level === level && p.distanceToSqr(mob) < 80 * 80) p.tell(Text.red('Генерал: ').append(Text.white(text)))
  })
}

function generalSpawn(level, b, st, anchors) {
  var cx = (b.x0 + b.x1) / 2
  var cz = (b.z0 + b.z1) / 2
  // Ближе к середине собора, а не у входа
  var near = anchors.slice().sort((p, q) => Math.hypot(p.getX() - cx, p.getZ() - cz) - Math.hypot(q.getX() - cx, q.getZ() - cz))
  var spot = null
  for (var i = 0; i < near.length && !spot; i++) spot = baseSpotNear(level, near[i])
  if (!spot) spot = baseSpotOutside(level, b)
  if (!spot) return
  var mob = EntityType.PILLAGER.create(level)
  mob.setPos(spot.getX() + 0.5, spot.getY(), spot.getZ() + 0.5)
  mob.finalizeSpawn(level, level.getCurrentDifficultyAt(spot), MobSpawnType.STRUCTURE, null)
  mob.persistentData.putBoolean('epochArmed', true)
  mob.persistentData.putString('mcpackBase', b.key)
  mob.persistentData.putBoolean('mcpackGeneral', true)
  mob.setPersistenceRequired()
  mob.restrictTo(spot, 24)
  mob.setCustomName(Text.red('Генерал'))
  mob.setCustomNameVisible(true)
  mob.setAttributeBaseValue('minecraft:generic.max_health', GENERAL_HEALTH)
  mob.setAttributeBaseValue('minecraft:generic.follow_range', 48)
  mob.setAttributeBaseValue('minecraft:generic.knockback_resistance', 0.6)
  mob.setHealth(GENERAL_HEALTH)
  var slots = [EquipmentSlot.HEAD, EquipmentSlot.CHEST, EquipmentSlot.LEGS, EquipmentSlot.FEET]
  var chrome = level.server.persistentData.getInt('epoch') >= GENERAL_CHROME.epoch
  for (var s = 0; s < (chrome ? 2 : 4); s++) {
    mob.setItemSlot(slots[s], Item.of(GENERAL_ARMOR[s]))
    mob.setDropChance(slots[s], 0)
  }
  generalEquip(mob, 1)
  ChromeBoss.plain(mob)
  if (chrome) {
    mob.persistentData.putBoolean('mcpackChrome', true)
    mob.setAttributeBaseValue('minecraft:generic.max_health', GENERAL_CHROME.health)
    mob.setAttributeBaseValue('minecraft:generic.armor', GENERAL_CHROME.armor)
    mob.setAttributeBaseValue('minecraft:generic.armor_toughness', GENERAL_CHROME.toughness)
    console.info('[general] хром: ' + ChromeBoss.outfit(mob, GENERAL_CHROME.build, GENERAL_CHROME.tier, false, GENERAL_CHROME.need, GENERAL_CHROME.avoid))
    ChromeBoss.look(mob, GENERAL_CHROME.limbs, GENERAL_CHROME.metal, GENERAL_CHROME.trim)
  }
  if (!level.addFreshEntity(mob)) return
  st.putBoolean('general', true)
  st.putBoolean('generalChrome', chrome)
  st.putBoolean('generalCame', true)
  st.putInt('generalPhase', 1)
  st.putBoolean('generalMet', false)
  console.info('[general] ' + b.key + ': Генерал в штабе ' + spot.getX() + ' ' + spot.getY() + ' ' + spot.getZ())
}

function generalArrive(level, b, st, anchors) {
  if (BASE_KINDS[b.id][1] !== 'hq' || st.getBoolean('generalCame')) return
  if (level.server.persistentData.getInt('epoch') < GENERAL_EPOCH) return
  generalSpawn(level, b, st, anchors || baseAnchors(level, b, []))
}

function generalFind(level, b) {
  var hit = null
  level.getEntitiesWithin(AABB.of(b.x0 - 48, b.y0 - 24, b.z0 - 48, b.x1 + 48, b.y1 + 24, b.z1 + 48)).forEach(e => {
    if (e.persistentData.getBoolean('mcpackGeneral') && e.isAlive()) hit = e
  })
  return hit
}

// Вызывается из bases.js, пока рядом с живым штабом есть игрок
function generalWatch(level, b, st) {
  if (!st.getBoolean('general') || GENERAL_LIVE[b.key]) return
  var mob = generalFind(level, b)
  if (!mob) return
  // Генерал мог появиться до того, как этот флаг завели
  if (mob.persistentData.getBoolean('mcpackChrome')) st.putBoolean('generalChrome', true)
  var bar = new HqBossBar(Text.red('Генерал'), HqBarColor.RED, HqBarStyle.NOTCHED_6)
  GENERAL_LIVE[b.key] = { mob: mob, bar: bar }
}

function generalPhase(level, key, mob, st) {
  var lines = mob.persistentData.getBoolean('mcpackChrome') ? GENERAL_CHROME_LINES : GENERAL_LINES
  if (!st.getBoolean('generalMet') && mob.getTarget() && mob.getTarget().isPlayer()) {
    st.putBoolean('generalMet', true)
    generalSay(level, mob, lines[1])
  }
  var part = mob.getHealth() / mob.getMaxHealth()
  var want = part > 0.66 ? 1 : part > 0.33 ? 2 : 3
  var phase = Math.max(1, st.getInt('generalPhase'))
  if (want <= phase) return
  st.putInt('generalPhase', want)
  generalEquip(mob, want)
  generalSay(level, mob, lines[want])
  if (phase < 2) {
    for (var i = 0; i < GENERAL_HELPERS; i++) {
      var spot = baseSpotNear(level, mob.blockPosition())
      // Резерв в счёт гарнизона не входит
      if (spot) baseSpawnGuard(level, spot, '', false)
    }
  }
  if (want === 3) mob.potionEffects.add('minecraft:speed', 24000, 0, false, false)
}

ServerEvents.tick(event => {
  if (event.server.tickCount % 10 !== 3) return
  var level = event.server.overworld()
  Object.keys(GENERAL_LIVE).forEach(key => {
    var g = GENERAL_LIVE[key]
    var st = baseState(event.server, key)
    if (!g.mob.isAlive() || g.mob.isRemoved() || !st.getBoolean('general')) {
      g.bar.removeAllPlayers()
      delete GENERAL_LIVE[key]
      return
    }
    try {
      generalPhase(level, key, g.mob, st)
      g.bar.setProgress(Math.max(0, Math.min(1, g.mob.getHealth() / g.mob.getMaxHealth())))
      event.server.players.forEach(p => {
        if (p.level === level && p.distanceToSqr(g.mob) < 48 * 48) g.bar.addPlayer(p)
        else g.bar.removePlayer(p)
      })
    } catch (e) { console.error('[general] ' + e) }
  })
})

// Генерал убит: награда всем участникам, легендарный чертёж — убившему, сейф и фуражка — ему же, один раз с собора
function generalReward(level, b, killer, team, given) {
  var server = level.server
  var first = !given.getBoolean('general:' + b.key)
  given.putBoolean('general:' + b.key, true)
  var spurs = ECO_BOUNTY[Math.max(0, Math.min(5, server.persistentData.getInt('epoch')))] * GENERAL_SPURS
  if (!first) spurs = Math.floor(spurs / 2)
  team.forEach(p => {
    ecoPay(p, spurs)
    questGrant(p, 'general')
  })
  if (first) {
    killer.give(Item.of('mcpack:general_case'))
    killer.give(Item.of('mcpack:general_cap'))
  }
  killer.give(bpLegend())
  server.tell(Text.gold('★ Генерал разбойников убит! ').append(Text.white(team.map(p => String(p.username)).join(', '))).append(Text.gold(' — по ' + spurs + ' сп. каждому.')))
  reachEpoch(server, baseState(server, b.key).getBoolean('generalChrome') ? 6 : 5, killer)
}

// Возвращение Генерала. Собор заселяется, только когда к нему подошли (bases.js), поэтому срок считаем здесь
// по сохранённым базам, чанки ради этого не грузим. Сообщаем один раз за возвращение: generalBack — уже объявили,
// generalSeen — кто видел; остальным покажем при входе, пока Генерал жив.
function generalBackText(st, key) {
  var at = key.split('@')[1].split(',')
  var x = st.contains('cx') ? st.getInt('cx') : Number(at[0]) * 16 + 8
  var z = st.contains('cz') ? st.getInt('cz') : Number(at[1]) * 16 + 8
  return Text.red('★ Генерал вернулся в штаб: ').append(Text.gold('X ' + x + ', Z ' + z + '.')).append(Text.gray(st.getBoolean('generalBackChrome') ? ' Говорят, теперь он весь в хроме.' : ''))
}

function generalShow(server, player, st, key) {
  var seen = st.getCompound('generalSeen')
  if (seen.getBoolean(String(player.uuid))) return
  seen.putBoolean(String(player.uuid), true)
  st.put('generalSeen', seen)
  player.tell(generalBackText(st, key))
  server.runCommandSilent('execute as ' + player.username + ' at @s run playsound minecraft:item.goat_horn.sound.2 master @s ~ ~ ~ 0.8 0.7')
}

function generalKeys(server) {
  var out = []
  baseStates(server).getAllKeys().forEach(k => {
    var kind = BASE_KINDS[String(k).split('@')[0]]
    if (kind && kind[1] === 'hq') out.push(String(k))
  })
  return out
}

// Генерал ждёт в штабе: уже сидит там или придёт, как только к штабу подойдут
function generalWaits(server, st) {
  if (st.getString('state') !== 'cleared') return st.getBoolean('general') || (st.getString('state') === 'new' && !st.getBoolean('generalCame'))
  return baseDay(server) - st.getInt('day') >= BASE_RESPAWN_DAYS
}

function generalReturns(server) {
  var epoch = server.persistentData.getInt('epoch')
  if (epoch < GENERAL_EPOCH) return
  var given = server.persistentData.getCompound('mcpackBases')
  generalKeys(server).forEach(key => {
    if (!given.getBoolean('general:' + key)) return
    var st = baseState(server, key)
    if (st.getBoolean('generalBack')) return
    // /time set откатывает счёт дней назад, как в bases.js
    if (st.getString('state') === 'cleared' && baseDay(server) < st.getInt('day')) st.putInt('day', baseDay(server))
    if (!generalWaits(server, st)) return
    var at = key.split('@')[1].split(',')
    var cx = Number(at[0]) * 16 + 8
    var cz = Number(at[1]) * 16 + 8
    var box = st.contains('x0') ? { x0: st.getInt('x0'), z0: st.getInt('z0'), x1: st.getInt('x1'), z1: st.getInt('z1') } : { x0: cx - 48, z0: cz - 48, x1: cx + 48, z1: cz + 48 }
    // Там живёт игрок — Генерал не придёт
    if (st.getString('state') === 'cleared' && baseHasHome(server, box)) return
    st.putBoolean('generalBack', true)
    st.putBoolean('generalBackChrome', epoch >= GENERAL_CHROME.epoch)
    st.put('generalSeen', {})
    console.info('[general] ' + key + ': Генерал вернулся, объявлено')
    server.players.forEach(p => generalShow(server, p, st, key))
  })
}

ServerEvents.tick(event => {
  if (event.server.tickCount % 200 !== 57) return
  try { generalReturns(event.server) } catch (e) { console.error('[general] возвращение: ' + e) }
})

PlayerEvents.loggedIn(event => {
  var player = event.player
  var server = event.server
  server.scheduleInTicks(100, () => {
    try {
      if (player.isRemoved() || player.isFake()) return
      generalKeys(server).forEach(key => {
        var st = baseState(server, key)
        if (st.getBoolean('generalBack') && generalWaits(server, st)) generalShow(server, player, st, key)
      })
    } catch (e) { console.error('[general] вход: ' + e) }
  })
})
