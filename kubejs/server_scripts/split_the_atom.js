// Split the Atom: жители и колонисты не болеют от радиации, скот и игроки — болеют.
// Замок до эпохи 5 и вырезанные бомбы и электрика — в epoch_lock.js, своя сталь выключена в config/sta-common.toml.
ServerEvents.tags('entity_type', event => {
  event.add('sta:radiation_immune', ['minecraft:villager', 'minecolonies:citizen', 'minecolonies:visitor'])
})
