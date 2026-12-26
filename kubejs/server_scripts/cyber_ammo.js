// Патроны киберпушек (ганпак Cyber Armorer): пресс над чашей. Родные рецепты ведут к материалам, которых в игре нет.
// У каждого вида есть своя особая деталь, поэтому рецепты в чаше не путаются.
const CYBER_AMMO = {
  bullet_pistol: [30, { 'create:copper_sheet': 4, 'minecraft:gunpowder': 1, 'tfmg:aluminum_sheet': 1, 'minecraft:iron_nugget': 1 }],
  bullet_pistol_smart: [30, { 'create:copper_sheet': 4, 'minecraft:gunpowder': 1, 'tfmg:aluminum_sheet': 1, 'create:electron_tube': 1 }],
  bullet_rifle: [30, { 'create:copper_sheet': 6, 'minecraft:gunpowder': 2, 'tfmg:aluminum_sheet': 1, 'tfmg:screw': 1 }],
  bullet_buckshot: [20, { 'create:copper_sheet': 4, 'minecraft:gunpowder': 3, 'tfmg:aluminum_sheet': 1, 'minecraft:flint': 1 }],
  bullet_sniper: [15, { 'create:copper_sheet': 8, 'minecraft:gunpowder': 3, 'tfmg:aluminum_sheet': 1, 'tfmg:heavy_plate': 1 }]
}

ServerEvents.recipes(event => {
  event.remove({ type: 'tacz:gun_smith_table_crafting', id: /^cyber_armorer:(ammo|materials)\// })
  for (var id in CYBER_AMMO) {
    var list = []
    for (var item in CYBER_AMMO[id][1]) for (var n = 0; n < CYBER_AMMO[id][1][item]; n++) list.push({ item: item })
    event.custom({
      type: 'create:compacting', ingredients: list,
      results: [{ id: 'tacz:ammo', count: CYBER_AMMO[id][0], components: { 'minecraft:custom_data': { AmmoId: 'cyber_armorer:' + id } } }]
    }).id('mcpack:weapons/ammo_' + id)
  }
})
