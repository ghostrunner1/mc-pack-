// Приёмный пункт — серверная скупка ресурсов (логика в server_scripts/economy.js).
// В выживании не крафтится и не ломается: ставит админ из творческого.
// Модель и текстуры 32×32 — в kubejs/assets/mcpack (верх и низ отличаются от боков).
StartupEvents.registry('block', event => {
  event.create('mcpack:buyer')
    .displayName('Приёмный пункт')
    .soundType('metal')
    .unbreakable()
    .noDrops()
    .texture('mcpack:block/buyer_side')
})
