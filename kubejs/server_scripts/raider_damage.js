// Урон разбойников по игрокам: 1 — как у игрока с той же пушкой. Генерал не ослабляется, он босс.
// Бронебойная часть пули TaCZ (у АК четверть, у M700 половина) в игре идёт мимо брони; у разбойников её броня держит.
// Хедшоты по игрокам отключены в startup_scripts/raider_aim.js.
const RAIDER_DAMAGE = 0.4
const RaiderCombatRules = Java.loadClass('net.minecraft.world.damagesource.CombatRules')

EntityEvents.beforeHurt('minecraft:player', event => {
  var shooter = event.source.actual
  if (!shooter || shooter.type != 'minecraft:pillager' || shooter.persistentData.getBoolean('mcpackGeneral')) return
  var damage = event.damage
  if (String(event.source.typeHolder().getRegisteredName()) === 'tacz:bullet_ignore_armor') {
    var p = event.entity
    damage = RaiderCombatRules.getDamageAfterAbsorb(p, damage, event.source, p.getArmorValue(), p.getAttributeValue('minecraft:generic.armor_toughness'))
  }
  event.damage = damage * RAIDER_DAMAGE
})
