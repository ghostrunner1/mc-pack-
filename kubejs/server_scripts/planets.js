// Разбойники на Луне и Марсе. Первая высадка игрока на планету запускает отсчёт, у каждой планеты свой.
// До его конца базы там пустые. За день до прихода — перехваченная передача, потом высадка: базы занимает гарнизон
// (bases.js), дальше всё как на Земле: зачистки, капитаны, чертежи, повторное заселение, налёты на базу игрока (raids.js).
// Считаем тики сервера, пока на нём есть хоть один игрок: ни сон, ни /time set отсчёт не сбивают.
// Состояние: persistentData.mcpackPlanets.<планета>: state (none, wait, here), ticks, warned, x, z (место первой высадки), raid, raids.
// Админу: /planet — что где, /planet moon|mars start|skip|arrive|raid|reset.
// found — сколько ближайших баз назвать при высадке; squad — рядовых в налёте (от, до); raidDays — дней между налётами; killa — каждый третий налёт ведёт Килла.
const PLANETS = {
  'northstar:moon': { key: 'moon', name: 'Луна', base: 'northstar:lunar_base', found: 1, squad: [4, 5], raidDays: 8, killa: false },
  'northstar:mars': { key: 'mars', name: 'Марс', base: 'northstar:martian_base', found: 3, squad: [7, 9], raidDays: 6, killa: true }
}
const PLANET_DAY = 24000
const PLANET_WAIT = 5 * PLANET_DAY
const PLANET_WARN = PLANET_DAY
const PLANET_STEP = 20
const PlanetRocket = Java.loadClass('com.lightning.northstar.contraption.rocket.RocketContraptionEntity')
const PLANET_SEARCH = []       // очередь поиска баз: по одному запросу за раз, чтобы не подвешивать сервер

// Без этого замерзают за 12–24 секунды и задыхаются
ServerEvents.tags('entity_type', event => {
  event.add('northstar:can_survive_cold', '#minecraft:illager')
  event.add('northstar:doesnt_require_oxygen', '#minecraft:illager')
})

function planetOfBase(b) {
  for (var dim in PLANETS) {
    if (PLANETS[dim].base === b.id) return dim
  }
  return null
}

function planetState(server, dim) {
  var d = server.persistentData
  if (!d.contains('mcpackPlanets')) d.put('mcpackPlanets', {})
  var all = d.getCompound('mcpackPlanets')
  var key = PLANETS[dim].key
  if (!all.contains(key)) all.put(key, { state: 'none', ticks: 0, warned: false, x: 0, z: 0, raid: 0, raids: 0 })
  return all.getCompound(key)
}

function planetHeld(server, dim) {
  return planetState(server, dim).getString('state') === 'here'
}

function planetLevel(server, dim) {
  var hit = null
  server.getAllLevels().forEach(l => { if (String(l.dimension) === dim) hit = l })
  return hit
}

function planetSay(server, text, sound) {
  server.players.forEach(p => p.tell(text))
  server.runCommandSilent('execute as @a at @s run playsound ' + sound + ' master @s ~ ~ ~ 1 1')
}

function planetStart(server, dim, pos) {
  var st = planetState(server, dim)
  st.putString('state', 'wait')
  st.putInt('ticks', 0)
  st.putBoolean('warned', false)
  st.putInt('x', pos.getX())
  st.putInt('z', pos.getZ())
  console.info('[planets] ' + PLANETS[dim].name + ': первая высадка ' + pos.getX() + ' ' + pos.getZ() + ', отсчёт пошёл')
}

function planetWarn(server, dim) {
  planetState(server, dim).putBoolean('warned', true)
  planetSay(server, Text.red('⚔ Перехвачена передача: они знают, что вы здесь.').append(Text.gray(' (' + PLANETS[dim].name + ', остались сутки)')), 'minecraft:item.goat_horn.sound.1')
  console.info('[planets] ' + PLANETS[dim].name + ': предупреждение')
}

