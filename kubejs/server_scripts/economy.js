// Серверная экономика на монетах Numismatics.
// 1) Приёмный пункт (блок mcpack:buyer): ПКМ с ресурсом — продать стопку из руки, Shift+ПКМ — всё
//    такое же из инвентаря, ПКМ пустой рукой или чужим предметом — окно (startup_scripts/buyer_ui.js).
// 2) Награда за убийство капитана разбойников, растёт с эпохой.
// Монеты нельзя чеканить, поэтому всё ограничено игровым днём: квота на каждый ресурс
// и число оплачиваемых капитанов — на игрока. Деплоеры и прочие фейковые игроки не считаются.

// Цены и квоты — в startup_scripts/economy_blocks.js (их показывает и окно на клиенте).
const ECO_BUY = global.mcpackBuy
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
    player.tell(Text.gray('• ').append(Item.of(id).hoverName).append(' ×' + e.batch + ' = ' + global.mcpackBuyerPay(player, e.price) + ' сп. (осталось ' + (e.quota - used.getInt(id)) + ')'))
  }
}

function ecoStacks(player, id) {
  var inv = player.inventory
  var out = []
  for (var s = 0; s < inv.getContainerSize(); s++) {
    if (String(inv.getItem(s).id) === id) out.push(inv.getItem(s))
  }
  return out
}

// Продаёт целыми партиями (не больше maxBatches) из переданных стопок. Возвращает { count, pay } или { error }.
function ecoSellStacks(server, player, id, stacks, maxBatches) {
  var entry = ECO_BUY[id]
  if (!entry) return { error: 'Это здесь не принимают.' }
  var used = ecoCounters(server, player)
  var room = entry.quota - used.getInt(id)
  if (room < entry.batch) return { error: 'Склад полон, приходи завтра.' }
  var have = 0
  for (var a = 0; a < stacks.length; a++) have += stacks[a].count
  var batches = Math.min(maxBatches, Math.floor(Math.min(have, room) / entry.batch))
  if (batches < 1) return { error: 'Нужно хотя бы ' + entry.batch + ' шт.' }
  var count = batches * entry.batch
  var left = count
  for (var b = 0; b < stacks.length && left > 0; b++) {
    var take = Math.min(left, stacks[b].count)
    stacks[b].shrink(take)
    left -= take
  }
  used.putInt(id, used.getInt(id) + count)
  var pay = global.mcpackBuyerPay(player, batches * entry.price)
  ecoPay(player, pay)
  questGrant(player, 'sold')
  return { count: count, pay: pay }
}

function ecoSell(server, player, held, all) {
  var id = String(held.id)
  var name = held.hoverName.copy()
  var res = ecoSellStacks(server, player, id, all ? ecoStacks(player, id) : [held], 9999)
  if (res.error) player.tell(Text.red(res.error))
  else player.tell(Text.green('Продано: ').append(name).append(' ×' + res.count + ' за ' + res.pay + ' сп.'))
}

// Мост для окна (startup_scripts/buyer_ui.js): вызывается только на стороне сервера.
// «сдано:в инвентаре» по каждому ресурсу в порядке ECO_BUY, затем монеты игрока в спурах
global.mcpackBuyer.state = player => {
  var used = ecoCounters(player.server, player)
  var have = {}
  var inv = player.inventory
  for (var s = 0; s < inv.getContainerSize(); s++) {
    var it = inv.getItem(s)
    if (!it.isEmpty()) have[String(it.id)] = (have[String(it.id)] || 0) + it.count
  }
  var out = []
  for (var id in ECO_BUY) out.push(used.getInt(id) + ':' + (have[id] || 0))
  var coins = 0
  ECO_COINS.forEach(c => { coins += (have[c[0]] || 0) * c[1] })
  return out.join(',') + '|' + coins
}
global.mcpackBuyer.sell = (player, id, all) => ecoSellStacks(player.server, player, id, ecoStacks(player, id), all ? 9999 : 1)
global.mcpackBuyer.sellAll = player => {
  var pay = 0
  for (var id in ECO_BUY) {
    var res = ecoSellStacks(player.server, player, id, ecoStacks(player, id), 9999)
    if (res.pay) pay += res.pay
  }
  return pay
}

BlockEvents.rightClicked('mcpack:buyer', event => {
  var player = event.player
  if (String(event.hand) !== 'MAIN_HAND' || player.isFake()) return
  var held = player.mainHandItem
  if (held.isEmpty() || !ECO_BUY[String(held.id)]) {
    if (!LDLib2UIFactory.openBlockUI(player, event.block.pos, 'mcpack:buyer')) ecoShowPrices(event.server, player)
  } else ecoSell(event.server, player, held, player.isShiftKeyDown())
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

ServerEvents.recipes(event => {
  event.shaped('mcpack:buyer', ['SES', 'SCS', 'SVS'], {
    S: 'create:brass_sheet',
    E: 'create:electron_tube',
    C: 'create:brass_casing',
    V: 'create:item_vault'
  }).id('mcpack:buyer')
})
