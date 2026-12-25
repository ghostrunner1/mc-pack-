// Veinminer, Smelting и Magnetic (Enchantments Expansion) со всеми рудами и кирками.
// Мод — датапак: он узнаёт руду и кирку по спискам ванильных id. Сами функции мода (жила, износ, опыт, переплавка)
// работают как раньше; в kubejs/data/{veinminer,smelting}_enchantment из них убрана привязка к minecraft: и добавлено модовое сырьё.
// Жилу ищет этот скрипт, от места сломанного блока: сам мод брал место ближайшего свежего предмета и промахивался,
// если рядом что-то сыпалось (ферма, бур). Его запуск отключён пустой функцией veinminer/use.
const EO_EXTRA_ORES = ['expandeddelight:salt_ore', 'expandeddelight:deepslate_salt_ore']  // руды без тега c:ores
const EO_PICKAXES = ['create_confectionery:candy_cane_pickaxe']                            // кирки без тега minecraft:pickaxes

const EO_MAX_VEIN = 1000  // защита от зависания, природные жилы намного меньше

// Обычная и глубинная руда — одна жила
function eoFamily(id) {
  return id.replace(':deepslate_', ':')
}

function eoSound(id) {
  if (id.indexOf(':deepslate_') >= 0) return 'deepslate'
  if (id.startsWith('minecraft:nether_')) return 'nether_ore'
  return id == 'minecraft:ancient_debris' ? 'ancient_debris' : 'stone'
}

// Все блоки той же руды, которые касаются друг друга гранью, ребром или углом
function eoVein(level, x, y, z, id) {
  var family = eoFamily(id), seen = {}, found = [], queue = [[x, y, z]]
  seen[x + ' ' + y + ' ' + z] = true
  while (queue.length > 0 && found.length < EO_MAX_VEIN) {
    var c = queue.shift()
    for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) for (var dz = -1; dz <= 1; dz++) {
      var nx = c[0] + dx, ny = c[1] + dy, nz = c[2] + dz
      var key = nx + ' ' + ny + ' ' + nz
      if (seen[key]) continue
      seen[key] = true
      var nid = String(level.getBlock(nx, ny, nz).id)
      if (eoFamily(nid) != family) continue
      found.push({ x: nx, y: ny, z: nz, id: nid })
      queue.push([nx, ny, nz])
    }
  }
  return found
}

ServerEvents.tags('item', event => {
  EO_PICKAXES.forEach(id => { if (Item.exists(id)) event.add('minecraft:pickaxes', id) })
})

BlockEvents.broken(event => {
  var p = event.player
  if (!p || p.isFake() || p.isCreative()) return
  var tool = p.mainHandItem
  if (tool.isEmpty() || !tool.isEnchanted()) return
  var s = event.server
  var name = p.username
  if (!String(tool.id).startsWith('minecraft:')) {
    s.runCommandSilent('scoreboard players add ' + name + ' magnetic_enchantment.player.use.iron_pickaxe 1')
    if (tool.hasTag('minecraft:pickaxes')) s.runCommandSilent('scoreboard players add ' + name + ' smelting_enchantments.use.iron_pickaxe 1')
  }
  if (!tool.hasTag('minecraft:pickaxes') || p.isCrouching() || !tool.hasEnchantment('veinminer_enchantment:veinminer', 1)) return
  var b = event.block
  var id = String(b.id)
  if (!b.hasTag('c:ores') && EO_EXTRA_ORES.indexOf(id) < 0) return
  if (!p.hasCorrectToolForDrops(b.blockState)) return
  var x = b.x, y = b.y, z = b.z
  var level = event.level
  var dim = String(b.dimension)
  s.scheduleInTicks(1, () => {
    if (String(level.getBlock(x, y, z).id) == id) return
    eoVein(level, x, y, z, id).forEach(v => {
      var run = 'execute in ' + dim + ' as ' + name + ' if predicate veinminer_enchantment:veinminer positioned ' + v.x + ' ' + v.y + ' ' + v.z + ' run '
      s.runCommandSilent(run + 'item modify entity @s weapon.mainhand veinminer_enchantment:damage')
      s.runCommandSilent(run + 'function veinminer_enchantment:veinminer/detected {"block":"' + v.id + '","type":"' + eoSound(v.id) + '"}')
    })
  })
})
