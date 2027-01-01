// Прячем из JEI то, что в сборке вырезано и чего не скрафтить.
RecipeViewerEvents.removeEntries('item', event => {
  // Регулярка, а не список: на несуществующем id падает весь скрипт
  event.remove(/^tfmg:(generator|stator|rotor|accumulator|transformer|large_transformer|large_coil|cable_connector|cable_tube|glass_cable_insulator|electric_post|concrete_encased_cable_tube|concrete_encased_electric_post|copper_cable_hub|brass_cable_hub|aluminum_cable_hub|steel_cable_hub|steel_casing_cable_hub|heavy_cable_hub|copycat_cable_block|diagonal_cable_block|electrical_switch|large_switch|electric_diode|encased_diode|unfinished_generator)$/)
  event.remove('powergrid:electrozapper')
  // Split the Atom: бомбы, электрика и своя сталь (kubejs/server_scripts/epoch_lock.js)
  event.remove(/^sta:(nuclear_bomb_.*|.*_fuse|high_explosive|explosive_lens|firing_set|fusion_secondary|neutron_initiator|uranium_pit|unfinished_warhead_part|depleted_uranium_tamper|electric_generator|accumulator|horizontal_accumulator|cable.*|insulated_cable|steel_cable|insulated_steel_cable|steel_ingot|steel_sheet)$/)
  event.remove(/^immersive_armors:(bone|divine|prismarine|robe|slime|warrior|wither|wooden)_/)
  // Fracture Point: оставляем то, что крафтится (kubejs/server_scripts/armor.js), остальное — бронеплиты, рюкзаки, щит, медицина, другой камуфляж
  event.remove(/^(fracturepoint|packengine):(?!(fracturepoint_)?(ratnik_(helmet|chestplate|leggings|boots|uniform)|fsb_(soldier_helmet|soldier_chestplate|leggings|boots|uniform)|sso_(soldier_helmet|squad_leader_helmet|soldier_chestplate|soldier_leggings|boots|uniform|shoulderpads)|rys_t_black_helmet|beta7_(nvg_helmet|chestplate|leggings|boots|uniform|shoulderpads)|insurgency_commander_(helmet|chestplate|uniform|shoulderpads)|nvg_goggles|thermal_goggles|nvg_battery|ballistics_bench)$).*/)
})
