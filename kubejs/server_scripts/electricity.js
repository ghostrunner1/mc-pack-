// Электричество: основная сеть — Create: Power Grid. У TFMG остаются только потребители
// (электроды, поляризатор, моторы, лампы): их питает Device Connector из Power Grid,
// он ставится прямо на разъём устройства TFMG, кабели и аккумуляторы TFMG для этого не нужны.
const TFMG_POWER_CUT = [
  'generator', 'stator', 'rotor', 'accumulator', 'transformer', 'large_coil',
  'cable_connector', 'cable_tube', 'glass_cable_insulator', 'electric_post',
  'copper_cable_hub', 'brass_cable_hub', 'aluminum_cable_hub', 'steel_cable_hub', 'steel_casing_cable_hub', 'heavy_cable_hub',
  'copycat_cable_block', 'diagonal_cable_block', 'electrical_switch', 'large_switch', 'electric_diode'
]

ServerEvents.recipes(event => {
  TFMG_POWER_CUT.forEach(id => event.remove({ output: 'tfmg:' + id }))
  // Дальнобойный электрошокер бьёт без патронов — мимо нашей прогрессии оружия
  event.remove({ output: 'powergrid:electrozapper' })
})
