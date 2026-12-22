// Магия (Iron's Spells 'n Spellbooks) под эпохи сборки. Маг наравне со стрелком: сильные заклинания, но мана,
// перезарядка и слабая броня. Всё добывается только через Create: лут, постройки, мобы и торговля мода выключены.

// Заклинание: эпоха, с которой его можно сделать; руна школы; свой ингредиент; уровни по эпохам начиная с первой;
// сила, мана (множители) и перезарядка в секундах.
const MAGIC_SPELLS = {
  magic_missile: { epoch: 0, rune: 'ender', key: 'minecraft:amethyst_shard', levels: [1, 4, 8, 8, 9], power: 1.7, mana: 1, cd: 1 },
  gust: { epoch: 0, rune: 'evocation', key: 'minecraft:feather', levels: [1, 2, 3, 4, 5], power: 1, mana: 0.8, cd: 10 },
  heal: { epoch: 0, rune: 'holy', key: 'minecraft:glistering_melon_slice', levels: [1, 2, 4, 5, 6], power: 1.2, mana: 0.8, cd: 25 },
  summon_horse: { epoch: 0, rune: 'evocation', key: 'minecraft:hay_block', levels: [1, 2, 3, 4, 5], power: 1, mana: 1, cd: 20 },
  firebolt: { epoch: 1, rune: 'fire', key: 'minecraft:flint', levels: [2, 4, 4, 5], power: 2.2, mana: 1, cd: 1 },
  shield: { epoch: 1, rune: 'evocation', key: 'minecraft:shield', levels: [1, 3, 5, 7], power: 1, mana: 1, cd: 12 },
  root: { epoch: 1, rune: 'nature', key: 'minecraft:vine', levels: [1, 2, 3, 4], power: 1, mana: 1, cd: 25 },
  ray_of_frost: { epoch: 2, rune: 'ice', key: 'minecraft:blue_ice', levels: [2, 3, 5], power: 1.4, mana: 0.8, cd: 12 },
  oakskin: { epoch: 2, rune: 'nature', key: 'minecraft:oak_log', levels: [2, 3, 4], power: 1, mana: 1, cd: 45 },
  healing_circle: { epoch: 2, rune: 'holy', key: 'minecraft:golden_apple', levels: [3, 5, 7], power: 1, mana: 0.8, cd: 25 },
  fire_arrow: { epoch: 2, rune: 'fire', key: 'minecraft:arrow', levels: [5, 5, 6], power: 1.7, mana: 0.9, cd: 8 },
  frost_step: { epoch: 2, rune: 'ice', key: 'minecraft:ender_pearl', levels: [1, 2, 3], power: 1, mana: 1, cd: 15 },
  lightning_lance: { epoch: 3, rune: 'lightning', key: 'minecraft:pointed_dripstone', levels: [3, 5], power: 1.5, mana: 0.8, cd: 8 },
  acid_orb: { epoch: 3, rune: 'nature', key: 'minecraft:slime_ball', levels: [4, 6], power: 1, mana: 0.8, cd: 15 },
  fortify: { epoch: 3, rune: 'holy', key: 'minecraft:golden_carrot', levels: [4, 7], power: 1, mana: 0.8, cd: 90 },
  chain_lightning: { epoch: 4, rune: 'lightning', key: 'minecraft:chain', levels: [7], power: 2, mana: 0.8, cd: 10 },
  cleanse: { epoch: 4, rune: 'holy', key: 'minecraft:milk_bucket', levels: [1], power: 1, mana: 1, cd: 45 },
  fireball: { epoch: 4, rune: 'fire', key: 'minecraft:tnt', levels: [4], power: 1.4, mana: 0.9, cd: 20 }
}
const MAGIC_OFF = [
  'acupuncture', 'blood_needles', 'blood_slash', 'blood_step', 'devour', 'heartstop', 'raise_dead',
  'ray_of_siphoning', 'wither_skull', 'sacrifice', 'counterspell', 'dragon_breath', 'evasion', 'magic_arrow',
  'starfall', 'teleport', 'summon_ender_chest', 'recall', 'portal', 'echoing_strikes', 'black_hole',
  'summon_swords', 'shadow_slash', 'arcane_shackle', 'gravity_fissure', 'chain_creeper', 'fang_strike', 'fang_ward',
  'firecracker', 'invisibility', 'lob_creeper', 'spectral_hammer', 'summon_vex', 'slow', 'arrow_volley',
  'wololo', 'throw', 'fang_swirl', 'scapegoat', 'blaze_storm', 'burning_dash', 'fire_breath',
  'magma_bomb', 'wall_of_fire', 'heat_surge', 'flaming_strike', 'scorch', 'flaming_barrage', 'raise_hell',
  'angel_wing', 'blessing_of_life', 'cloud_of_regeneration', 'greater_heal', 'guiding_bolt', 'sunbeam', 'wisp',
  'divine_smite', 'haste', 'cone_of_cold', 'ice_block', 'icicle', 'summon_polar_bear', 'frostwave',
  'ice_spikes', 'ice_tomb', 'snowball', 'frostbite', 'blizzard', 'ascension', 'charge',
  'electrocute', 'lightning_bolt', 'shockwave', 'thunderstorm', 'ball_lightning', 'volt_strike', 'blight',
  'poison_arrow', 'poison_breath', 'poison_splash', 'spider_aspect', 'firefly_swarm', 'earthquake', 'stomp',
  'gluttony', 'touch_dig', 'abyssal_shroud', 'sculk_tentacles', 'sonic_boom', 'planar_sight', 'telekinesis',
  'eldritch_blast', 'pocket_dimension'
]

