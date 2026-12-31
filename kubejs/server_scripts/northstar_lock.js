// Northstar закрыт до эпохи 6: ракету собрать нельзя. Открывая эпоху, убрать этот файл.
const NS_LOCKED = ['rocket_station', 'rocket_controls', 'rocket_thruster', 'rocket_combustion_chamber', 'interplanetary_navigator', 'rocket_waypoint', 'space_atlas']

ServerEvents.recipes(event => {
  NS_LOCKED.forEach(id => event.remove({ output: 'northstar:' + id }))
})

// Дробление Northstar перебивает известняковый песок TFMG (limesand.js) и базальт Garnished. Рутил остаётся из песка.
ServerEvents.recipes(event => {
  event.remove({ id: 'northstar:crushing/limestone' })
  event.remove({ id: 'northstar:crushing/basalt' })
})
