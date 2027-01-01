// Мини-боссы разбойников, с эпохи 3.
// Килла — с РПК, ведёт каждый третий налёт на базу игроков (raids.js). Тагилла — с кувалдой, сидит на крупных базах (bases.js).
// Награда каждому, кто был рядом: четыре награды за капитана. Чертёж текущей эпохи (в эпоху 5 — легендарный) и редкий трофей — убившему.
// Киберпсих — с эпохи 5, одиночка в хроме Chromeware: примерно раз в четыре дня приходит ночью и нападает на всё живое (psycho.js).
// Метка босса — persistentData.mcpackBoss, по ней его узнают остальные скрипты.
// Админу: /epoch killa, /epoch tagilla, /epoch psycho.
const BOSS_EPOCH = 3
const BOSS_SPURS = 4           // во сколько раз больше награды за капитана
const BOSS_TROPHY = 0.1
const BOSS_CREDIT = 64         // в каком радиусе от босса игрок считается участником
const BOSS_KINDS = {
  killa: {
    name: 'Килла', mob: 'pillager', health: { 3: 100, 4: 130, 5: 160 }, trophy: 'fracturepoint:killa_helmet',
    armor: ['killa_helmet', 'killa_chestplate', 'beta7_leggings', 'beta7_boots']
  },
  // Урон с учётом брони своей эпохи: примерно 4–6 за удар (замер: ССО в эпоху 4 — 4)
  tagilla: {
    name: 'Тагилла', mob: 'vindicator', health: { 3: 120, 4: 150, 5: 180 }, trophy: 'fracturepoint:tagilla_molot',
    armor: ['tagilla_helmet', 'tagilla_chestplate', 'tagilla_leggings', 'beta7_boots'],
    damage: { 3: 14, 4: 17, 5: 25 }, speed: 0.4
  },
  psycho: {
    name: 'Киберпсих', mob: 'pillager', epoch: 5, health: { 5: 200 }, gun: 'cyber_armorer:carnage_guts',
    armor: [null, 'beta7_chestplate', 'beta7_leggings', 'beta7_boots'],
    chrome: { armor: -16, build: 'GUN_MANTIS', tier: 5, psycho: true, need: 'sandevistan,mantis_blades', avoid: 'second_heart,optical_camo,countershell,proxishield' }
  }
}
const TAGILLA_CHANCE = 0.25
const BOSS_LIVE = {}           // uuid → { mob, bar }: только на время работы сервера

function bossSpawn(level, pos, kind, home) {
  var k = BOSS_KINDS[kind]
  var epoch = Math.max(k.epoch || BOSS_EPOCH, Math.min(5, level.server.persistentData.getInt('epoch')))
  var mob = (k.mob === 'vindicator' ? EntityType.VINDICATOR : EntityType.PILLAGER).create(level)
  mob.setPos(pos.getX() + 0.5, pos.getY(), pos.getZ() + 0.5)
  mob.finalizeSpawn(level, level.getCurrentDifficultyAt(pos), MobSpawnType.STRUCTURE, null)
  mob.persistentData.putBoolean('epochArmed', true)
  mob.persistentData.putString('mcpackBoss', kind)
  mob.setPersistenceRequired()
  if (home) mob.restrictTo(pos, 32)
  mob.setCustomName(Text.red(k.name))
  mob.setCustomNameVisible(true)
  mob.setAttributeBaseValue('minecraft:generic.max_health', k.health[epoch])
  mob.setAttributeBaseValue('minecraft:generic.follow_range', 48)
  mob.setAttributeBaseValue('minecraft:generic.knockback_resistance', 0.5)
  // Кувалда сама добавляет 9 к урону
  if (k.damage) mob.setAttributeBaseValue('minecraft:generic.attack_damage', k.damage[epoch] - 9)
  if (k.speed) mob.setAttributeBaseValue('minecraft:generic.movement_speed', k.speed)
  mob.setHealth(k.health[epoch])
  var slots = [EquipmentSlot.HEAD, EquipmentSlot.CHEST, EquipmentSlot.LEGS, EquipmentSlot.FEET]
  for (var s = 0; s < 4; s++) {
    if (!k.armor[s]) continue
    mob.setItemSlot(slots[s], Item.of('fracturepoint:' + k.armor[s]))
    mob.setDropChance(slots[s], 0)
  }
  mob.setItemSlot(EquipmentSlot.MAINHAND, kind === 'tagilla' ? Item.of(k.trophy) : makeGun(k.gun || 'rpk'))
  mob.setDropChance(EquipmentSlot.MAINHAND, 0)
  if (k.chrome) mob.setAttributeBaseValue('minecraft:generic.armor', k.chrome.armor)
  if (k.chrome) console.info('[bosses] хром: ' + ChromeBoss.outfit(mob, k.chrome.build, k.chrome.tier, k.chrome.psycho, k.chrome.need, k.chrome.avoid))
  if (!level.addFreshEntity(mob)) return null
  console.info('[bosses] ' + k.name + ' (Э' + epoch + ') ' + pos.getX() + ' ' + pos.getY() + ' ' + pos.getZ())
  return mob
}

