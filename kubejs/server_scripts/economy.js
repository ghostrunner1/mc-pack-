// Серверная экономика на монетах Numismatics.
// 1) Приёмный пункт (блок mcpack:buyer): ПКМ с ресурсом — продать стопку из руки, Shift+ПКМ — всё
//    такое же из инвентаря, ПКМ пустой рукой — цены и остаток квоты.
// 2) Награда за убийство капитана разбойников, растёт с эпохой.
// Монеты нельзя чеканить, поэтому всё ограничено игровым днём: квота на каждый ресурс
// и число оплачиваемых капитанов — на игрока. Деплоеры и прочие фейковые игроки не считаются.

// Цена за партию (batch штук) в спурах; quota — штук в день на игрока.
// Держать НИЖЕ цен рынка Delivery Required (железо 10, уголь 2, латунь 10 за штуку), иначе будет перекуп.
const ECO_BUY = {
  'minecraft:coal': { batch: 16, price: 16, quota: 128 },
  'minecraft:copper_ingot': { batch: 16, price: 48, quota: 64 },
  'minecraft:iron_ingot': { batch: 16, price: 80, quota: 64 },
  'minecraft:gold_ingot': { batch: 16, price: 112, quota: 32 },
  'create:zinc_ingot': { batch: 16, price: 48, quota: 64 },
  'minecraft:redstone': { batch: 16, price: 32, quota: 64 },
  'minecraft:lapis_lazuli': { batch: 16, price: 64, quota: 32 },
  'minecraft:quartz': { batch: 16, price: 80, quota: 32 },
  'create:andesite_alloy': { batch: 16, price: 32, quota: 64 },
  'create:brass_ingot': { batch: 16, price: 80, quota: 64 },
  'tfmg:steel_ingot': { batch: 16, price: 160, quota: 32 },
  'tfmg:plastic_sheet': { batch: 16, price: 160, quota: 32 },
  'minecraft:wheat': { batch: 16, price: 16, quota: 64 },
  'minecraft:bread': { batch: 16, price: 16, quota: 64 }
}
// Награда за капитана в спурах по эпохам 0..5 и сколько капитанов в день оплачивается.
const ECO_BOUNTY = [32, 64, 128, 256, 384, 512]
const ECO_BOUNTY_PER_DAY = 5
const ECO_COINS = [
  ['numismatics:sun', 4096], ['numismatics:crown', 512], ['numismatics:cog', 64],
  ['numismatics:sprocket', 16], ['numismatics:bevel', 8], ['numismatics:spur', 1]
]

// Счётчики игрока за текущий игровой день; с новым днём всё обнуляется.
function ecoCounters(server, player) {
  var root = server.persistentData
  var day = Math.floor(Number(server.overworld().getDayTime()) / 24000)
  if (!root.contains('mcpackEco') || root.getCompound('mcpackEco').getInt('day') !== day) {
    root.put('mcpackEco', { day: day })
  }
  var eco = root.getCompound('mcpackEco')
  var id = String(player.uuid)
  if (!eco.contains(id)) eco.put(id, {})
  return eco.getCompound(id)
}

function ecoPay(player, spurs) {
  var left = spurs
  for (var i = 0; i < ECO_COINS.length; i++) {
    var n = Math.floor(left / ECO_COINS[i][1])
    left -= n * ECO_COINS[i][1]
    while (n > 0) {
      var part = Math.min(n, 64)
      player.give(Item.of(ECO_COINS[i][0], part))
      n -= part
    }
  }
}

function ecoShowPrices(server, player) {
  var used = ecoCounters(server, player)
  player.tell(Text.gold('Приёмный пункт: цена за партию и сколько ещё примут сегодня'))
  for (var id in ECO_BUY) {
    if (!Item.exists(id)) continue
    var e = ECO_BUY[id]
    player.tell(Text.gray('• ').append(Item.of(id).hoverName).append(' ×' + e.batch + ' = ' + e.price + ' сп. (осталось ' + (e.quota - used.getInt(id)) + ')'))
  }
}

function ecoSell(server, player, held, all) {
  var id = String(held.id)
  var entry = ECO_BUY[id]
  if (!entry) {
    player.tell(Text.red('Это здесь не принимают. ПКМ пустой рукой — список.'))
    return 0
  }
  var used = ecoCounters(server, player)
  var stacks = []
  if (all) {
    var inv = player.inventory
    for (var s = 0; s < inv.getContainerSize(); s++) {
      if (String(inv.getItem(s).id) === id) stacks.push(inv.getItem(s))
    }
  } else {
    stacks.push(held)
  }
  var have = 0
  for (var a = 0; a < stacks.length; a++) have += stacks[a].count
  var room = entry.quota - used.getInt(id)
  if (room < entry.batch) {
    player.tell(Text.red('На сегодня склад полон, приходи завтра.'))
    return 0
  }
  var batches = Math.floor(Math.min(have, room) / entry.batch)
  if (batches < 1) {
    player.tell(Text.red('Нужна партия не меньше ' + entry.batch + ' шт.'))
    return 0
  }
  var name = held.hoverName.copy()
  var count = batches * entry.batch
  var left = count
  for (var b = 0; b < stacks.length && left > 0; b++) {
    var take = Math.min(left, stacks[b].count)
    stacks[b].shrink(take)
    left -= take
  }
  used.putInt(id, used.getInt(id) + count)
  var pay = batches * entry.price
  ecoPay(player, pay)
  player.tell(Text.green('Продано: ').append(name).append(' ×' + count + ' за ' + pay + ' сп.'))
  return pay
}

BlockEvents.rightClicked('mcpack:buyer', event => {
  var player = event.player
  if (String(event.hand) !== 'MAIN_HAND' || player.isFake()) return
  var held = player.mainHandItem
  if (held.isEmpty()) ecoShowPrices(event.server, player)
  else ecoSell(event.server, player, held, player.isShiftKeyDown())
  event.cancel()
})

EntityEvents.death('minecraft:pillager', event => {
  var mob = event.entity
  var killer = event.source.player
  if (!killer || killer.isFake()) return
  var head = mob.getItemBySlot('head')
  if (!mob.isPatrolLeader() && String(head.id) !== 'minecraft:white_banner') return
  var server = event.server
  var used = ecoCounters(server, killer)
  if (used.getInt('captains') >= ECO_BOUNTY_PER_DAY) {
    killer.tell(Text.gray('За капитанов на сегодня больше не платят.'))
    return
  }
  used.putInt('captains', used.getInt('captains') + 1)
  var pay = ECO_BOUNTY[Math.max(0, Math.min(5, server.persistentData.getInt('epoch')))]
  ecoPay(killer, pay)
  killer.tell(Text.gold('Награда за капитана: ' + pay + ' сп.'))
})
