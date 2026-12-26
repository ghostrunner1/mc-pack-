// Сезоны (Serene Seasons) и климат теплицы (Create: Cultivation) для культур из модов, где их нет.
// Без сезонной метки растение росло круглый год без штрафа, без климата не получало бонус теплицы.
// Сезоны: sp весна, su лето, au осень, wi зима, all — круглый год; null — мод уже задал сам.
// Климат: [t идеал от, до, t выживание от, до, влажность идеал от, до, влажность выживание от, до]; null — уже задан.
const CLIMATE = {
  tomato: [16, 28, 8, 36, 45, 75, 20, 95],
  warm: [20, 34, 8, 42, 45, 80, 20, 95],
  tropic: [22, 38, 12, 45, 60, 95, 30, 100],
  citrus: [18, 32, 6, 40, 45, 80, 20, 95],
  mild: [10, 24, -5, 35, 45, 75, 20, 95],
  cool: [5, 18, -10, 30, 45, 80, 20, 95],
  berry: [2, 18, -15, 28, 50, 90, 15, 95],
  coffee: [18, 28, 10, 36, 65, 95, 35, 100],
  grape: [12, 26, 2, 34, 35, 65, 10, 90],
  cave: [5, 22, -10, 35, 60, 100, 25, 100],
  bamboo: [22, 40, 10, 46, 60, 100, 30, 100]
}
const CROPS = {
  'createcafe:cassava_crop': ['su', 'warm'],
  'createcafe:coffee_crop': ['su au', 'coffee'],
  'create_winery:red_grape_bush': ['su au', 'grape'],
  'create_winery:white_grape_bush': ['su au', 'grape'],
  'culturaldelights:beans': ['sp su', 'mild'],
  'culturaldelights:budding_beans': ['sp su', 'mild'],
  'culturaldelights:rope_beans': ['sp su', 'mild'],
  'culturaldelights:stick_beans': ['sp su', 'mild'],
  'culturaldelights:corn': ['su', 'warm'],
  'culturaldelights:cucumbers': ['sp su', 'tomato'],
  'culturaldelights:eggplants': ['su au', 'tomato'],
  'culturaldelights:fruiting_avocado_leaves': ['su au', 'tropic'],
  'culturaldelights:fruiting_lemon_leaves': ['su', 'citrus'],
  'farmersrespite:coffee_stem': ['su au', 'coffee'],
  'farmersrespite:coffee_stem_double': ['su au', 'coffee'],
  'farmersrespite:coffee_stem_middle': ['su au', 'coffee'],
  'farmersrespite:small_tea_bush': ['sp su', 'mild'],
  'farmersrespite:tea_bush': ['sp su', 'mild'],
  'garnished:bok_choy_plant': ['sp au', 'cool'],
  'hexerei:belladonna_plant': ['su', 'mild'],
  'hexerei:mandrake_plant': ['sp au', 'mild'],
  'hexerei:mugwort_bush': ['su au', 'mild'],
  'hexerei:sage_crop': ['sp su', 'mild'],
  'hexerei:yellow_dock_bush': ['sp su au', 'mild'],
  'vampirism:garlic': ['sp au', 'cool'],
  'minersdelight:cave_carrots': ['all', 'cave'],
  'regions_unexplored:duskmelon': ['all', 'cave'],
  'regions_unexplored:salmonberry_bush': ['sp su', 'berry'],

  'expandeddelight:asparagus_crop': [null, 'cool'],
  'expandeddelight:chili_pepper_crop': [null, 'warm'],
  'expandeddelight:cranberry_plant': [null, 'berry'],
  'expandeddelight:peanut_crop': [null, 'mild'],
  'expandeddelight:sweet_potato_crop': [null, 'mild'],
  'farmersdelight:budding_tomatoes': [null, 'tomato'],
  'supplementaries:rope_tomatoes': [null, 'tomato'],
  'supplementaries:stick_tomatoes': [null, 'tomato'],
  'supplementaries:flax': [null, 'mild'],
  'minecraft:cave_vines': [null, 'cave'],
  'minecraft:cave_vines_plant': [null, 'cave'],
  'minecraft:bamboo_sapling': [null, 'bamboo'],
  'fruitsdelight:blueberry_bush': [null, 'berry'],
  'fruitsdelight:cranberry_bush': [null, 'berry'],
  'fruitsdelight:hamimelon_stem': [null, 'warm'],
  'fruitsdelight:lemon_tree': [null, 'citrus'],
  'fruitsdelight:pineapple': [null, 'tropic'],
  'fruitsdelight:apple_leaves': [null, 'cool'],
  'fruitsdelight:pear_leaves': [null, 'cool'],
  'fruitsdelight:peach_leaves': [null, 'mild'],
  'fruitsdelight:hawberry_leaves': [null, 'cool'],
  'fruitsdelight:persimmon_leaves': [null, 'cool'],
  'fruitsdelight:kiwi_leaves': [null, 'mild'],
  'fruitsdelight:fig_leaves': [null, 'citrus'],
  'fruitsdelight:orange_leaves': [null, 'citrus'],
  'fruitsdelight:bayberry_leaves': [null, 'tropic'],
  'fruitsdelight:durian_leaves': [null, 'tropic'],
  'fruitsdelight:lychee_leaves': [null, 'tropic'],
  'fruitsdelight:mango_leaves': [null, 'tropic'],
  'fruitsdelight:mangosteen_leaves': [null, 'tropic']
}
// Эти культуры растут по своей логике, и мод теплицы их не ускорял: множитель добавляет GreenhouseOwnGrowthMixin из mcpack-fixes.
const OWN_GROWTH = [
  'farmersdelight:tomatoes', 'farmersdelight:tomatoes_on_rope', 'supplementaries:rope_tomatoes', 'supplementaries:stick_tomatoes',
  'culturaldelights:beans', 'culturaldelights:rope_beans', 'culturaldelights:stick_beans', 'culturaldelights:corn'
]
// Фитолампа Power Grid действует только на свой тег (в основном #bee_growables). Добавляем все культуры из таблицы и эти.
// Листву фруктовых деревьев не добавляем: она плодоносит почти от каждого тика, лампа выдавала бы фрукты без остановки.
const LAMP_EXTRA = [
  'minecraft:cocoa', 'minecraft:bamboo', 'minecraft:nether_wart', 'farmersdelight:rice', 'farmersdelight:brown_mushroom_colony', 'farmersdelight:red_mushroom_colony',
  'mynethersdelight:warped_fungus_colony', 'mynethersdelight:crimson_fungus_colony', 'mynethersdelight:powdery_cane', 'mynethersdelight:bullet_pepper'
]
const SEASON_TAGS = { sp: 'spring', su: 'summer', au: 'autumn', wi: 'winter', all: 'year_round' }

