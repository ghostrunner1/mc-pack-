// Пули налётчиков (server_scripts/raids.js) не бьют стекло: в TaCZ стекло ломается от любой пули, и отряд вынес бы теплицы.
// Приоритет — готовым объектом, не строкой 'highest': перевод строки запускает сканирование реестров KubeJS, и загрузка модов намертво виснет через раз.
NativeEvents.onEvent(Java.loadClass('net.neoforged.bus.api.EventPriority').HIGHEST, 'com.tacz.guns.api.event.server.AmmoHitBlockEvent', event => {
  var shooter = event.getAmmo().getOwner()
  if (!shooter || String(shooter.type) !== 'minecraft:pillager' || !shooter.persistentData.contains('mcpackRaid')) return
  if (!/glass/.test(String(event.getState().getBlock()))) return
  event.setCanceled(true)
  event.getAmmo().discard()
})
