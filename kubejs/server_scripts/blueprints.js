// Откуда берутся чертежи оружия (сами чертежи — startup_scripts/weapons_items.js).
// 1) Капитан разбойников, убитый игроком: шанс на чертёж текущей эпохи. Не больше 5 попыток в игровой
//    день на игрока — столько же, сколько оплачивается капитанов в economy.js, чтобы не фармили аванпост.
// 2) База разбойников: первый открытый сундук с добычей даёт один чертёж текущей эпохи, один раз на базу.
//    База определяется по структуре мира, а не по таблице лута: на базах Pillagers Arise таблицы чужие.
const BP_CAPTAIN_CHANCE = { 1: 0.35, 2: 0.35, 3: 0.35, 4: 0.20 }
const BP_CAPTAIN_ROLLS = 5
const BP_STRUCTURES = /^(create_pillagers_arise:.+|minecraft:pillager_outpost)$/
const BpRegistries = Java.loadClass('net.minecraft.core.registries.Registries')

// Случайная модель текущей эпохи; в эпоху 0 чертежей нет, в эпоху 5 пока как в 4.
function bpRandom(server) {
  var epoch = Math.min(4, server.persistentData.getInt('epoch'))
  if (epoch < 1) return null
  var guns = global.mcpackWeapons.guns
  var pool = []
  for (var i = 0; i < guns.length; i++) if (guns[i][0] === epoch) pool.push(guns[i][2])
  return Item.of('mcpack:blueprint_' + pool[Math.floor(Math.random() * pool.length)])
}

EntityEvents.death('minecraft:pillager', event => {
  var mob = event.entity
  var killer = event.source.player
  if (!killer || killer.isFake()) return
  if (!mob.isPatrolLeader() && String(mob.getItemBySlot('head').id) !== 'minecraft:white_banner') return
  var used = ecoCounters(event.server, killer)
  if (used.getInt('blueprintRolls') >= BP_CAPTAIN_ROLLS) return
  used.putInt('blueprintRolls', used.getInt('blueprintRolls') + 1)
  var chance = BP_CAPTAIN_CHANCE[Math.min(4, event.server.persistentData.getInt('epoch'))] || 0
  if (Math.random() >= chance) return
  mob.block.popItem(bpRandom(event.server))
})

// Ключ базы («id структуры@чанк начала»), внутри которой стоит блок, или null.
function bpBaseKey(level, pos) {
  var manager = level.structureManager()
  var registry = level.registryAccess().registryOrThrow(BpRegistries.STRUCTURE)
  var found = null
  manager.getAllStructuresAt(pos).keySet().forEach(structure => {
    var id = String(registry.getKey(structure))
    if (found || !BP_STRUCTURES.test(id)) return
    var start = manager.getStructureAt(pos, structure)
    if (start.isValid()) found = id + '@' + start.getChunkPos().x + ',' + start.getChunkPos().z
  })
  return found
}

function bpOpenLoot(event) {
  var player = event.player
  if (String(event.hand) !== 'MAIN_HAND' || player.isFake() || player.isSpectator()) return
  var chest = event.block.entity
  if (!chest || typeof chest.getLootTable !== 'function' || !chest.getLootTable()) return
  var data = event.server.persistentData
  if (data.getInt('epoch') < 1) return
  var key = bpBaseKey(event.level, event.block.pos)
  if (!key) return
  if (!data.contains('mcpackBases')) data.put('mcpackBases', {})
  var bases = data.getCompound('mcpackBases')
  if (bases.getBoolean(key)) return
  bases.putBoolean(key, true)
  chest.unpackLootTable(player)
  var item = bpRandom(event.server)
  for (var i = 0; i < chest.getContainerSize(); i++) {
    if (chest.getItem(i).isEmpty()) {
      chest.setItem(i, item)
      return
    }
  }
  event.block.popItem(item)
}

BlockEvents.rightClicked(event => bpOpenLoot(event))
