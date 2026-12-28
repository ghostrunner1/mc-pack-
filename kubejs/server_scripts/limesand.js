// Известняк дробили сразу 4 мода, выигрывала дроблёная соль Garnished, и известняковый песок TFMG было не получить.
// Дробильные колёса дают песок (рецепт Ultimate Factory: ещё кварц 12,5 % и лазурит 8 %), соль осталась в жернове.
ServerEvents.recipes(event => {
  event.remove({ id: 'garnished:crushing/crushed_salt' })
  event.remove({ id: 'garnished:integration/create_aquatic_ambitions/crushed_salt_crushing' })
  event.remove({ id: 'create:crushing/misc/scrap_limestone' })
  event.remove({ id: 'tfmg:crushing/limestone' })
})
