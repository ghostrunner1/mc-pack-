// Разбойники целятся игроку в глаза: каждое третье попадание шло в голову. По игрокам их хедшоты не считаются.
// Урон — server_scripts/raider_damage.js. Генерал бьёт как раньше.
NativeEvents.onEvent('com.tacz.guns.api.event.common.EntityHurtByGunEvent$Pre', event => {
  var shooter = event.getAttacker()
  var target = event.getHurtEntity()
  if (!shooter || !target || !event.isHeadShot()) return
  if (String(shooter.type) !== 'minecraft:pillager' || String(target.type) !== 'minecraft:player') return
  if (shooter.persistentData.getBoolean('mcpackGeneral')) return
  event.setHeadshot(false)
})
