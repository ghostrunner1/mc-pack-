// Полуфабрикат камеры сгорания (рецепт — server_scripts/rocket.js), картинка — готовой камеры из Northstar.
StartupEvents.registry('item', event => {
  event.create('mcpack:unfinished_rocket_chamber', 'create:sequenced_assembly').displayName('Незавершённая камера сгорания').texture('northstar:item/rocket_combustion_chamber')
})
