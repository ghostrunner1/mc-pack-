// Zrikon's Military Armor: мод выставляет броне прочность 0, поэтому она ломается с первого попадания.
// Даём прочность как у незерита (множитель 37). Часть брони определяем по концу id:
// прежний вариант через item.item.getType() молча ничего не менял.
// Защита / твёрдость / стойкость к отбрасыванию за комплект: лёгкий 18/6/0, средний 20/10/0.2, полный 22/16/0.4,
// лётный 14/2/0. Поножи и ботинки у классов общие. Рецепты — server_scripts/armor.js.
const ZA_PARTS = {
  helmet: { damage: 407, light: [3, 1, 0], middle: [3, 3, 0.1], full: [4, 6, 0.2], pilot: [2, 0.5, 0] },
  chestplate: { damage: 592, light: [6, 1, 0], middle: [8, 3, 0.1], full: [9, 6, 0.2], pilot: [6, 0.5, 0] },
  leggings: { damage: 555, light: [6, 2, 0], middle: [6, 2, 0], full: [6, 2, 0], pilot: [4, 0.5, 0] },
  boots: { damage: 481, light: [3, 2, 0], middle: [3, 2, 0], full: [3, 2, 0], pilot: [2, 0.5, 0] }
}
const ZA_CLASSES = {
  light: 'spec_ops_light_.*',
  middle: '(spec_ops_middle_.*|spec_ops_full_helmet_winter_)',
  full: '(spec_ops_full_|spec_ops_full_winter_|military_armor_spec_ops_.*)',
  pilot: 'pilot_suite_'
}

ItemEvents.modification(event => {
  for (var part in ZA_PARTS) {
    for (var cls in ZA_CLASSES) zaModify(event, part, cls)
  }
})

function zaModify(event, part, cls) {
  var p = ZA_PARTS[part]
  var s = p[cls]
  var slot = { helmet: 'head', chestplate: 'chest', leggings: 'legs', boots: 'feet' }[part]
  event.modify(new RegExp('^zrikons_military_armor:' + ZA_CLASSES[cls] + part + '$'), item => {
    item.setMaxDamage(p.damage)
    var id = 'minecraft:armor.' + part
    var mods = [['minecraft:generic.armor', s[0]], ['minecraft:generic.armor_toughness', s[1]], ['minecraft:generic.knockback_resistance', s[2]]]
    mods.forEach(m => {
      if (m[1] > 0) item.addAttributeModifier(m[0], { id: id, amount: m[1], operation: 'add_value' }, slot)
    })
  })
}
