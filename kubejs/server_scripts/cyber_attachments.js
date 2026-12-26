// Обвесы к киберпушкам (ганпак Cyber Armorer) на верстаке для сборки обвесов TaCZ. Родные рецепты просят компоненты, которых в игре нет.
// Id рецептов — mcpack:*: рецепты с id cyber_armorer:* ганпак сам прячет с обычных верстаков.
// Модули на урон и поджог дороже остальных. mod_hurt и mod_blood без рецепта: подходят только к клинкам богомола, которых в сборке нет.
const CYB_AL = 'tfmg:aluminum_sheet', CYB_PL = 'tfmg:plastic_sheet', CYB_SCREW = 'tfmg:screw', CYB_PCB = 'tfmg:circuit_board'
const CYB_SIGHT = [[CYB_AL, 4], ['minecraft:glass', 2], [CYB_SCREW, 4]]
const CYB_OPTIC = [[CYB_AL, 6], ['minecraft:glass', 4], [CYB_SCREW, 6], ['minecraft:amethyst_shard', 4]]
const CYB_SILENCER = [[CYB_AL, 5], [CYB_SCREW, 4], ['tfmg:rubber_sheet', 2]]
const CYB_BRAKE = [[CYB_AL, 4], [CYB_SCREW, 6]]
const CYB_MOD = [[CYB_PCB, 1], [CYB_PL, 2], [CYB_SCREW, 2]]
const CYBER_ATTACHMENTS = {
  sight_01: CYB_SIGHT, sight_02: CYB_SIGHT, sight_03: CYB_SIGHT, sight_04: CYB_SIGHT, sight_05: CYB_SIGHT,
  optic_01: CYB_OPTIC, optic_02: CYB_OPTIC, scope_01: [[CYB_AL, 8], ['minecraft:glass', 6], [CYB_SCREW, 8], ['minecraft:amethyst_shard', 8]],
  muzzle_02: CYB_SILENCER, muzzle_03: CYB_SILENCER, muzzle_04: CYB_SILENCER,
  muzzle_05: CYB_BRAKE, muzzle_06: CYB_BRAKE, muzzle_07: CYB_BRAKE,
  cyber_extended_mag_1: [[CYB_PCB, 1], [CYB_AL, 2], [CYB_PL, 4]],
  cyber_extended_mag_2: [[CYB_PCB, 1], [CYB_AL, 4], [CYB_PL, 8]],
  cyber_extended_mag_3: [[CYB_PCB, 2], [CYB_AL, 6], [CYB_PL, 12]],
  mod_static: CYB_MOD, mod_consentrate: CYB_MOD, mod_apex: CYB_MOD,
  mod_ap: [[CYB_PCB, 2], [CYB_PL, 2], ['tfmg:heavy_plate', 4]],
  mod_equal: [[CYB_PCB, 3], [CYB_PL, 4], ['minecraft:diamond', 4]],
  mod_insendiary: [[CYB_PCB, 3], [CYB_PL, 4], ['minecraft:blaze_powder', 8]]
}

ServerEvents.recipes(event => {
  event.remove({ type: 'tacz:gun_smith_table_crafting', id: /^cyber_armorer:attachments\// })
  for (var id in CYBER_ATTACHMENTS) {
    event.custom({
      type: 'tacz:gun_smith_table_crafting',
      materials: CYBER_ATTACHMENTS[id].map(m => ({ item: { item: m[0] }, count: m[1] })),
      result: { type: 'attachment', id: 'cyber_armorer:' + id }
    }).id('mcpack:weapons/attachment_' + id)
  }
})
