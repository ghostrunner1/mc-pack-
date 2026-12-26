// Лут сундуков по эпохам. Обработчик — tools/fixes (EpochChests), здесь только настройки.
// Сундук открыли: 1) мусор (LOOT_JUNK) почти весь выбрасывается; 2) вехи будущих эпох (LOOT_GATE) убираются, иначе
// слиток латуни из сундука сам запускал бы эпоху; 3) с шансом chance × LOOT_DECAY кладётся находка текущей эпохи.
// LOOT_DECAY — доля шанса для 1-го, 2-го, 3-го… сундука на участке LOOT_CELL×LOOT_CELL блоков: домик с двумя сундуками
// не пустой, а собор с сорока не заваливает ресурсами. Эпоха берётся в момент открытия, эпоха 5 как 4.
// Чертежей, пушек и монет здесь нет: их дают капитаны и базы.
const LOOT_JUNK_KEEP = 0.25
const LOOT_CELL = 96
const LOOT_DECAY = [1, 0.75, 0.55, 0.4, 0.3, 0.2, 0.15, 0.1]

// Первое совпадение по id таблицы. Без table сундук не трогаем совсем.
const LOOT_TIERS = [
  { match: 'trial_chambers|spawn_bonus|dispenser|dropper|shipwreck_map|/cannon$|/key$|^irons_spellbooks:|archaeology' },
  { match: 'treasure|legend|evoker_trigger|chests/large_loot|great_crypt|end_city|ancient_city|desert_pyramid|jungle_temple|woodland_mansion|temple_apex|temple_secret|dungeon/chests/(special|middle|tombstone)|spire/rare|galleon/safe', table: 'rich', chance: 1 },
  { match: 'village|chefsdelight:|log_cabin|igloo|tavern|lodge', table: 'common', chance: 0.4 },
  { match: 'graveyard:chests/(candle|flower|misc|crypt_urn|brewing|creeper|totem|ore|bone|flesh)', table: 'common', chance: 0.35 },
  { match: 'chests/|^create_ltab:|^terralith:|^supplementaries:loot/galleon/', table: 'common', chance: 0.8 }
]

const LOOT_JUNK = [
  'rotten_flesh', 'bone', 'bone_meal', 'cobweb', 'string', 'stick', 'poisonous_potato', 'dirt', 'cobblestone', 'gravel', 'flint',
  'brick', 'clay_ball', 'snowball', 'snow_block', 'wheat_seeds', 'beetroot_seeds', 'melon_seeds', 'pumpkin_seeds', 'dead_bush',
  'glass_bottle', 'bowl', 'feather', 'tripwire_hook', 'iron_nugget', 'gold_nugget',
  'wooden_sword', 'wooden_axe', 'wooden_pickaxe', 'wooden_shovel', 'wooden_hoe',
  'stone_sword', 'stone_axe', 'stone_pickaxe', 'stone_shovel', 'stone_hoe', 'golden_hoe', 'golden_shovel',
  'leather_helmet', 'leather_chestplate', 'leather_leggings', 'leather_boots'
].map(i => 'minecraft:' + i)

// Предметы, которые сами запускают эпоху (EPOCH_TRIGGERS в epochs.js), и то, из чего они получаются в один шаг.
const LOOT_GATE = {
  1: ['create:brass_ingot', 'create:brass_block', 'create:brass_nugget'],
  2: ['create:precision_mechanism'],
  3: ['tfmg:steel_ingot', 'tfmg:steel_block', 'tfmg:steel_nugget'],
  4: ['tfmg:plastic_sheet']
}

// Create: Structures Arise ставит бастионные сундуки в надземные постройки. Вне Незера незерит из них — с эпохи 3,
// в самих бастионах всё как было.
const LOOT_NETHERITE_EPOCH = 3
const LOOT_NETHERITE = [
  'minecraft:netherite_ingot', 'minecraft:netherite_scrap', 'minecraft:ancient_debris', 'minecraft:netherite_block',
  'minecraft:netherite_upgrade_smithing_template', 'create_dragons_plus:blaze_upgrade_smithing_template'
]

