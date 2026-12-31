// Импланты Chromeware игрокам — только с эпохи 5 (решение Олега 26.12 и 31.12).
// Имплант ставится только на хирургическом кресле, поэтому до эпохи 5 на него нельзя сесть.
// Крафт не трогаем: детали можно готовить заранее. Творческий режим не ограничен.
const CHROME_EPOCH = 5

BlockEvents.rightClicked('chromeware:surgery_chair', event => {
  var p = event.player
  if (!p || p.isCreative()) return
  if (epochData(event.server).getInt('epoch') >= CHROME_EPOCH) return
  if (String(event.hand) == 'MAIN_HAND') p.displayClientMessage(Component.gold('Ставить хром рано: сначала победите Генерала разбойников.'), true)
  event.cancel()
})

// Чипы вставляются в шею без кресла, их держит миксин ChromeShardMixin из mcpack-fixes
const ChromeGate = Java.loadClass('ru.oleg.fixes.ChromeGate')

ServerEvents.tick(event => {
  if (event.server.tickCount % 20 != 0) return
  ChromeGate.setOpen(epochData(event.server).getInt('epoch') >= CHROME_EPOCH)
})
