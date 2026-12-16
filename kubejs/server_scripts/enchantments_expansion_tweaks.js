// Enchantments Expansion: ограничения под прогрессию сборки.
// Projectile Deflection (отражает все снаряды, возможно и пули TaCZ) убран отовсюду.
// Vision (вечное ночное зрение) не выпадает со стола, из лута и торговли: книгу позже выдадим через Create/базы.
const EE_BLOCKED = [
  'projectile_deflection_enchantment:projectile_deflection',
  'vision_enchantment:vision'
]
const EE_SOURCES = [
  'minecraft:in_enchanting_table',
  'minecraft:on_random_loot',
  'minecraft:on_traded_equipment',
  'minecraft:tradeable',
  'minecraft:treasure'
]
ServerEvents.tags('enchantment', event => {
  EE_SOURCES.forEach(tag => EE_BLOCKED.forEach(id => event.remove(tag, id)))
})
