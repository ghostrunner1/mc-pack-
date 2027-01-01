// Моды будущих эпох стоят закрытыми и открываются сами, когда эпоха наступила. Убирать файл не нужно.
// Рецепты читаются раньше мира, поэтому открытая эпоха лежит в EPOCH_LOCK_FILE. Если она разошлась
// с эпохой мира, файл обновляется и рецепты один раз перезагружаются (сервер на это время подвисает).
const EPOCH_LOCK_FILE = 'kubejs/config/epoch_lock.json'
const EPOCH_LOCK_STA = 5
const EPOCH_LOCK_NORTHSTAR = 6
const EPOCH_LOCK_RIFTBORNE = 7
const EPOCH_LOCK_STA_BOMBS = /^sta:(nuclear_bomb_.*|.*_fuse|high_explosive|explosive_lens|firing_set|fusion_secondary|neutron_initiator|uranium_pit|unfinished_warhead_part|depleted_uranium_tamper)$/
const EPOCH_LOCK_STA_ELECTRIC = /^sta:(electric_generator|accumulator|horizontal_accumulator|cable.*|insulated_cable|steel_cable|insulated_steel_cable)$/
const EPOCH_LOCK_ENCH_TAGS = ['in_enchanting_table', 'non_treasure', 'tradeable', 'on_random_loot', 'on_mob_spawn_equipment', 'on_traded_equipment']

function epochLockRead() {
  try {
    var saved = JsonIO.read(EPOCH_LOCK_FILE)
    return saved && saved.opened ? Number(saved.opened) : 0
  } catch (e) {
    return 0
  }
}

const EPOCH_LOCK_OPENED = epochLockRead()
const EPOCH_LOCK_STATE = { busy: false }

// Рецепты ракеты Northstar — в rocket.js: родные убраны навсегда, наши появляются с EPOCH_LOCK_NORTHSTAR
ServerEvents.recipes(event => {
  // Split the Atom: бомб и электрики в сборке нет никогда, сама АЭС открывается с EPOCH_LOCK_STA
  event.remove({ output: EPOCH_LOCK_STA_BOMBS })
  event.remove({ output: EPOCH_LOCK_STA_ELECTRIC })
  if (EPOCH_LOCK_OPENED < EPOCH_LOCK_STA) {
    event.remove({ mod: 'sta' })
    event.remove({ output: /^sta:/ })
  }
  if (EPOCH_LOCK_OPENED < EPOCH_LOCK_RIFTBORNE) {
    event.remove({ mod: 'create_riftborne' })
    event.remove({ output: /^create_riftborne:/ })
  }
})

// Зачарования Riftborne иначе выпадают в обычном столе, у жителей и в луте
ServerEvents.tags('enchantment', event => {
  if (EPOCH_LOCK_OPENED >= EPOCH_LOCK_RIFTBORNE) return
  EPOCH_LOCK_ENCH_TAGS.forEach(tag => event.remove('minecraft:' + tag, /^create_riftborne:/))
})

ServerEvents.tick(event => {
  var server = event.server
  if (EPOCH_LOCK_STATE.busy || server.tickCount % 100 != 0) return
  var epoch = epochData(server).getInt('epoch')
  var need = epoch >= EPOCH_LOCK_RIFTBORNE ? EPOCH_LOCK_RIFTBORNE : epoch >= EPOCH_LOCK_NORTHSTAR ? EPOCH_LOCK_NORTHSTAR : epoch >= EPOCH_LOCK_STA ? EPOCH_LOCK_STA : 0
  if (need == EPOCH_LOCK_OPENED) return
  EPOCH_LOCK_STATE.busy = true
  JsonIO.write(EPOCH_LOCK_FILE, { opened: need })
  if (epochLockRead() != need) {
    console.error('Замок эпох: не удалось записать ' + EPOCH_LOCK_FILE + ', рецепты не обновлены')
    return
  }
  console.info('Замок эпох: было ' + EPOCH_LOCK_OPENED + ', стало ' + need + ', перезагружаю рецепты')
  server.tell(Text.yellow('Открываются рецепты новой эпохи, сервер подвиснет секунд на 10–20.'))
  server.scheduleInTicks(40, () => server.runCommandSilent('reload'))
})
