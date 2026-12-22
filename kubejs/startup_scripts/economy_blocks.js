// Приёмный пункт — серверная скупка ресурсов (логика в server_scripts/economy.js).
// В выживании не крафтится и не ломается: ставит админ из творческого.
StartupEvents.registry('block', event => {
  event.create('mcpack:buyer')
    .displayName('Приёмный пункт')
    .soundType('metal')
    .unbreakable()
    .noDrops()
    .texture('create:block/brass_casing')
})
