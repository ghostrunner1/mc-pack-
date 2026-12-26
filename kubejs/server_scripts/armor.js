// Броня Fracture Point: родные рецепты (верстак баллистики, пресс) вырезаны, комплекты собираются на механических крафтерах Create.
// «Ратник» — сталь (эпоха 3), ФСБ и ССО — сталь и пластик (эпоха 4), Beta 7 и командир повстанцев — алюминий, пластик и печатные платы (эпоха 5).
// Форма и наплечники ничего не защищают, это внешний вид. Статы — config/fracturepoint-server.toml.
// Без рецепта намеренно: бронеплиты, рюкзаки, щит, медицина, другой камуфляж, вещи Киллы и Тагиллы.
const FP = 'fracturepoint:'
const FP_KEYS = {
  S: 'tfmg:heavy_plate', P: 'tfmg:plastic_sheet', L: 'minecraft:leather', G: 'minecraft:tinted_glass', A: 'tfmg:aluminum_sheet',
  C: 'tfmg:circuit_board', B: 'create:brass_sheet', E: 'create:electron_tube', R: 'minecraft:redstone', U: 'create:copper_sheet', Q: 'minecraft:amethyst_shard'
}
const FP_WOOL = { green: 'minecraft:green_wool', brown: 'minecraft:brown_wool', sand: 'minecraft:light_gray_wool', black: 'minecraft:black_wool', gray: 'minecraft:gray_wool' }
const FP_CRAFTS = {
  // Эпоха 3
  ratnik_helmet: ['green', 'SSS', 'SWS'],
  ratnik_chestplate: ['green', 'S S', 'SWS', 'LWL'],
  ratnik_leggings: ['green', 'SWS', 'S S', 'L L'],
  ratnik_boots: ['green', 'S S', 'LWL'],
  // Эпоха 4
  fsb_soldier_helmet: ['brown', 'PSP', 'SWS'],
  fsb_soldier_chestplate: ['brown', 'S S', 'SWS', 'PSP', 'PSP'],
  fsb_leggings: ['brown', 'SWS', 'S S', 'P P'],
  fsb_boots: ['brown', 'S S', 'PWP'],
  sso_soldier_helmet: ['sand', 'PSP', 'SWS', 'PGP'],
  sso_squad_leader_helmet: ['sand', 'PSP', 'SWS', 'PBP'],
  sso_soldier_chestplate: ['sand', 'PS SP', 'PSWSP', 'PSSSP', ' PSP '],
  sso_soldier_leggings: ['sand', 'SWS', 'S S', 'P P'],
  sso_boots: ['sand', 'S S', 'PWP'],
  nvg_goggles: [null, 'PEP', 'GBG'],
  nvg_battery: [null, 'U', 'R', 'U'],
  ballistics_bench: [null, 'BBB', 'SES'],
  // Эпоха 5
  rys_t_black_helmet: ['black', 'PAP', 'AWA', 'PCP'],
  beta7_nvg_helmet: ['black', 'PAP', 'AWA', 'BCB'],
  beta7_chestplate: ['black', 'PA AP', 'PAWAP', 'PACAP', ' PAP '],
  beta7_leggings: ['black', 'AWA', 'P P', 'A A'],
  beta7_boots: ['black', 'A A', 'PWP'],
  insurgency_commander_helmet: ['gray', 'SAS', 'AWA', 'SCS'],
  insurgency_commander_chestplate: ['gray', 'SA AS', 'SAWAS', 'SCACS', 'PSASP'],
  thermal_goggles: [null, 'PCP', 'GAG', 'QEQ'],
  // Внешний вид
  ratnik_uniform: ['green', 'W W', 'WLW', 'WWW'],
  fsb_uniform: ['brown', 'W W', 'WLW', 'WWW'],
  sso_uniform: ['sand', 'W W', 'WLW', 'WWW'],
  beta7_uniform: ['black', 'W W', 'WLW', 'WWW'],
  insurgency_commander_uniform: ['gray', 'W W', 'WLW', 'WWW'],
  sso_shoulderpads: ['sand', 'P P', 'W W'],
  beta7_shoulderpads: ['black', 'P P', 'W W'],
  insurgency_commander_shoulderpads: ['gray', 'P P', 'W W']
}

// Фэнтезийные наборы Immersive Armors в сборке не нужны; остаются Steampunk и Heavy.
const IMM_CUT = /^immersive_armors:(bone|divine|prismarine|robe|slime|warrior|wither|wooden)_/

ServerEvents.recipes(event => {
  event.remove({ type: 'fracturepoint:ballistics_bench' })
  // Батарейка прибора на 50 000 единиц: родная зарядка просила бы 100 красных блоков, у нас хватает четырёх
  event.remove({ type: 'fracturepoint:battery_charge' })
  event.custom({
    type: 'fracturepoint:battery_charge', battery: { item: FP + 'nvg_battery' }, catalyst: { item: 'minecraft:redstone_block' },
    energyPerCatalyst: 12500, processTime: 300
  }).id('mcpack:armor/battery_charge')
  event.remove({ type: 'fracturepoint:industrial_press' })
  event.remove({ mod: 'fracturepoint', type: 'minecraft:crafting_shaped' })
  event.remove({ mod: 'fracturepoint', type: 'minecraft:crafting_shapeless' })
  event.remove({ output: IMM_CUT })
  for (var id in FP_CRAFTS) {
    var pattern = FP_CRAFTS[id].slice(1), key = {}
    pattern.join('').split('').forEach(c => {
      if (c !== ' ') key[c] = { item: c === 'W' ? FP_WOOL[FP_CRAFTS[id][0]] : FP_KEYS[c] }
    })
    event.custom({
      type: 'create:mechanical_crafting', accept_mirrored: true, category: 'misc',
      pattern: pattern, key: key, result: { count: 1, id: FP + id }, show_notification: false
    }).id('mcpack:armor/' + id)
  }
})
