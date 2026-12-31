// Урон разбойников по игрокам: 1 — как у игрока с той же пушкой.
// Бронебойная часть пули TaCZ (у АК четверть, у M700 половина) в игре идёт мимо брони; у разбойников её броня держит.
// Хедшоты по игрокам отключены в startup_scripts/raider_aim.js.
const RAIDER_DAMAGE = 0.4
// Киберпсих один и попадает редко: его урон режем слабее, потолок на попадание тот же
const RAIDER_PSYCHO_DAMAGE = 0.8
// Генерал: без потолка его AWM снимал 46–93 за выстрел даже в Beta 7 (в хроме до 130), это смерть с одного попадания
const RAIDER_GENERAL_DAMAGE = 0.5
// Потолок на одну пулю: броня считается до ослабления, и без него M95, HM50B и Grad убивали с одного попадания в лучшей броне
const RAIDER_HIT_MAX = 14
const RaiderCombatRules = Java.loadClass('net.minecraft.world.damagesource.CombatRules')

EntityEvents.beforeHurt('minecraft:player', event => {
  var shooter = event.source.actual
  if (!shooter || shooter.type != 'minecraft:pillager') return
  var damage = event.damage
  if (String(event.source.typeHolder().getRegisteredName()) === 'tacz:bullet_ignore_armor') {
    var p = event.entity
    damage = RaiderCombatRules.getDamageAfterAbsorb(p, damage, event.source, p.getArmorValue(), p.getAttributeValue('minecraft:generic.armor_toughness'))
  }
  var share = shooter.persistentData.getBoolean('mcpackGeneral') ? RAIDER_GENERAL_DAMAGE : String(shooter.persistentData.getString('mcpackBoss')) === 'psycho' ? RAIDER_PSYCHO_DAMAGE : RAIDER_DAMAGE
  event.damage = Math.min(damage * share, RAIDER_HIT_MAX)
})