// [предмет, от, до, вес]; патроны — 'ammo:калибр'
const LOOT_POOLS = {
  '0_common': [
    ['minecraft:iron_ingot', 4, 8, 6], ['minecraft:copper_ingot', 6, 12, 4], ['minecraft:coal', 8, 16, 3], ['minecraft:gold_ingot', 3, 6, 3],
    ['minecraft:redstone', 6, 12, 3], ['create:andesite_alloy', 6, 12, 6], ['create:zinc_ingot', 4, 8, 5], ['create:cogwheel', 4, 8, 3],
    ['create:shaft', 8, 16, 2], ['minecraft:arrow', 12, 24, 3], ['minecraft:golden_carrot', 3, 6, 2]
  ],
  '0_rich': [
    ['minecraft:diamond', 1, 2, 4], ['minecraft:golden_apple', 1, 1, 3], ['minecraft:iron_ingot', 8, 14, 4], ['create:zinc_ingot', 8, 14, 4],
    ['create:andesite_casing', 3, 6, 4], ['create:iron_sheet', 6, 12, 3], ['create:belt_connector', 2, 4, 3]
  ],
  '1_common': [
    ['create:brass_ingot', 3, 6, 5], ['create:brass_sheet', 3, 6, 4], ['create:copper_sheet', 6, 10, 3], ['create:electron_tube', 1, 2, 4],
    ['create:iron_sheet', 4, 8, 3], ['minecraft:gold_ingot', 3, 6, 2], ['minecraft:golden_carrot', 3, 6, 2],
    ['ammo:9mm', 10, 20, 3], ['ammo:45acp', 10, 20, 2], ['ammo:12g', 6, 10, 3]
  ],
  '1_rich': [
    ['create:brass_ingot', 6, 10, 4], ['create:brass_casing', 2, 4, 4], ['create:electron_tube', 3, 5, 4], ['minecraft:diamond', 1, 3, 3],
    ['minecraft:golden_apple', 1, 2, 3], ['ammo:357mag', 8, 14, 2], ['ammo:792x57', 6, 10, 2]
  ],
  '2_common': [
    ['create:brass_ingot', 5, 9, 4], ['create:brass_sheet', 5, 9, 3], ['create:electron_tube', 2, 4, 4], ['create:golden_sheet', 4, 8, 3],
    ['create:iron_sheet', 6, 10, 3], ['create:precision_mechanism', 1, 1, 2], ['minecraft:golden_carrot', 3, 6, 2],
    ['ammo:9mm', 16, 30, 3], ['ammo:762x39', 12, 20, 2], ['ammo:556x45', 12, 20, 2], ['ammo:12g', 8, 12, 2]
  ],
  '2_rich': [
    ['create:precision_mechanism', 1, 3, 5], ['create:brass_casing', 3, 6, 3], ['create:sturdy_sheet', 1, 3, 2], ['minecraft:diamond', 2, 4, 3],
    ['minecraft:golden_apple', 1, 2, 3], ['ammo:762x39', 20, 30, 2], ['ammo:30_06', 8, 12, 2]
  ],
  '3_common': [
    ['tfmg:steel_ingot', 2, 5, 5], ['tfmg:screw', 4, 8, 3], ['tfmg:aluminum_ingot', 2, 4, 2], ['tfmg:rubber_sheet', 2, 4, 2], ['create:precision_mechanism', 1, 2, 4],
    ['create:electron_tube', 3, 6, 3], ['minecraft:golden_carrot', 4, 8, 2],
    ['ammo:556x45', 16, 30, 4], ['ammo:308', 10, 16, 3], ['ammo:545x39', 16, 30, 2]
  ],
  '3_rich': [
    ['tfmg:heavy_plate', 2, 4, 5], ['tfmg:steel_ingot', 5, 8, 4], ['tfmg:steel_mechanism', 1, 1, 3], ['create:precision_mechanism', 2, 4, 3],
    ['minecraft:diamond', 2, 5, 3], ['minecraft:golden_apple', 2, 3, 3], ['ammo:308', 16, 24, 3]
  ],
  '4_common': [
    ['tfmg:plastic_sheet', 2, 5, 5], ['tfmg:steel_ingot', 4, 8, 4], ['tfmg:heavy_plate', 1, 3, 4], ['tfmg:rubber_sheet', 3, 6, 2], ['tfmg:aluminum_ingot', 3, 6, 3],
    ['minecraft:golden_carrot', 4, 8, 2], ['ammo:556x45', 20, 30, 3], ['ammo:308', 14, 24, 3], ['ammo:12g', 10, 16, 2]
  ],
  '4_rich': [
    ['tfmg:plastic_sheet', 5, 8, 4], ['tfmg:steel_mechanism', 1, 2, 4], ['tfmg:heavy_plate', 4, 6, 4], ['minecraft:diamond', 3, 6, 3],
    ['minecraft:golden_apple', 2, 3, 3], ['ammo:338', 6, 10, 2], ['ammo:762x54', 16, 24, 2]
  ]
}

function lootEntry(e) {
  var ammo = e[0].indexOf('ammo:') === 0
  var functions = [{ function: 'minecraft:set_count', count: { type: 'minecraft:uniform', min: e[1], max: e[2] } }]
  if (ammo) functions.push({ function: 'minecraft:set_custom_data', tag: '{AmmoId:"tacz:' + e[0].substring(5) + '"}' })
  return { type: 'minecraft:item', name: ammo ? 'tacz:ammo' : e[0], weight: e[3], functions: functions }
}

ServerEvents.generateData('after_mods', event => {
  event.json('neoforge:loot_modifiers/global_loot_modifiers', { replace: false, entries: ['mcpack:epoch_chests'] })
  event.json('mcpack:loot_modifiers/epoch_chests', {
    type: 'mcpack_fixes:epoch_chests', conditions: [], junk_keep: LOOT_JUNK_KEEP, cell: LOOT_CELL, decay: LOOT_DECAY, tiers: LOOT_TIERS,
    gates: [
      { match: '^minecraft:chests/bastion_|^vampirism:', home: 'minecraft:the_nether', epoch: LOOT_NETHERITE_EPOCH, tag: 'mcpack:loot_netherite' },
      { match: '^vampirism:', home: 'minecraft:the_nether', epoch: LOOT_NETHERITE_EPOCH, tag: 'mcpack:loot_hunter_top' }
    ]
  })
  for (var id in LOOT_POOLS) {
    event.json('mcpack:loot_table/epoch/' + id, { type: 'minecraft:chest', pools: [{ rolls: 1, entries: LOOT_POOLS[id].map(e => lootEntry(e)) }] })
  }
})

ServerEvents.tags('item', event => {
  event.add('mcpack:loot_junk', LOOT_JUNK)
  event.add('mcpack:loot_netherite', LOOT_NETHERITE)
  event.add('mcpack:loot_hunter_top', /^vampirism:(hunter_coat|armor_of_swiftness|hunter_axe|heart_seeker|heart_striker).*_ultimate$/)
  for (var epoch in LOOT_GATE) event.add('mcpack:epoch_gate/' + epoch, LOOT_GATE[epoch])
})
