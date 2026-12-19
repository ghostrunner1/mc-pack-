// Импланты Chromeware у мобов — только у разбойников (иллагеров), и только с эпохи 5.
// Остальным, кого мод хромирует по умолчанию, хром запрещён тегом chromeware:no_cyberware.
ServerEvents.tags('entity_type', event => {
  event.add('chromeware:no_cyberware', [
    'minecraft:zombie', 'minecraft:zombie_villager', 'minecraft:husk', 'minecraft:drowned',
    'minecraft:zombified_piglin', 'minecraft:skeleton', 'minecraft:stray', 'minecraft:wither_skeleton',
    'minecraft:bogged', 'minecraft:piglin', 'minecraft:piglin_brute', 'minecraft:villager',
    'minecraft:wandering_trader', 'minecraft:witch', 'minecraft:enderman', 'minecraft:iron_golem',
    'minecraft:warden', '#minecraft:zombies', '#minecraft:skeletons'
  ])
  event.add('chromeware:no_cyberware', 'guardvillagers:guard')
})
