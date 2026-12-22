// Броня. Zrikon's Military Armor: вместо незерита на кузнечном столе — механические крафтеры Create.
// Лёгкая — сталь (эпоха 3), средняя, полная и лётная — сталь и пластик (эпоха 4). Цвет задаёт шерсть.
// Поножи и ботинки у всех трёх классов общие (в моде отдельных нет).
const ZA = 'zrikons_military_armor:'
const ZA_COLORS = [
  { wool: 'minecraft:green_wool', light: ['spec_ops_light_helmet', 'spec_ops_light_chestplate'], middle: ['spec_ops_middle_helmet_helmet', 'spec_ops_middle_helmet_chestplate'], full: 'spec_ops_full_' },
  { wool: 'minecraft:white_wool', light: ['spec_ops_light_winter_helmet', 'spec_ops_light_winter_chestplate'], middle: ['spec_ops_full_helmet_winter_helmet', 'spec_ops_full_helmet_winter_chestplate'], full: 'spec_ops_full_winter_' },
  { wool: 'minecraft:black_wool', light: ['spec_ops_light_black_helmet', 'spec_ops_light_black_chestplate'], middle: ['spec_ops_middle_helmet_black_helmet', 'spec_ops_middle_helmet_black_chestplate'], full: 'military_armor_spec_ops_black_' }
]
const ZA_SHAPES = {
  light: { helmet: ['SSS', 'SWS'], chestplate: ['S S', 'SWS', 'LWL'] },
  middle: { helmet: ['PSP', 'SWS'], chestplate: ['S S', 'SWS', 'PSP', 'PSP'] },
  full: { helmet: ['PSP', 'SWS', 'PGP'], chestplate: ['PS SP', 'PSWSP', 'PSSSP', ' PSP '], leggings: ['SWS', 'S S', 'L L'], boots: ['S S', 'LWL'] },
  pilot: { helmet: ['LPL', 'LGL'], chestplate: ['L L', 'LPL', 'LPL'], leggings: ['LPL', 'L L', 'L L'], boots: ['L L', 'LPL'] }
}
const ZA_KEYS = { S: 'tfmg:heavy_plate', P: 'tfmg:plastic_sheet', L: 'minecraft:leather', G: 'minecraft:tinted_glass' }

// Фэнтезийные наборы Immersive Armors в сборке не нужны; остаются Steampunk и Heavy.
const IMM_CUT = /^immersive_armors:(bone|divine|prismarine|robe|slime|warrior|wither|wooden)_/

ServerEvents.recipes(event => {
  event.remove({ mod: 'zrikons_military_armor' })
  event.remove({ output: IMM_CUT })
  var craft = (id, pattern, wool) => {
    var key = {}
    pattern.join('').split('').forEach(c => {
      if (c !== ' ') key[c] = { item: c === 'W' ? wool : ZA_KEYS[c] }
    })
    event.custom({
      type: 'create:mechanical_crafting', accept_mirrored: true, category: 'misc',
      pattern: pattern, key: key, result: { count: 1, id: ZA + id }, show_notification: false
    }).id('mcpack:armor/' + id)
  }
  ZA_COLORS.forEach(c => {
    craft(c.light[0], ZA_SHAPES.light.helmet, c.wool)
    craft(c.light[1], ZA_SHAPES.light.chestplate, c.wool)
    craft(c.middle[0], ZA_SHAPES.middle.helmet, c.wool)
    craft(c.middle[1], ZA_SHAPES.middle.chestplate, c.wool)
    for (var part in ZA_SHAPES.full) craft(c.full + part, ZA_SHAPES.full[part], c.wool)
  })
  for (var p in ZA_SHAPES.pilot) craft('pilot_suite_' + p, ZA_SHAPES.pilot[p], null)
})
