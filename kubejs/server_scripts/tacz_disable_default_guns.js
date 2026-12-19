// Оружие стандартного пака TaCZ (id tacz:gun/...) нельзя скрафтить на оружейном столе:
// сборка оружия переедет на линии Create.
// Патроны и обвесы не трогаем: на них завязан TaCZ: Creatified.
ServerEvents.recipes(event => {
  event.remove({ type: 'tacz:gun_smith_table_crafting', id: /^tacz:gun\// })
  // Cyber Armorer (Cyberpunk 2077) — оружие эпохи 5, тоже только через Create
  event.remove({ type: 'tacz:gun_smith_table_crafting', id: /^cyber_armorer:gun\// })
})
