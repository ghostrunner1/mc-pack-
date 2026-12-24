// Veinminer, Smelting и Magnetic (Enchantments Expansion) со всеми рудами и кирками.
// Мод — датапак: он узнаёт руду и кирку по спискам ванильных id. Сами функции мода (жила, износ, опыт, переплавка)
// работают как раньше; в kubejs/data/{veinminer,smelting}_enchantment из них убрана привязка к minecraft: и добавлено модовое сырьё.
// Здесь — только запуск: модовая кирка засчитывается моду как железная, модовая руда запускает жилу.
const EO_EXTRA_ORES = ['expandeddelight:salt_ore', 'expandeddelight:deepslate_salt_ore']  // руды без тега c:ores
const EO_PICKAXES = ['create_confectionery:candy_cane_pickaxe']                            // кирки без тега minecraft:pickaxes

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
    if (tool.hasTag('minecraft:pickaxes')) {
      s.runCommandSilent('scoreboard players add ' + name + ' veinminer_enchantment.player.use.iron_pickaxe 1')
      s.runCommandSilent('scoreboard players add ' + name + ' smelting_enchantments.use.iron_pickaxe 1')
    }
  }
  var b = event.block
  var id = String(b.id)
  if (id.startsWith('minecraft:') || !tool.hasTag('minecraft:pickaxes')) return
  if (!b.hasTag('c:ores') && EO_EXTRA_ORES.indexOf(id) < 0) return
  if (!p.hasCorrectToolForDrops(b.blockState)) return
  var at = b.x + ' ' + b.y + ' ' + b.z
  var dim = String(b.dimension)
  s.scheduleInTicks(1, () => {
    s.runCommandSilent('execute in ' + dim + ' unless block ' + at + ' ' + id + ' as ' + name + ' if predicate veinminer_enchantment:veinminer unless predicate veinminer_enchantment:is_sneaking positioned ' + at +
      ' run function veinminer_enchantment:veinminer/mine {"block":"' + id + '","type":"stone"}')
  })
})