function planetArrive(server, dim) {
  var st = planetState(server, dim)
  var planet = PLANETS[dim]
  st.putString('state', 'here')
  st.putInt('raid', 0)
  planetSay(server, Text.darkRed('⚔ ' + planet.name + ': ' + (planet.found > 1 ? 'высадился десант разбойников. Они занимают базы.' : 'высадилась разведка разбойников. Они занимают базы.')), 'minecraft:item.goat_horn.sound.2')
  console.info('[planets] ' + planet.name + ': разбойники прилетели')
  // Кто где: ищем базы вокруг первой высадки и вокруг неё на шаг сетки построек
  var job = { dim: dim, hits: {}, from: [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]] }
  if (planet.found === 1) job.from = [[0, 0]]
  PLANET_SEARCH.push(job)
}

// Дом игрока рядом — эту базу не займут, не называем её
function planetLivesAt(server, dim, x, z) {
  return server.players.some(p => {
    var r = p.getRespawnPosition()
    return r && String(p.getRespawnDimension().location()) === dim && Math.hypot(r.getX() - x, r.getZ() - z) < 90
  })
}

function planetSearchStep(server) {
  var job = PLANET_SEARCH[0]
  var planet = PLANETS[job.dim]
  var st = planetState(server, job.dim)
  var level = planetLevel(server, job.dim)
  var step = job.from.shift()
  if (level && step) {
    var tag = HqTagKey.create(BpRegistries.STRUCTURE, BaseLocation.fromNamespaceAndPath('mcpack', planet.key + '_base'))
    var pos = level.findNearestMapStructure(tag, new BaseBlockPos(st.getInt('x') + step[0] * 640, 64, st.getInt('z') + step[1] * 640), planet.found === 1 ? 4 : 1, false)
    if (pos) job.hits[pos.getX() + ' ' + pos.getZ()] = { x: pos.getX(), z: pos.getZ() }
  }
  if (job.from.length > 0) return
  PLANET_SEARCH.shift()
  var hits = Object.keys(job.hits).map(k => job.hits[k]).filter(h => !planetLivesAt(server, job.dim, h.x, h.z))
  hits.sort((a, b) => Math.hypot(a.x - st.getInt('x'), a.z - st.getInt('z')) - Math.hypot(b.x - st.getInt('x'), b.z - st.getInt('z')))
  hits = hits.slice(0, planet.found)
  if (hits.length === 0) return
  var text = planet.name + ': разбойников видели у ' + (hits.length === 1 ? 'базы ' : 'баз ') + hits.map(h => 'X ' + h.x + ', Z ' + h.z).join('; ') + '.'
  server.players.forEach(p => p.tell(Text.gold(text)))
  console.info('[planets] ' + text)
}

// Ступил на планету: не сидит в ракете и стоит на земле
function planetLanded(p) {
  return !p.isSpectator() && !p.isCreative() && !p.isFake() && p.isAlive() && p.onGround() && !(p.getVehicle() instanceof PlanetRocket)
}

function planetRaided(server, dim) {
  var st = planetState(server, dim)
  st.putInt('raid', 0)
  st.putInt('raids', st.getInt('raids') + 1)
}

function planetRaidPlan(server, dim, st) {
  var planet = PLANETS[dim]
  st.putInt('raid', st.getInt('raid') + PLANET_STEP)
  if (st.getInt('raid') < planet.raidDays * PLANET_DAY || RAID_LIVE.raid || String(server.getWorldData().getDifficulty()) === 'PEACEFUL') return
  var level = planetLevel(server, dim)
  var homes = level ? raidHomes(level) : []
  if (homes.length === 0) return
  raidWarn(level, homes[Math.floor(Math.random() * homes.length)], planet.killa && (st.getInt('raids') + 1) % RAID_KILLA_EACH === 0)
}

