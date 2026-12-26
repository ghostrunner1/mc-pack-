// Откуда берутся чертежи оружия (сами чертежи — startup_scripts/weapons_items.js).
// 1) Капитан разбойников, убитый игроком: шанс на чертёж текущей эпохи. Не больше 5 попыток в игровой
//    день на игрока — столько же, сколько оплачивается капитанов в economy.js, чтобы не фармили аванпост.
// 2) База разбойников: чертежи дают за зачистку гарнизона, один раз на базу (server_scripts/bases.js).
const BP_CAPTAIN_CHANCE = { 1: 0.35, 2: 0.35, 3: 0.35, 4: 0.20, 5: 0.20 }
const BP_CAPTAIN_ROLLS = 5
const BpRegistries = Java.loadClass('net.minecraft.core.registries.Registries')

// 3) Легендарные (эпоха 5): Генерал (general.js), Килла и Тагилла (bosses.js).

// Случайная обычная модель текущей эпохи; в эпоху 0 чертежей нет.
function bpRandom(server) {
  var epoch = Math.min(5, server.persistentData.getInt('epoch'))
  if (epoch < 1) return null
  var guns = global.mcpackWeapons.guns
  var pool = []
  for (var i = 0; i < guns.length; i++) if (guns[i][0] === epoch && !guns[i][6]) pool.push(guns[i][2])
  return Item.of('mcpack:blueprint_' + pool[Math.floor(Math.random() * pool.length)])
}

function bpLegend() {
  var pool = global.mcpackWeapons.guns.filter(g => g[6])
  return Item.of('mcpack:blueprint_' + pool[Math.floor(Math.random() * pool.length)][2])
}

EntityEvents.death('minecraft:pillager', event => {
  var mob = event.entity
  var killer = event.source.player
  if (!killer || killer.isFake()) return
  if (!mob.isPatrolLeader() && String(mob.getItemBySlot('head').id) !== 'minecraft:white_banner') return
  var used = ecoCounters(event.server, killer)
  if (used.getInt('blueprintRolls') >= BP_CAPTAIN_ROLLS) return
  used.putInt('blueprintRolls', used.getInt('blueprintRolls') + 1)
  var chance = BP_CAPTAIN_CHANCE[Math.min(5, event.server.persistentData.getInt('epoch'))] || 0
  if (Math.random() >= chance) return
  mob.block.popItem(bpRandom(event.server))
})
