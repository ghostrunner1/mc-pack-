const ZKinds = Object.keys(BASE_KINDS)
const ZOther = ['create_structures_arise:pillagersteampunkairship','create_structures_arise:pillager_boat','create_structures_arise:crimsite_tower','create_structures_arise:create_dungeon_base','create_structures_arise:towerofochrum','create_ltab:kings_castle','create_ltab:thecastle','create_ltab:snow_fort','create_ltab:pillage','create_ltab:oil_rig','terralith:desert_outpost','terralith:mage_complex','terralith:mage_tower','supplementaries:galleon','graveyard:small_desert_graveyard','minecraft:mansion']
const ZChunkPos = Java.loadClass('net.minecraft.world.level.ChunkPos')
const ZBox = Java.loadClass('net.minecraft.world.level.levelgen.structure.BoundingBox')
const ZSection = Java.loadClass('net.minecraft.core.SectionPos')
const ZIll = /^minecraft:(pillager|vindicator|evoker|ravager|vex|illusioner)$/
const ZQ = { list: ZKinds.concat(ZOther), i: 0, got: [] }
function zlog(s) { console.info('[Z] ' + s) }
function zmobs(level, b, pad) {
  var c = {}
  level.getEntitiesWithin(AABB.of(b.x0 - pad, b.y0 - pad, b.z0 - pad, b.x1 + pad, b.y1 + pad, b.z1 + pad)).forEach(e => { var t = String(e.type); if (ZIll.test(t)) { t = t.split(':')[1]; c[t] = (c[t] || 0) + 1 } })
  return JSON.stringify(c)
}
function zspawners(level, b) {
  var c = {}
  baseEachChunk(level, b, (x, z) => { level.getChunk(x, z).getBlockEntities().forEach((pos, be) => {
    if (!(be instanceof BaseSpawnerEntity)) return
    var m = String(be.saveWithoutMetadata(level.registryAccess())).match(/minecraft:(pillager|vindicator|evoker|ravager|vex)/)
    var k = m ? m[1] : 'other'; c[k] = (c[k] || 0) + 1 }) })
  return JSON.stringify(c)
}
function zplace(level, id, n) {
  var reg = level.registryAccess().registryOrThrow(BpRegistries.STRUCTURE)
  var st = reg.get(BaseLocation.parse(id))
  if (!st) { zlog(id + ' НЕТ В РЕЕСТРЕ'); return null }
  var src = level.getChunkSource(), gen = src.getGenerator(), start = null
  for (var k = 0; k < 12 && (!start || !start.isValid()); k++) {
    var cp = new ZChunkPos(100 + n * 60, 100 + k)
    start = st.generate(level.registryAccess(), gen, gen.getBiomeSource(), src.randomState(), level.getStructureManager(), 1234 + k * 77, cp, 0, level, h => true)
  }
  if (!start.isValid()) { zlog(id + ' не сгенерировалась'); return null }
  var bb = start.getBoundingBox(), ps = []
  for (var x = bb.minX() >> 4; x <= bb.maxX() >> 4; x++) for (var z = bb.minZ() >> 4; z <= bb.maxZ() >> 4; z++) { level.setChunkForced(x, z, true); level.getChunk(x, z); ps.push([x, z]) }
  var sm = level.structureManager()
  sm.setStartForStructure(ZSection.bottomOf(level.getChunk(start.getChunkPos().x, start.getChunkPos().z)), st, start, level.getChunk(start.getChunkPos().x, start.getChunkPos().z))
  ps.forEach(p => {
    var c = new ZChunkPos(p[0], p[1]), ch = level.getChunk(p[0], p[1])
    sm.addReferenceForStructure(ZSection.bottomOf(ch), st, start.getChunkPos().toLong(), ch)
    start.placeInChunk(level, sm, gen, level.getRandom(), new ZBox(c.getMinBlockX(), level.getMinBuildHeight(), c.getMinBlockZ(), c.getMaxBlockX(), level.getMaxBuildHeight(), c.getMaxBlockZ()), c)
  })
  var b = { key: id + '@' + start.getChunkPos().x + ',' + start.getChunkPos().z, id: id, x0: 1e9, y0: 1e9, z0: 1e9, x1: -1e9, y1: -1e9, z1: -1e9 }
  start.getPieces().forEach(p => { var q = p.getBoundingBox(); b.x0 = Math.min(b.x0, q.minX()); b.y0 = Math.min(b.y0, q.minY()); b.z0 = Math.min(b.z0, q.minZ()); b.x1 = Math.max(b.x1, q.maxX()); b.y1 = Math.max(b.y1, q.maxY()); b.z1 = Math.max(b.z1, q.maxZ()) })
  b.ps = ps
  return b
}
function zstub() { return { isFake: () => false, isSpectator: () => false, username: 'Z', give: i => ZQ.got.push(i.count + 'x' + i.id), tell: t => {}, getX: () => 0, getY: () => 0, getZ: () => 0 } }
function zreward(level, b) {
  ZQ.got = []
  try { baseClear(level, b, zstub()) } catch (e) { ZQ.got.push('стоп:' + String(e).slice(0, 60)) }
  return ZQ.got.filter(s => /blueprint/.test(s)).length + ' :: ' + ZQ.got.join(' ').slice(0, 260)
}

