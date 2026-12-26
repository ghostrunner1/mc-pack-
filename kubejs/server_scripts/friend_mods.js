// Стыковка модов от друга с эпохами сборки: Tempad — эпоха 5, мётлы Hexerei — эпоха 3.

// Любое перемещение Tempad (планшет, твистер, проектор, метроном) открывает сущность «дверь времени».
// До эпохи 5 она не появляется, поэтому неважно, каким предметом её пытались открыть.
const TEMPAD_EPOCH = 5

EntityEvents.spawned('tempad:timedoor', event => {
  if (epochData(event.server).getInt('epoch') >= TEMPAD_EPOCH) return
  var door = event.entity
  event.level.players.forEach(p => {
    if (p.distanceToSqr(door) < 256) p.displayClientMessage(Component.gold('Двери времени пока не открываются: сначала победите Генерала разбойников.'), true)
  })
  event.cancel()
})

// Мётлы: в рецепт каждой добавлены листы тяжёлой стали (тип рецепта родной, KubeJS его править на лету не умеет).
// Ценный предмет у каждой метлы оставлен свой: ивовая — без него, лещина — алмаз, махагони — незерит.
const BROOMS = {
  willow: ['hexerei:blood_bottle', 'tfmg:heavy_plate'],
  witch_hazel: ['minecraft:diamond', 'tfmg:heavy_plate'],
  mahogany: ['minecraft:netherite_ingot', 'tfmg:heavy_plate']
}

ServerEvents.recipes(event => {
  if (Item.exists('hexerei:willow_broom')) for (var w in BROOMS) {
    var core = BROOMS[w][0], plate = BROOMS[w][1], log = 'hexerei:' + w + '_log'
    event.remove({ id: 'hexerei:' + w + '_broom_from_mixing_cauldron' })
    event.custom({
      type: 'hexerei:mixingcauldron', fluid: { id: 'minecraft:water', amount: 1000 },
      ingredients: [core, log, plate, 'minecraft:wheat', 'hexerei:mandrake_root', 'minecraft:wheat', plate, log].map(i => ({ item: i })),
      output: { id: 'hexerei:' + w + '_broom' }
    }).id('mcpack:' + w + '_broom')
  }

  // Леса Вампиров в генерации нет, поэтому орхидея (нужна для зонтика) делается из цветка и полной бутылки с кровью; склянка возвращается.
  if (Item.exists('vampirism:vampire_orchid')) {
    event.shapeless('vampirism:vampire_orchid', [
      Ingredient.of('#minecraft:small_flowers').except('vampirism:vampire_orchid'),
      'vampirism:blood_bottle[vampirism:bottle_blood={blood:9}]'
    ]).replaceIngredient('vampirism:blood_bottle', 'minecraft:glass_bottle').id('mcpack:vampire_orchid')
  }

  if (!Item.exists('tempad:tempad')) return
  // Телепорт к игрокам не нужен; остальные приборы собираются на механических крафтерах из материалов нефти.
  event.remove({ id: 'tempad:player_teleport_upgrade' })
  event.remove({ id: 'tempad:upgrades/player_teleport' })
  ;['tempad', 'time_twister', 'timedoor_projector', 'metronome'].forEach(i => event.remove({ id: 'tempad:' + i }))
  var K = {
    P: { item: 'tfmg:plastic_sheet' }, C: { item: 'tfmg:circuit_board' }, S: { item: 'tempad:time_steel' },
    E: { tag: 'c:ender_pearls' }, B: { item: 'tempad:chronon_battery' }, G: { item: 'minecraft:tinted_glass' },
    M: { item: 'create:precision_mechanism' }, H: { item: 'tfmg:heavy_plate' }, X: { item: 'minecraft:ender_chest' }
  }
  var craft = (out, pattern) => {
    var key = {}
    pattern.join('').split('').forEach(c => { if (c !== ' ') key[c] = K[c] })
    event.custom({
      type: 'create:mechanical_crafting', accept_mirrored: true, category: 'misc',
      pattern: pattern, key: key, result: { count: 1, id: 'tempad:' + out }, show_notification: false
    }).id('mcpack:tempad/' + out)
  }
  craft('tempad', ['PGGGP', 'PCECP', 'SMBMS'])
  craft('time_twister', ['SPG', 'BCE', 'SPG'])
  craft('timedoor_projector', ['PGP', 'CEC', 'HBH'])
  craft('metronome', ['SXS', 'CBC', 'SBS'])
})
