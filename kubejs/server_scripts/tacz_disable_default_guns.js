// Оружие стандартного пака TaCZ (id tacz:gun/...) нельзя скрафтить на оружейном столе:
// сборка оружия переедет на линии Create.
// Патроны и обвесы не трогаем: на них завязан TaCZ: Creatified.
ServerEvents.recipes(event => {
  event.remove({ type: 'tacz:gun_smith_table_crafting', id: /^tacz:gun\// })
})
