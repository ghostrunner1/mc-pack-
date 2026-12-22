// Броня магов (Iron's Spells): родная защита как у алмаза, опускаем до уровня эпох 2–3.
// Странствующий маг — как кольчуга, пугало и школьные комплекты — как железо. Мана и сила заклинаний остаются.
StartupEvents.postInit(event => {
  var iron = Java.loadClass('net.minecraft.world.item.ArmorMaterials').IRON.value().defense()
  var chain = Java.loadClass('net.minecraft.world.item.ArmorMaterials').CHAIN.value().defense()
  var reg = Java.loadClass('io.redspace.ironsspellbooks.registries.ArmorMaterialRegistry')
  reg.WANDERING_MAGICIAN.value().defense().putAll(chain)
  reg.PUMPKIN.value().defense().putAll(iron)
  reg.SCHOOL.value().defense().putAll(iron)
})
