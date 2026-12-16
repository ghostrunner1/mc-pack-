// Оружие из стандартного пака TaCZ (id tacz:gun/...) нельзя скрафтить на оружейном столе.
// Пушки Daffa's Arsenal пока крафтятся на столе как обычно; позже их сборка переедет на линии Create.
// Патроны и обвесы стандартного пака не трогаем: на них завязан TaCZ: Creatified.
ServerEvents.recipes(event => {
  event.remove({ type: 'tacz:gun_smith_table_crafting', id: /^tacz:gun\// })
})
