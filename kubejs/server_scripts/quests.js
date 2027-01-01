// Связь сборки с книгой квестов (сама книга — tools/quests/book.py).
// 1) Все игроки — одна команда FTB Teams: первый вошедший создаёт её, остальные попадают туда при входе.
//    Кто вышел из команды сам, обратно не попадёт.
// 2) Скрытые достижения mcpack:quest/*: «любой предмет из списка» выдаёт сама игра, события — questGrant.
const QUEST_PARTY = 'Экипаж'
const QUEST_EVENTS = ['captain', 'base_small', 'base_large', 'general', 'sold', 'raid', 'killa', 'tagilla', 'psycho', 'land_moon', 'land_mars', 'warned', 'base_moon', 'base_mars', 'general_final']
const QuestTeams = Java.loadClass('dev.ftb.mods.ftbteams.data.TeamManagerImpl')

function questGrant(player, name) {
  if (!player || player.isFake()) return
  player.server.runCommandSilent('advancement grant ' + player.username + ' only mcpack:quest/' + name)
}

ServerEvents.generateData('after_mods', event => {
  var W = global.mcpackWeapons
  var any = (name, items) => event.json('mcpack:advancement/quest/' + name, {
    criteria: { has: { trigger: 'minecraft:inventory_changed', conditions: { items: [{ items: items }] } } }
  })
  QUEST_EVENTS.forEach(name => event.json('mcpack:advancement/quest/' + name, { criteria: { done: { trigger: 'minecraft:impossible' } } }))
  any('blueprint', W.guns.map(g => 'mcpack:blueprint_' + g[2]))
  any('ammo', ['tacz:ammo'])
  event.json('mcpack:advancement/quest/bench_ammo', { criteria: { has: { trigger: 'minecraft:inventory_changed', conditions: { items: [{ items: 'tacz:workbench_a', predicates: { 'minecraft:custom_data': '{BlockId:"tacz:ammo_workbench"}' } }] } } } })
  any('legend', W.guns.filter(g => g[6]).map(g => 'mcpack:blueprint_' + g[2]))
  any('armor_beta7', ['fracturepoint:beta7_chestplate'])
  any('armor_commander', ['fracturepoint:insurgency_commander_chestplate'])
  any('barrel_5', W.classes[5].map(c => 'mcpack:gun_barrel_' + c + '_5'))
  any('stock_5', W.classes[5].filter(c => c !== 'pistol').map(c => 'mcpack:gun_stock_' + c + '_5'))
  var rounds = {}
  Object.keys(CYBER_AMMO).forEach(id => {
    rounds[id] = { trigger: 'minecraft:inventory_changed', conditions: { items: [{ items: 'tacz:ammo', predicates: { 'minecraft:custom_data': '{AmmoId:"cyber_armorer:' + id + '"}' } }] } }
  })
  var mods = {}
  Object.keys(CYBER_ATTACHMENTS).forEach(id => {
    mods[id] = { trigger: 'minecraft:inventory_changed', conditions: { items: [{ items: 'tacz:attachment', predicates: { 'minecraft:custom_data': '{AttachmentId:"cyber_armorer:' + id + '"}' } }] } }
  })
  event.json('mcpack:advancement/quest/cyber_mod', { criteria: mods, requirements: [Object.keys(mods)] })
  event.json('mcpack:advancement/quest/cyber_ammo', { criteria: rounds, requirements: [Object.keys(rounds)] })
  any('rune', Object.keys(MAGIC_RUNES).map(r => 'irons_spellbooks:' + r + '_rune'))
  any('robe_school', MAGIC_ROBES.filter(a => a.rune).map(a => 'irons_spellbooks:' + a.set + '_chestplate'))
  any('armor_light', ['fracturepoint:ratnik_chestplate'])
  any('armor_middle', ['fracturepoint:fsb_soldier_chestplate'])
  any('armor_full', ['fracturepoint:sso_soldier_chestplate'])
  // Свиток эпохи — по уровню заклинания; если уровень с эпохой не вырос, он засчитан за более раннюю.
  var scrolls = [{}, {}, {}, {}, {}]
  for (var sp in MAGIC_SPELLS) {
    var lv = MAGIC_SPELLS[sp].levels
    for (var n = 0; n < lv.length; n++) {
      if (n > 0 && lv[n] === lv[n - 1]) continue
      scrolls[MAGIC_SPELLS[sp].epoch + n][sp] = { trigger: 'minecraft:inventory_changed', conditions: { items: [{ items: 'irons_spellbooks:scroll', components: magicScroll(sp, lv[n]).components }] } }
    }
  }
  scrolls.forEach((c, ep) => event.json('mcpack:advancement/quest/scroll_' + ep, { criteria: c, requirements: [Object.keys(c)] }))
  for (var e = 1; e <= 5; e++) {
    any('receiver_' + e, W.classes[e].map(c => 'mcpack:receiver_' + c + '_' + e))
    any('assembled_' + e, W.classes[e].map(c => 'mcpack:assembled_' + c + '_' + e))
    var criteria = {}
    var models = W.guns.filter(g => g[0] === e)
    var ids = models.map(g => g[2])
    models.forEach(g => {
      criteria[g[2]] = { trigger: 'minecraft:inventory_changed', conditions: { items: [{ items: 'tacz:modern_kinetic_gun', predicates: { 'minecraft:custom_data': '{GunId:"' + (g[5] || 'tacz') + ':' + g[2] + '"}' } }] } }
    })
    event.json('mcpack:advancement/quest/gun_' + e, { criteria: criteria, requirements: [ids] })
  }
})

PlayerEvents.loggedIn(event => {
  var player = event.player
  event.server.scheduleInTicks(20, () => { try { questJoin(event.server, player) } catch (e) { console.error('[quests] команда: ' + e) } })
})

function questJoin(server, player) {
  if (player.isFake() || player.isRemoved()) return
  var data = server.persistentData
  if (!data.contains('mcpackParty')) data.put('mcpackParty', { id: '', joined: {} })
  var party = data.getCompound('mcpackParty')
  var joined = party.getCompound('joined')
  var uuid = String(player.uuid)
  if (joined.getBoolean(uuid)) return
  var manager = QuestTeams.INSTANCE
  var current = manager.getTeamForPlayer(player)
  if (!current.isPresent()) return
  joined.putBoolean(uuid, true)
  if (current.get().isPartyTeam()) return
  var team = null
  manager.getTeams().forEach(t => { if (String(t.getId()) === party.getString('id')) team = t })
  if (team) team.join(player)
  else party.putString('id', String(manager.createPartyTeam(player, QUEST_PARTY, null, null).getId()))
}

EntityEvents.death('minecraft:pillager', event => {
  var mob = event.entity
  if (mob.isPatrolLeader() || String(mob.getItemBySlot('head').id) === 'minecraft:white_banner') questGrant(event.source.player, 'captain')
})
