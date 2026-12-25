// Урон разбойников по игрокам: 1 — как у игрока с той же пушкой. Генерал не ослабляется, он босс.
const RAIDER_DAMAGE = 0.4

EntityEvents.beforeHurt('minecraft:player', event => {
  var shooter = event.source.actual
  if (!shooter || shooter.type != 'minecraft:pillager' || shooter.persistentData.getBoolean('mcpackGeneral')) return
  event.damage = event.damage * RAIDER_DAMAGE
})