const ZHolder = Java.loadClass('net.minecraft.core.HolderSet')
const ZRK = Java.loadClass('net.minecraft.resources.ResourceKey')
const ZNEW = ZKinds.slice(11)
function zmine(level, b, pad) { return level.getEntitiesWithin(AABB.of(b.x0 - pad, b.y0 - 60, b.z0 - pad, b.x1 + pad, b.y1 + 20, b.z1 + pad)).filter(e => e.persistentData.getString('mcpackBase') === b.key) }
function znext(server) {
  if (ZQ.i >= ZNEW.length) { zlog('END'); return }
  var n = ZQ.i++, id = ZNEW[n], level = server.overworld(), t0 = Date.now(), b = null, ps = [], stub = zstub(), mine = []
  try {
    var hit = level.findNearestMapStructure(HqTagKey.create(BpRegistries.STRUCTURE, BaseLocation.fromNamespaceAndPath('ztest', 's' + n)), new BaseBlockPos(0, 64, 0), 100, false)
    if (!hit) { zlog(id + ' рядом нет, ' + (Date.now() - t0) + ' мс'); server.scheduleInTicks(2, () => znext(server)); return }
    var p = hit, cx = p.getX() >> 4, cz = p.getZ() >> 4
    level.getChunk(cx, cz)
    var bs = basesInChunk(level, cx, cz).filter(q => q.id === id)
    if (!bs.length) { zlog(id + ' ОШИБКА: старт не найден у ' + p); server.scheduleInTicks(2, () => znext(server)); return }
    b = bs[0]
    for (var x = (b.x0 >> 4) - 1; x <= (b.x1 >> 4) + 1; x++) for (var z = (b.z0 >> 4) - 1; z <= (b.z1 >> 4) + 1; z++) { level.setChunkForced(x, z, true); level.getChunk(x, z); ps.push([x, z]) }
    zlog(id + ' @ ' + b.x0 + ' ' + b.y0 + ' ' + b.z0 + ' размер ' + (b.x1 - b.x0 + 1) + 'x' + (b.y1 - b.y0 + 1) + 'x' + (b.z1 - b.z0 + 1) + ' поиск ' + (Date.now() - t0) + ' мс')
  } catch (e) { zlog(id + ' ОШИБКА ' + e); server.scheduleInTicks(2, () => znext(server)); return }
  server.scheduleInTicks(80, () => {
    try {
      stub.getX = () => b.x0; stub.getY = () => b.y0; stub.getZ = () => b.z0; stub.displayClientMessage = () => {}
      zlog('  до: ' + zmobs(level, b, 8) + ' спавнеры ' + zspawners(level, b))
      baseVisit(level, stub, b)
      zlog('  заселена: ' + baseState(server, b.key))
    } catch (e) { zlog('  ОШИБКА2 ' + e) }
    server.scheduleInTicks(300, () => {
      try {
        baseVisit(level, stub, b)
        mine = zmine(level, b, 40)
        var wet = 0, ys = [], caps = [], un = 0
        mine.forEach(m => { if (m.isInWater()) wet++; ys.push(Math.floor(m.getY())); if (m.persistentData.getBoolean('mcpackBaseCaptain')) caps.push(Math.floor(m.getX()) + ' ' + Math.floor(m.getY()) + ' ' + Math.floor(m.getZ())); if (!/tacz/.test(String(m.mainHandItem.id))) un++ })
        ys.sort((q, w) => q - w)
        zlog('  через 15 с: гарнизон жив ' + mine.length + ', в воде ' + wet + ', без пушки ' + un + ', высоты ' + ys.join(',') + ', капитаны ' + caps.join(' / '))
        zlog('  чужие: ' + zmobs(level, b, 8) + ' спавнеры ' + zspawners(level, b))
        mine.forEach(m => m.kill())
      } catch (e) { zlog('  ОШИБКА3 ' + e) }
      server.scheduleInTicks(5, () => {
        zlog('  после гибели всех: ' + baseState(server, b.key).getString('state'))
        zlog('  чертежей ' + zreward(level, b))
        ps.forEach(q => level.setChunkForced(q[0], q[1], false)); znext(server)
      })
    })
  })
}
ServerEvents.loaded(event => { event.server.persistentData.putInt('epoch', 2); event.server.scheduleInTicks(40, () => znext(event.server)) })