const MAGIC_INKS = ['common', 'uncommon', 'rare', 'epic', 'legendary'].map(k => 'irons_spellbooks:' + k + '_ink')
const MAGIC_INK_METAL = [null, 'create:brass_sheet', 'create:precision_mechanism', 'tfmg:steel_ingot', 'tfmg:plastic_sheet']
const MAGIC_RUNES = {
  fire: 'minecraft:blaze_powder', ice: 'minecraft:packed_ice', lightning: 'minecraft:lightning_rod', holy: 'minecraft:glowstone_dust',
  ender: 'minecraft:ender_pearl', evocation: 'minecraft:emerald', nature: 'minecraft:moss_block'
}
// Книги по эпохам: id, число ячеек, металл
const MAGIC_BOOKS = [
  ['copper', 5, 'minecraft:copper_ingot'], ['iron', 6, 'create:brass_ingot'], ['gold', 8, 'create:precision_mechanism'],
  ['diamond', 10, 'tfmg:steel_ingot'], ['netherite', 12, 'tfmg:plastic_sheet']
]
const MAGIC_ROBES = [
  { set: 'wandering_magician', metal: 'create:brass_sheet' },
  { set: 'pumpkin', metal: 'create:precision_mechanism' },
  { set: 'pyromancer', metal: 'tfmg:steel_ingot', rune: 'fire' }, { set: 'cryomancer', metal: 'tfmg:steel_ingot', rune: 'ice' },
  { set: 'electromancer', metal: 'tfmg:steel_ingot', rune: 'lightning' }, { set: 'priest', metal: 'tfmg:steel_ingot', rune: 'holy' },
  { set: 'shadowwalker', metal: 'tfmg:steel_ingot', rune: 'ender' }, { set: 'archevoker', metal: 'tfmg:steel_ingot', rune: 'evocation' },
  { set: 'plagued', metal: 'tfmg:steel_ingot', rune: 'nature' }
]

ServerEvents.generateData('after_mods', event => {
  var P = 'irons_spellbooks:'
  for (var id in MAGIC_SPELLS) {
    var s = MAGIC_SPELLS[id]
    event.json(P + 'irons_spellbooks_spell_config/' + id, {
      'irons_spellbooks:enabled': true, 'irons_spellbooks:allow_crafting': false, 'irons_spellbooks:max_level': s.levels[s.levels.length - 1],
      'irons_spellbooks:power_multiplier': s.power, 'irons_spellbooks:mana_cost_multiplier': s.mana, 'irons_spellbooks:cooldown_in_seconds': s.cd
    })
  }
  MAGIC_OFF.forEach(id => event.json(P + 'irons_spellbooks_spell_config/' + id, { 'irons_spellbooks:enabled': false, 'irons_spellbooks:allow_crafting': false }))
})

