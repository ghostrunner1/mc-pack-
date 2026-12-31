// Дробление Northstar перебивает известняковый песок TFMG (limesand.js) и базальт Garnished. Рутил остаётся из песка.
ServerEvents.recipes(event => {
  event.remove({ id: 'northstar:crushing/limestone' })
  event.remove({ id: 'northstar:crushing/basalt' })
})
