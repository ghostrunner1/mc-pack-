// Окно «Приёмного пункта» на LDLib2. Собирается одинаково на клиенте и сервере, поэтому лежит в startup.
// Продажа идёт только на сервере через global.mcpackBuyer (server_scripts/economy.js), клиент лишь показывает.
// Текстуры: tools/textures/buyer_gui.py.

function buyerIcon(id) {
  var tex = new ItemStackTexture()
  tex.setItems(Item.of(id))
  return tex
}

function buyerTex(name, w, h) {
  return SpriteTexture.of('mcpack:textures/gui/buyer_' + name + '.png').setSprite(0, 0, w, h)
}

// left()/width() и подобные в KubeJS перекрыты одноимёнными геттерами, поэтому только set-методы.
function buyerPlace(el, x, y, w, h) {
  el.layout(l => {
    l.setPositionType('ABSOLUTE')
    l.setPosition('LEFT', x)
    l.setPosition('TOP', y)
    if (w !== undefined) l.setWidth(w)
    if (h !== undefined) l.setHeight(h)
  })
  return el
}

function buyerBox(x, y, w, h) {
  return buyerPlace(new UIElement(), x, y, w, h)
}

function buyerLabel(text, x, y, w, h, color, align, size) {
  var label = new Label()
  label.setText(text)
  buyerPlace(label, x, y, w, h)
  label.textStyle(t => t.textColor(color).textShadow(false).fontSize(size || 9).textAlignHorizontal(align).textAlignVertical('CENTER'))
  label.setAllowHitTest(false)
  return label
}

function buyerBuild(event) {
  var player = event.player
  var server = !event.level.isClientSide()
  var ids = Object.keys(global.mcpackBuy)
  var used = ids.map(() => 0)
  var have = ids.map(() => 0)
  var cards = []
  var bars = []
  var message = ''

  var root = new UIElement()
  root.layout(l => { l.setWidth(232); l.setHeight(212) })
  root.style(s => s.background(buyerTex('window', 232, 212)))
  root.addChild(buyerLabel('Приёмный пункт', 50, 7, 132, 13, 0xFFFFDC74 | 0, 'CENTER'))

  var coins = buyerLabel('', 13, 111, 140, 11, 0xFFFFDC74 | 0, 'LEFT', 8)
  root.addChild(coins)

  ids.forEach((id, i) => {
    var e = global.mcpackBuy[id]
    var card = buyerBox(8 + (i % 7) * 31, 24 + Math.floor(i / 7) * 41, 30, 40)
    card.style(s => s.background(buyerTex('card', 30, 40)))
    var icon = buyerBox(7, 6, 16, 16)
    icon.style(s => s.background(buyerIcon(id)))
    icon.setAllowHitTest(false)
    var bar = buyerBox(5, 34, 0, 3)
    bar.style(s => s.background(buyerTex('bar', 4, 3)))
    bar.setAllowHitTest(false)
    card.addChildren(icon, buyerLabel(String(global.mcpackBuyerPay(player, e.price)), 1, 24, 28, 9, 0xFF3A2411 | 0, 'CENTER', 8), bar)
    if (server) {
      card.addServerEventListener('mouseDown', ev => {
        if (ev.button !== 0 && ev.button !== 1) return
        var res = global.mcpackBuyer.sell(player, id, ev.button === 1)
        message = res.error ? '!' + res.error : '+' + res.pay + ' сп.'
      })
    } else {
      card.addServerEventListener('mouseDown', ev => {})
      var over = false
      card.addEventListener('mouseEnter', ev => { over = true; paint(i, over) })
      card.addEventListener('mouseLeave', ev => { over = false; paint(i, over) })
      card.addEventListener('hoverTooltips', ev => {
        ev.hoverTooltips = HoverTooltips.empty().append([
          Item.of(id).hoverName,
          Text.gold(e.batch + ' шт. = ' + global.mcpackBuyerPay(player, e.price) + ' сп.'),
          Text.gray('Примут сегодня: ' + (e.quota - used[i]) + ' из ' + e.quota),
          Text.gray('У тебя: ' + have[i]),
          Text.gray('ЛКМ — партия, ПКМ — всё')
        ])
      })
    }
    cards.push(card)
    bars.push(bar)
    root.addChild(card)
  })

  function paint(i, over) {
    var e = global.mcpackBuy[ids[i]]
    var open = e.quota - used[i] >= e.batch
    var ready = open && have[i] >= e.batch
    cards[i].style(s => s.background(buyerTex(!open ? 'card_off' : over && ready ? 'card_hover' : 'card', 30, 40)))
    bars[i].layout(l => l.setWidth(Math.round(20 * Math.min(1, used[i] / e.quota))))
    bars[i].style(s => s.background(buyerTex(open ? 'bar' : 'bar_full', 4, 3)))
  }

  var all = new Button()
  all.setText('Продать всё')
  buyerPlace(all, 159, 109, 66, 15)
  all.buttonStyle(b => b.baseTexture(buyerTex('button', 66, 15)).hoverTexture(buyerTex('button_hover', 66, 15)).pressedTexture(buyerTex('button_pressed', 66, 15)))
  all.textStyle(t => t.textColor(0xFF3A2411 | 0).textShadow(false).fontSize(8))
  all.setOnServerClick(ev => {
    if (!server) return
    var pay = global.mcpackBuyer.sellAll(player)
    message = pay > 0 ? '+' + pay + ' сп.' : '!Сдавать пока нечего.'
  })
  root.addChild(all)

  var slots = new InventorySlots()
  buyerPlace(slots, 35, 127)
  slots.apply(slot => slot.style(s => s.background(buyerTex('slot', 18, 18))))
  root.addChild(slots)

  var sync = new BindableValue()
  sync.bind(DataBindingBuilder.stringS2C(() => String(server ? global.mcpackBuyer.state(player) + '|' + message : ''))
    .remoteSetter(value => {
      var parts = String(value).split('|')
      if (parts.length < 3) return
      parts[0].split(',').forEach((p, i) => {
        used[i] = parseInt(p.split(':')[0])
        have[i] = parseInt(p.split(':')[1])
        paint(i, false)
      })
      var bad = parts[2].charAt(0) === '!'
      coins.setText(bad ? parts[2].substring(1) : 'Монеты: ' + parts[1] + ' сп.' + (parts[2] ? '  ' + parts[2] : ''))
      coins.textStyle(t => t.textColor((bad ? 0xFFE8875A : 0xFFFFDC74) | 0))
    }).build())
  root.addChild(sync)

  return root
}

// Без modularUI клиент вылетает, поэтому при любой ошибке показываем подсказку (ячейки обязаны совпасть с серверными).
LDLib2UI.block('mcpack:buyer', event => {
  var root
  try {
    root = buyerBuild(event)
  } catch (err) {
    console.error('[buyer_ui] ' + err)
    var hint = new Label()
    hint.setText('Окно не открылось. Сдай ресурс, держа его в руке.')
    root = new UIElement()
    root.addChildren(hint, new InventorySlots())
  }
  event.modularUI = ModularUI.of(UI.of(root), event.player)
})