function magicStack(id, count) { return { id: id, count: count || 1 } }

function magicScroll(spell, level) {
  return {
    id: 'irons_spellbooks:scroll', count: 1,
    components: { 'irons_spellbooks:spell_container': {
      data: [{ id: 'irons_spellbooks:' + spell, index: 0, level: level, locked: true }], maxSpells: 1, mustEquip: false, spellWheel: false
    } }
  }
}

ServerEvents.recipes(event => {
  event.remove({ mod: 'irons_spellbooks', not: { id: 'irons_spellbooks:inscription_table' } })
  var P = 'irons_spellbooks:', ESS = P + 'arcane_essence', CLOTH = P + 'magic_cloth'
  var ing = x => x.charAt(0) === '#' ? { tag: x.substring(1) } : { item: x }
  var mix = (id, items, out, count) => event.custom({ type: 'create:mixing', ingredients: items.map(ing), results: [magicStack(out, count)] }).id('mcpack:magic/' + id)
  var deploy = (id, base, held, out, count) => event.custom({ type: 'create:deploying', ingredients: [ing(base), ing(held)], results: [magicStack(out, count)] }).id('mcpack:magic/' + id)
  var craft = (id, pattern, key, result) => {
    var k = {}
    for (var c in key) k[c] = ing(key[c])
    event.custom({ type: 'create:mechanical_crafting', accept_mirrored: true, category: 'misc', pattern: pattern, key: k, result: result, show_notification: false }).id('mcpack:magic/' + id)
  }

  mix('arcane_essence', ['minecraft:amethyst_shard', 'minecraft:lapis_lazuli', 'minecraft:redstone'], ESS, 4)
  deploy('magic_cloth', '#minecraft:wool', ESS, CLOTH)
  deploy('blank_rune', 'minecraft:smooth_stone', ESS, P + 'blank_rune', 2)
  for (var r in MAGIC_RUNES) deploy(r + '_rune', P + 'blank_rune', MAGIC_RUNES[r], P + r + '_rune')
  mix('ink_0', ['minecraft:glass_bottle', 'minecraft:black_dye', ESS], MAGIC_INKS[0])
  for (var e = 1; e < 5; e++) mix('ink_' + e, [MAGIC_INKS[e - 1], MAGIC_INKS[e - 1], MAGIC_INK_METAL[e], ESS], MAGIC_INKS[e], 2)

  for (var id in MAGIC_SPELLS) {
    var s = MAGIC_SPELLS[id]
    for (var i = 0; i < s.levels.length; i++) {
      craft('scroll/' + id + '_' + (s.epoch + i), [' E ', 'IPR', ' K '],
        { E: ESS, I: MAGIC_INKS[s.epoch + i], P: 'minecraft:paper', R: P + s.rune + '_rune', K: s.key }, magicScroll(id, s.levels[i]))
    }
  }

  MAGIC_BOOKS.forEach((b, e) => craft('book_' + e, ['CMC', 'IBI', 'CMC'],
    { C: CLOTH, M: b[2], I: MAGIC_INKS[e], B: 'minecraft:book' },
    { id: P + b[0] + '_spell_book', count: 1, components: { 'irons_spellbooks:spell_container': { data: [], maxSpells: b[1], mustEquip: true, spellWheel: true } } }))

  MAGIC_ROBES.forEach(a => {
    var X = a.rune ? P + a.rune + '_rune' : a.metal
    var shapes = { helmet: ['CMC', 'CXC'], chestplate: ['CXC', 'CMC', 'CCC'], leggings: ['CMC', 'CXC', 'C C'], boots: ['CXC', 'CMC', '   '] }
    for (var part in shapes) {
      var pat = shapes[part].filter(l => l.trim().length > 0)
      if (!a.rune && part === 'boots') pat = ['C C', 'CMC']
      craft('robe/' + a.set + '_' + part, pat, pat.join('').indexOf('X') >= 0 ? { C: CLOTH, M: a.metal, X: X } : { C: CLOTH, M: a.metal }, magicStack(P + a.set + '_' + part))
    }
  })
})