// Вызывается из bases.js при заселении базы. В счёт гарнизона Тагилла не входит: базу можно зачистить и без него.
function bossTagillaArrive(level, b, anchors) {
  if (!/^(large|mars)$/.test(BASE_KINDS[b.id][1]) || level.server.persistentData.getInt('epoch') < BOSS_EPOCH) return false
  if (planetFinal(level.server) === b.key || Math.random() >= TAGILLA_CHANCE) return false
  var spot = null
  for (var i = 0; i < 8 && !spot && anchors.length > 0; i++) spot = baseSpotNear(level, anchors[Math.floor(Math.random() * anchors.length)])
  if (!spot) spot = baseSpotOutside(level, b)
  if (!spot) return false
  return bossSpawn(level, spot, 'tagilla', true) !== null
}

// Срабатывает и при появлении, и при загрузке с диска: после перезапуска полоска здоровья возвращается
function bossWatch(event) {
  var mob = event.entity
  if (event.level.isClientSide()) return
  var k = BOSS_KINDS[String(mob.persistentData.getString('mcpackBoss'))]
  if (!k) return
  var id = String(mob.uuid)
  if (BOSS_LIVE[id]) BOSS_LIVE[id].bar.removeAllPlayers()
  BOSS_LIVE[id] = { mob: mob, bar: new HqBossBar(Text.red(k.name), HqBarColor.RED, HqBarStyle.PROGRESS) }
}
EntityEvents.spawned('minecraft:pillager', event => bossWatch(event))
EntityEvents.spawned('minecraft:vindicator', event => bossWatch(event))

ServerEvents.tick(event => {
  if (event.server.tickCount % 10 !== 6) return
  for (var id in BOSS_LIVE) {
    var live = BOSS_LIVE[id]
    var mob = live.mob
    if (!mob.isAlive() || mob.isRemoved()) {
      live.bar.removeAllPlayers()
      delete BOSS_LIVE[id]
      continue
    }
    live.bar.setProgress(Math.max(0, Math.min(1, mob.getHealth() / mob.getMaxHealth())))
    event.server.players.forEach(p => {
      if (p.level === mob.level && p.distanceToSqr(mob) < 40 * 40) live.bar.addPlayer(p)
      else live.bar.removePlayer(p)
    })
  }
})

function bossKilled(event) {
  var mob = event.entity
  var k = BOSS_KINDS[String(mob.persistentData.getString('mcpackBoss'))]
  if (!k) return
  var server = event.server
  var killer = event.source.player
  if (killer && killer.isFake()) killer = null
  var team = []
  server.players.forEach(p => {
    if (p.level === mob.level && !p.isSpectator() && p.distanceToSqr(mob) <= BOSS_CREDIT * BOSS_CREDIT) team.push(p)
  })
  if (killer && !team.some(p => String(p.uuid) === String(killer.uuid))) team.push(killer)
  if (team.length === 0) return
  var owner = killer || team[0]
  var spurs = ECO_BOUNTY[Math.max(0, Math.min(5, server.persistentData.getInt('epoch')))] * BOSS_SPURS
  team.forEach(p => {
    ecoPay(p, spurs)
    questGrant(p, String(mob.persistentData.getString('mcpackBoss')))
  })
  var plan = server.persistentData.getInt('epoch') >= 5 ? bpLegend() : bpRandom(server)
  if (plan) owner.give(plan)
  var trophy = k.trophy && Math.random() < BOSS_TROPHY
  if (trophy) owner.give(Item.of(k.trophy))
  server.tell(Text.gold('★ ' + k.name + ' убит! ').append(Text.white(team.map(p => String(p.username)).join(', '))).append(Text.gold(' — по ' + spurs + ' сп. каждому.' + (trophy ? ' Трофей забрал ' + owner.username + '!' : ''))))
}
EntityEvents.death('minecraft:pillager', event => bossKilled(event))
EntityEvents.death('minecraft:vindicator', event => bossKilled(event))

function bossCommand(ctx, kind) {
  try {
    bossSpawn(ctx.source.level, BaseBlockPos.containing(ctx.source.position), kind, true)
    ctx.source.sendSystemMessage(Text.of(BOSS_KINDS[kind].name + ' призван'))
  } catch (err) { ctx.source.sendSystemMessage(Text.red('/epoch ' + kind + ': ' + err)) }
  return 1
}
