// Крафт оружия TaCZ на станках Create. Данные — global.mcpackWeapons (startup_scripts/weapons_items.js).
// 1) коробка — механические крафтеры (класс задаёт форма, материалы — эпоха);
// 2) ствол — деплоер с механическим буром по слитку (бур не тратится); приклад — деплоер;
// 3) линия сборки: ствол → механизм → приклад → винт → пресс (у пистолета без винта);
// 4) деплоер с чертежом модели превращает собранное оружие в пушку и тратит чертёж.
// Чертёж — отдельный рецепт: Create закрепляет рецепт сборки за предметом на первом шаге,
// поэтому у моделей с одинаковым началом выбрать модель в конце цепочки нельзя.
const WPN_MAT = {
  1: { main: 'create:copper_sheet', second: 'create:brass_sheet', barrel: 'create:brass_ingot', stockBase: '#minecraft:planks', stockAdd: 'create:copper_sheet', mech: 'create:cogwheel', screw: 'minecraft:iron_nugget' },
  2: { main: 'create:iron_sheet', second: 'create:brass_sheet', barrel: 'minecraft:iron_ingot', stockBase: '#minecraft:planks', stockAdd: 'create:iron_sheet', mech: 'create:precision_mechanism', screw: 'minecraft:iron_nugget' },
  3: { main: 'tfmg:heavy_plate', second: 'create:brass_sheet', barrel: 'tfmg:steel_ingot', stockBase: '#minecraft:planks', stockAdd: 'tfmg:heavy_plate', mech: 'tfmg:steel_mechanism', screw: 'tfmg:screw' },
  4: { main: 'tfmg:heavy_plate', second: 'tfmg:plastic_sheet', barrel: 'tfmg:heavy_plate', stockBase: 'tfmg:plastic_sheet', stockAdd: 'tfmg:rubber_sheet', mech: 'tfmg:steel_mechanism', screw: 'tfmg:screw' },
  5: { main: 'tfmg:aluminum_sheet', second: 'tfmg:plastic_sheet', mech: 'tfmg:circuit_board', screw: 'tfmg:screw' }
}
// Эпоха 5: ствол и приклад у каждого класса свои и тоже собираются на механических крафтерах.
// I — алюминиевый слиток, T — винт, M — алюминиевый лист, S — пластик. Чем длиннее ствол, тем больше слитков.
const WPN_KEYS5 = { I: 'tfmg:aluminum_ingot', T: 'tfmg:screw', M: 'tfmg:aluminum_sheet', S: 'tfmg:plastic_sheet' }
const WPN_BARREL5 = { pistol: ['TI'], smg: ['TII'], shotgun: ['TIIT'], rifle: ['TIII'], sniper: ['TIIII'] }
const WPN_STOCK5 = { smg: ['SSM'], shotgun: ['SSM', '  M'], rifle: ['SSM', 'S M'], sniper: ['SSSM', 'S  M'] }
const WPN_SHAPE = {
  pistol: ['MM', ' S'],
  smg: ['MMS', ' S '],
  shotgun: ['MMMS'],
  rifle: ['MMMS', ' S  '],
  sniper: ['MMMMS'],
  mg: ['MMMMS', ' S S '],
  launcher: ['MMMM', 'S  S']
}
// Сколько стволов и механизмов ставится; пресс в конце есть у всех.
const WPN_STEPS = {
  pistol: { barrel: 1, mech: 1, screw: false },
  smg: { barrel: 1, mech: 1, screw: true },
  shotgun: { barrel: 1, mech: 1, screw: true },
  rifle: { barrel: 1, mech: 1, screw: true },
  sniper: { barrel: 2, mech: 1, screw: true },
  mg: { barrel: 2, mech: 2, screw: true },
  launcher: { barrel: 3, mech: 1, screw: true }
}

function wpnIng(s) {
  return s.charAt(0) === '#' ? { tag: s.substring(1) } : { item: s }
}

function wpnDeploy(base, held, result, keep) {
  var r = { type: 'create:deploying', ingredients: [wpnIng(base), wpnIng(held)], results: [result] }
  if (keep) r.keep_held_item = true
  return r
}

function wpnCrafters(event, pattern, keys, result, id) {
  var key = {}
  pattern.join('').split('').forEach(c => { if (c !== ' ') key[c] = wpnIng(keys[c]) })
  event.custom({
    type: 'create:mechanical_crafting', accept_mirrored: true, category: 'misc', key: key, pattern: pattern,
    result: { count: 1, id: result }, show_notification: false
  }).id('mcpack:weapons/' + id)
}

ServerEvents.recipes(event => {
  var W = global.mcpackWeapons
  for (var b5 in WPN_BARREL5) wpnCrafters(event, WPN_BARREL5[b5], WPN_KEYS5, 'mcpack:gun_barrel_' + b5 + '_5', 'gun_barrel_' + b5 + '_5')
  for (var s5 in WPN_STOCK5) wpnCrafters(event, WPN_STOCK5[s5], WPN_KEYS5, 'mcpack:gun_stock_' + s5 + '_5', 'gun_stock_' + s5 + '_5')
  for (var e = 1; e <= 5; e++) {
    var m = WPN_MAT[e]
    var barrel = 'mcpack:gun_barrel_' + e
    var stock = 'mcpack:gun_stock_' + e
    if (e < 5) event.custom(wpnDeploy(m.barrel, 'create:mechanical_drill', { id: barrel }, true)).id('mcpack:weapons/gun_barrel_' + e)
    if (e < 5) event.custom(wpnDeploy(m.stockBase, m.stockAdd, { id: stock }, false)).id('mcpack:weapons/gun_stock_' + e)
    var list = W.classes[e]
    for (var i = 0; i < list.length; i++) {
      var c = list[i]
      var receiver = 'mcpack:receiver_' + c + '_' + e
      var part = 'mcpack:unfinished_' + c + '_' + e
      wpnCrafters(event, WPN_SHAPE[c], { M: m.main, S: m.second }, receiver, 'receiver_' + c + '_' + e)
      var st = WPN_STEPS[c]
      if (e === 5) {
        barrel = 'mcpack:gun_barrel_' + c + '_5'
        stock = c === 'pistol' ? null : 'mcpack:gun_stock_' + c + '_5'
      }
      var seq = []
      for (var b = 0; b < st.barrel; b++) seq.push(wpnDeploy(part, barrel, { id: part }, false))
      for (var k = 0; k < st.mech; k++) seq.push(wpnDeploy(part, m.mech, { id: part }, false))
      if (stock) seq.push(wpnDeploy(part, stock, { id: part }, false))
      if (st.screw) seq.push(wpnDeploy(part, m.screw, { id: part }, false))
      seq.push({ type: 'create:pressing', ingredients: [{ item: part }], results: [{ id: part }] })
      event.custom({
        type: 'create:sequenced_assembly', ingredient: { item: receiver }, loops: 1,
        results: [{ id: 'mcpack:assembled_' + c + '_' + e }], sequence: seq, transitional_item: { id: part }
      }).id('mcpack:weapons/assembled_' + c + '_' + e)
    }
  }
  W.guns.forEach(g => {
    event.custom(wpnDeploy('mcpack:assembled_' + g[1] + '_' + g[0], 'mcpack:blueprint_' + g[2], {
      id: 'tacz:modern_kinetic_gun',
      components: { 'minecraft:custom_data': { GunId: (g[5] || 'tacz') + ':' + g[2], GunFireMode: g[4], GunCurrentAmmoCount: 0 } }
    }, false)).id('mcpack:weapons/gun_' + g[2])
  })
})
