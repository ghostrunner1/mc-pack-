// Enchanted: Wands & Tomes: жезлы выключены (бесконечный дальнобой без патронов), остаются только томы.
// Рецепты томов позже переведём на Create.
ServerEvents.recipes(event => {
  event.remove({ id: /^enchanted_wands_tomes:(.+_wand|wand_.+)$/ })
})
