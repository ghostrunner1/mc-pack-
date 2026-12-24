// Иловая земля (Regions Unexplored) подходит в рецепты вместо обычной.
// Исключения: у иловой земли там уже есть свой рецепт из тех же продуктов, иначе они пересекутся;
// либо рецепт берёт любую землю по тегу, и замена выкинула бы из него дёрн, подзол и остальное.
const SILT_DIRT_SKIP = [
  'minecraft:coarse_dirt',
  'regions_unexplored:ashen_dirt_from_dirt',
  /^create:pressing\/.*path$/,
  /^create:filling\/.*grass_block$/,
  /^create:mixing\/.*mud/,
  'create:haunting/soul_soil',
  'create_cultivation:cultivation_base',
  /mud_pie/
]

ServerEvents.recipes(event => {
  if (!Item.exists('regions_unexplored:silt_dirt')) return
  event.replaceInput(
    { not: SILT_DIRT_SKIP.map(id => ({ id: id })) },
    'minecraft:dirt',
    ['minecraft:dirt', 'regions_unexplored:silt_dirt']
  )
})
