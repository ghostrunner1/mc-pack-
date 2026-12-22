// Прячем из JEI то, что в сборке вырезано и чего не скрафтить.
RecipeViewerEvents.removeEntries('item', event => {
  // Регулярка, а не список: на несуществующем id падает весь скрипт
  event.remove(/^tfmg:(generator|stator|rotor|accumulator|transformer|large_transformer|large_coil|cable_connector|cable_tube|glass_cable_insulator|electric_post|concrete_encased_cable_tube|concrete_encased_electric_post|copper_cable_hub|brass_cable_hub|aluminum_cable_hub|steel_cable_hub|steel_casing_cable_hub|heavy_cable_hub|copycat_cable_block|diagonal_cable_block|electrical_switch|large_switch|electric_diode|encased_diode|unfinished_generator)$/)
  event.remove('powergrid:electrozapper')
  event.remove(/^immersive_armors:(bone|divine|prismarine|robe|slime|warrior|wither|wooden)_/)
  // Zrikon's: дубли поножей и ботинок, варианты с поднятым забралом и тестовый предмет
  event.remove(/^zrikons_military_armor:(.*_off_.*|spec_ops_(light|middle).*_(leggings|boots)|spec_ops_full_helmet_winter_(leggings|boots)|cloaker_test)$/)
})
