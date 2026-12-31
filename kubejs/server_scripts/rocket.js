// Рецепты ракеты Northstar для эпохи 6: станки Create и материалы эпохи 5 (алюминий, пластик, печатные платы, сталь).
// Родные рецепты этих предметов убраны всегда. Наши появляются, когда эпоху 6 открыл epoch_lock.js.
// До Луны хватает станции, пульта, трёх-четырёх двигателей и атласа. Навигатор нужен только для других планет
// и просит лунный сапфир, поэтому на Марс летят после Луны.
const ROCKET_ITEMS = ['rocket_station', 'rocket_controls', 'rocket_thruster', 'rocket_combustion_chamber', 'interplanetary_navigator', 'rocket_waypoint', 'space_atlas']
const ROCKET_KEYS = {
  A: 'tfmg:aluminum_sheet', P: 'tfmg:plastic_sheet', B: 'tfmg:circuit_board', H: 'tfmg:heavy_plate', M: 'tfmg:steel_mechanism',
  L: 'minecraft:lever', F: 'create:propeller', C: 'northstar:rocket_combustion_chamber', K: 'create:precision_mechanism',
  R: 'minecraft:redstone_lamp', S: 'northstar:polished_lunar_sapphire', T: 'northstar:targeting_computer'
}
const ROCKET_SHAPES = {
  rocket_station: [' AAA ', 'AMBMA', 'PBKBP', 'AMBMA', 'HHHHH'],
  rocket_controls: ['L L', 'AAA', 'BPB', 'HHH'],
  rocket_thruster: ['HCH', 'AFA', 'A A'],
  rocket_waypoint: [' R ', 'ABA', 'APA', 'HHH'],
  interplanetary_navigator: ['ABSBA', 'BMPMB', 'SPTPS', 'BMPMB', 'ABSBA']
}

ServerEvents.recipes(event => {
  ROCKET_ITEMS.forEach(id => event.remove({ output: 'northstar:' + id }))
  if (EPOCH_LOCK_OPENED < EPOCH_LOCK_NORTHSTAR) return
  for (var id in ROCKET_SHAPES) {
    var key = {}
    ROCKET_SHAPES[id].join('').split('').forEach(c => { if (c !== ' ') key[c] = { item: ROCKET_KEYS[c] } })
    event.custom({
      type: 'create:mechanical_crafting', accept_mirrored: true, category: 'misc', key: key, pattern: ROCKET_SHAPES[id],
      result: { count: 1, id: 'northstar:' + id }, show_notification: false
    }).id('mcpack:rocket/' + id)
  }
  // Камера сгорания — линия сборки на бронелисте
  var part = 'mcpack:unfinished_rocket_chamber'
  var steps = ['tfmg:aluminum_sheet', 'tfmg:aluminum_sheet', 'tfmg:steel_mechanism', 'tfmg:screw'].map(i => wpnDeploy(part, i, { id: part }, false))
  steps.push({ type: 'create:pressing', ingredients: [{ item: part }], results: [{ id: part }] })
  event.custom({
    type: 'create:sequenced_assembly', ingredient: { item: 'tfmg:heavy_plate' }, loops: 1,
    results: [{ id: 'northstar:rocket_combustion_chamber' }], sequence: steps, transitional_item: { id: part }
  }).id('mcpack:rocket/rocket_combustion_chamber')
  event.custom(wpnDeploy('minecraft:book', 'tfmg:circuit_board', { id: 'northstar:space_atlas' }, false)).id('mcpack:rocket/space_atlas')
})
