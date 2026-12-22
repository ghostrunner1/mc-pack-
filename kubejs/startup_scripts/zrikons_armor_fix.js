// Zrikon's Military Armor: мод выставляет броне прочность 0, поэтому она ломается с первого попадания.
// Даём прочность как у незерита (множитель 37). Часть брони определяем по концу id:
// прежний вариант через item.item.getType() молча ничего не менял.
ItemEvents.modification(event => {
  event.modify(/^zrikons_military_armor:.*_helmet$/, item => { item.setMaxDamage(407) })
  event.modify(/^zrikons_military_armor:.*_chestplate$/, item => { item.setMaxDamage(592) })
  event.modify(/^zrikons_military_armor:.*_leggings$/, item => { item.setMaxDamage(555) })
  event.modify(/^zrikons_military_armor:.*_boots$/, item => { item.setMaxDamage(481) })
})