ServerEvents.tags('block', event => {
  event.add('mcpack:greenhouse_own_growth', OWN_GROWTH)
  event.add('powergrid:affected_by_lamp', LAMP_EXTRA.concat(Object.keys(CROPS).filter(id => !/_leaves$/.test(id))))
  for (var id in CROPS) if (CROPS[id][0]) CROPS[id][0].split(' ').forEach(s => event.add('sereneseasons:' + SEASON_TAGS[s] + '_crops', id))
})

// Подсказка «сезон» на семенах: Serene Seasons берёт её из тегов предметов.
ServerEvents.tags('item', event => {
  var blocks = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries').BLOCK
  for (var id in CROPS) {
    if (!CROPS[id][0]) continue
    var seed = String(Item.of(blocks.get(id).asItem()).id)
    if (seed !== 'minecraft:air') CROPS[id][0].split(' ').forEach(s => event.add('sereneseasons:' + SEASON_TAGS[s] + '_crops', seed))
  }
})

ServerEvents.generateData('after_mods', event => {
  var values = {}
  for (var id in CROPS) {
    var c = CLIMATE[CROPS[id][1]]
    values[id] = {
      temp_optimal: { min: c[0], max: c[1] }, temp_survival: { min: c[2], max: c[3] },
      humidity_optimal: { min: c[4], max: c[5] }, humidity_survival: { min: c[6], max: c[7] }
    }
  }
  event.json('create_cultivation:data_maps/block/crop_climate', { values: values })
})
