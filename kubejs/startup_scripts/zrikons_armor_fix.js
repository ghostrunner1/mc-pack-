// Zrikon's Military Armor: мод выставляет броне прочность 0, поэтому она ломается с первого попадания.
// Даём прочность как у незерита (множитель 37: шлем 407, нагрудник 592, поножи 555, ботинки 481).
ItemEvents.modification(event => {
  event.modify(/^zrikons_military_armor:/, item => {
    var it = item.item
    if (typeof it.getType !== 'function') return
    var type = it.getType()
    if (!type || typeof type.getDurability !== 'function') return
    item.setMaxDamage(type.getDurability(37))
  })
})
