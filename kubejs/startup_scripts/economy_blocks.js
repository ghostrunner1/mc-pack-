// Приёмный пункт — серверная скупка ресурсов (логика в server_scripts/economy.js).
// Крафтится на верстаке (рецепт mcpack:buyer в economy.js), ломается киркой и выпадает сам.
// Квота в economy.js считается на игрока, поэтому число пунктов на доход не влияет.
// Модель и текстуры 32×32 — в kubejs/assets/mcpack (верх и низ отличаются от боков).
StartupEvents.registry('block', event => {
  event.create('mcpack:buyer')
    .displayName('Приёмный пункт')
    .soundType('metal')
    .hardness(3)
    .resistance(6)
    .requiresTool(true)
    .tagBlock('minecraft:mineable/pickaxe')
    .texture('mcpack:block/buyer_side')
})

// Скупка: цена за партию (batch штук) в спурах; quota — штук в день на игрока.
// Держать НИЖЕ цен рынка Delivery Required (железо 10, уголь 2, латунь 10 за штуку), иначе будет перекуп.
global.mcpackBuy = {
  'minecraft:coal': { batch: 16, price: 16, quota: 512 },
  'minecraft:copper_ingot': { batch: 16, price: 48, quota: 256 },
  'minecraft:iron_ingot': { batch: 16, price: 80, quota: 256 },
  'minecraft:gold_ingot': { batch: 16, price: 112, quota: 128 },
  'create:zinc_ingot': { batch: 16, price: 48, quota: 256 },
  'minecraft:redstone': { batch: 16, price: 32, quota: 256 },
  'minecraft:lapis_lazuli': { batch: 16, price: 64, quota: 128 },
  'minecraft:quartz': { batch: 16, price: 80, quota: 128 },
  'create:andesite_alloy': { batch: 16, price: 32, quota: 256 },
  'create:brass_ingot': { batch: 16, price: 80, quota: 256 },
  'tfmg:steel_ingot': { batch: 16, price: 160, quota: 128 },
  'tfmg:plastic_sheet': { batch: 16, price: 160, quota: 128 },
  'minecraft:wheat': { batch: 16, price: 16, quota: 256 },
  'minecraft:bread': { batch: 16, price: 16, quota: 256 }
}

// Надбавка за фуражку Генерала на голове. Работает на обеих сторонах: и для продажи, и для подсказки в окне.
const BUYER_CAP_BONUS = 10   // процентов
global.mcpackBuyerPay = (player, pay) => {
  if (String(player.getItemBySlot('head').id) !== 'mcpack:general_cap') return pay
  return Math.floor(pay * (100 + BUYER_CAP_BONUS) / 100)
}

// Сюда server_scripts/economy.js кладёт функции продажи для окна (сам global серверным скриптам менять нельзя).
global.mcpackBuyer = {}