ServerEvents.tick(event => {
  var server = event.server
  if (server.tickCount % PLANET_STEP !== 15 || server.players.length === 0) return
  try {
    if (PLANET_SEARCH.length > 0) planetSearchStep(server)
    for (var dim in PLANETS) {
      var st = planetState(server, dim)
      var state = st.getString('state')
      if (state === 'none') {
        server.players.forEach(p => {
          if (String(p.level.dimension) === dim && planetLanded(p) && st.getString('state') === 'none') planetStart(server, dim, p.blockPosition())
        })
      } else if (state === 'wait') {
        st.putInt('ticks', st.getInt('ticks') + PLANET_STEP)
        if (st.getInt('ticks') >= PLANET_WAIT) planetArrive(server, dim)
        else if (!st.getBoolean('warned') && st.getInt('ticks') >= PLANET_WAIT - PLANET_WARN) planetWarn(server, dim)
      } else planetRaidPlan(server, dim, st)
    }
  } catch (e) { console.error('[planets] ' + e) }
})

function planetDays(ticks) {
  return (Math.max(0, ticks) / PLANET_DAY).toFixed(1).replace('.', ',') + ' дн. (' + Math.ceil(Math.max(0, ticks) / 1200) + ' мин)'
}

function planetDescribe(server, dim) {
  var st = planetState(server, dim)
  var planet = PLANETS[dim]
  var state = st.getString('state')
  if (state === 'none') return planet.name + ': на планету ещё не высаживались'
  if (state === 'wait') return planet.name + ': до прихода ' + planetDays(PLANET_WAIT - st.getInt('ticks')) + (st.getBoolean('warned') ? ', предупреждение было' : ', предупреждение через ' + planetDays(PLANET_WAIT - PLANET_WARN - st.getInt('ticks')))
  return planet.name + ': разбойники здесь, налётов было ' + st.getInt('raids') + ', следующий не раньше чем через ' + planetDays(planet.raidDays * PLANET_DAY - st.getInt('raid'))
}

function planetCommand(ctx, dim, action) {
  try {
    var server = ctx.source.server
    var st = planetState(server, dim)
    var state = st.getString('state')
    if (action === 'start') planetStart(server, dim, BaseBlockPos.containing(ctx.source.position))
    if (action === 'skip') {
      // Первый раз — к предупреждению за сутки, второй — к самому приходу
      if (state === 'none') planetStart(server, dim, BaseBlockPos.containing(ctx.source.position))
      if (state !== 'here') st.putInt('ticks', st.getBoolean('warned') ? PLANET_WAIT - PLANET_STEP : PLANET_WAIT - PLANET_WARN - PLANET_STEP)
    }
    if (action === 'arrive') {
      if (state === 'none') planetStart(server, dim, BaseBlockPos.containing(ctx.source.position))
      planetArrive(server, dim)
    }
    if (action === 'raid') {
      var homes = raidHomes(planetLevel(server, dim))
      if (RAID_LIVE.raid) ctx.source.sendSystemMessage(Text.gray('Налёт уже идёт'))
      else if (homes.length === 0) ctx.source.sendSystemMessage(Text.gray('Нужен игрок в выживании не дальше ' + RAID_HOME + ' блоков от своей кровати на планете'))
      else raidWarn(planetLevel(server, dim), homes[0], PLANETS[dim].killa && (st.getInt('raids') + 1) % RAID_KILLA_EACH === 0)
    }
    if (action === 'reset') server.persistentData.getCompound('mcpackPlanets').remove(PLANETS[dim].key)
    ctx.source.sendSystemMessage(Text.of(planetDescribe(server, dim)))
  } catch (err) { ctx.source.sendSystemMessage(Text.red('/planet: ' + err)) }
  return 1
}

ServerEvents.commandRegistry(event => {
  var Commands = event.commands
  var root = Commands.literal('planet').requires(src => src.hasPermission(2)).executes(ctx => {
    for (var dim in PLANETS) ctx.source.sendSystemMessage(Text.of(planetDescribe(ctx.source.server, dim)))
    return 1
  })
  Object.keys(PLANETS).forEach(dim => {
    var node = Commands.literal(PLANETS[dim].key)
    ;['start', 'skip', 'arrive', 'raid', 'reset'].forEach(action => { node.then(Commands.literal(action).executes(ctx => planetCommand(ctx, dim, action))) })
    root.then(node)
  })
  event.register(root)
})
