// Предметы штаба разбойников (логика — server_scripts/general.js, текстуры — tools/textures/general.py).
StartupEvents.registry('item', event => {
  event.create('mcpack:raider_report').displayName('Донесение капитана').maxStackSize(16)
    .tooltip(Text.gray('С крупных баз разбойников, начиная с эпохи стали.')).tooltip(Text.gray('Три донесения и пустая карта укажут путь к штабу.')).texture('mcpack:item/hq/raider_report')
  event.create('mcpack:hq_plan').displayName('Сводка донесений').unstackable()
    .tooltip(Text.gray('ПКМ — найти ближайший штаб разбойников.')).texture('mcpack:item/hq/hq_plan')
  event.create('mcpack:general_case').displayName('Сейф Генерала').unstackable()
    .tooltip(Text.gray('Вскройте на камнерезе: внутри любой чертёж эпохи нефти на выбор.')).texture('mcpack:item/hq/general_case')
  event.create('mcpack:general_chip').displayName('Чип Генерала').unstackable()
    .tooltip(Text.gold('Трофей последнего боя на Марсе. Он всё ещё принимает.')).tooltip(Text.gray('Вскройте на камнерезе: внутри любой легендарный чертёж на выбор.')).texture('mcpack:item/hq/general_chip')
  event.create('mcpack:general_cap').displayName('Фуражка Генерала').unstackable()
    .tooltip(Text.gold('Трофей с Генерала, один с каждого собора.')).tooltip(Text.gray('Можно надеть. Приёмный пункт платит владельцу на 10 % больше.')).texture('mcpack:item/hq/general_cap')
})
