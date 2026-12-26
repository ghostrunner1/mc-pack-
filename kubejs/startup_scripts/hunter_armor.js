// Броня охотников Vampirism: родной плащ (17–26 защиты за комплект) обгонял спецназ, а собирается с самого начала.
// Защита за комплект: плащ 12 / 15 / 20, броня скорости 7 / 11 / 12. Твёрдость (плащ 8, лучшая броня скорости 8)
// и прибавка к скорости (5 / 10 / 15 % за часть) родные: при замене атрибутов их надо указать заново.
// Порядок частей: шлем, нагрудник, поножи, ботинки.
const HUNTER_PARTS = [['head', 'helmet', 'head'], ['chest', 'chestplate', 'chest'], ['legs', 'leggings', 'legs'], ['feet', 'boots', 'feet']]
const HUNTER_ARMOR = {
  hunter_coat: { normal: [[2, 5, 4, 1], 2, 0], enhanced: [[2, 6, 5, 2], 2, 0], ultimate: [[3, 8, 6, 3], 2, 0] },
  armor_of_swiftness: { normal: [[1, 3, 2, 1], 0, 0.05], enhanced: [[2, 5, 3, 1], 0, 0.1], ultimate: [[2, 5, 4, 1], 2, 0.15] }
}

ItemEvents.modification(event => {
  if (!Platform.isLoaded('vampirism')) return
  for (var set in HUNTER_ARMOR) for (var tier in HUNTER_ARMOR[set]) for (var i = 0; i < 4; i++) hunterModify(event, set, tier, i)
})

function hunterModify(event, set, tier, i) {
  var part = HUNTER_PARTS[i], s = HUNTER_ARMOR[set][tier]
  var id = 'minecraft:armor.' + part[1]
  event.modify('vampirism:' + set + '_' + part[0] + '_' + tier, item => {
    item.addAttributeModifier('minecraft:generic.armor', { id: id, amount: s[0][i], operation: 'add_value' }, part[2])
    if (s[1] > 0) item.addAttributeModifier('minecraft:generic.armor_toughness', { id: id, amount: s[1], operation: 'add_value' }, part[2])
    if (s[2] > 0) item.addAttributeModifier('minecraft:generic.movement_speed', { id: id, amount: s[2], operation: 'add_multiplied_total' }, part[2])
  })
}
