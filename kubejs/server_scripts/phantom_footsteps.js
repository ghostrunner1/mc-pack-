// Фантомные шаги (замена мода The Footsteps, у которого шаги каждые 3–6 секунд и нет конфига).
// Раз в 10–25 минут за спиной игрока в выживании кто-то подбегает: 6 шагов с 8 блоков до 2.
// Звук шага берётся от блока под точкой, так что на камне и дереве звучит по-разному.
const FS_MIN_TICKS = 20 * 60 * 10
const FS_MAX_TICKS = 20 * 60 * 25
const FS_STEPS = 6
const FS_STEP_TICKS = 5
const FsSoundSource = Java.loadClass('net.minecraft.sounds.SoundSource')
const FsBlockPos = Java.loadClass('net.minecraft.core.BlockPos')

// KubeJS переименовывает часть методов игры (getGameTime → getTime, getYRot → getYaw), берём то имя, которое есть.
function fsNow(server) {
  var level = server.overworld()
  return Number(typeof level.getTime === 'function' ? level.getTime() : level.getGameTime())
}

function fsYaw(pl) {
  return Number(typeof pl.getYaw === 'function' ? pl.getYaw() : pl.getYRot())
}

function fsSchedule(server, pl) {
  var wait = FS_MIN_TICKS + Math.floor(Math.random() * (FS_MAX_TICKS - FS_MIN_TICKS))
  pl.persistentData.putLong('phantomStepsNext', fsNow(server) + wait)
}

function fsStep(pl, dist) {
  if (!pl.isAlive()) return
  var level = pl.level
  var yaw = fsYaw(pl) * Math.PI / 180
  var x = pl.getX() + Math.sin(yaw) * dist
  var z = pl.getZ() - Math.cos(yaw) * dist
  var top = Math.floor(pl.getY()) + 2
  for (var y = top; y > top - 8; y--) {
    var pos = FsBlockPos.containing(x, y, z)
    var state = level.getBlockState(pos)
    if (!state.isAir() && state.isSolid()) {
      var sound = state.getSoundType().getStepSound()
      level.playSound(null, x, y + 1, z, sound, FsSoundSource.HOSTILE, 0.8, 0.9 + Math.random() * 0.2)
      return
    }
  }
}

function fsQueue(server, pl, i) {
  var dist = 8 - i * (6 / (FS_STEPS - 1))
  server.scheduleInTicks(1 + i * FS_STEP_TICKS, () => fsStep(pl, dist))
}

function fsCheck(server, pl) {
  if (pl.isCreative() || pl.isSpectator() || pl.isSleeping() || pl.isPassenger()) return
  var pd = pl.persistentData
  if (!pd.contains('phantomStepsNext')) {
    fsSchedule(server, pl)
    return
  }
  if (fsNow(server) < Number(pd.getLong('phantomStepsNext'))) return
  fsSchedule(server, pl)
  for (var i = 0; i < FS_STEPS; i++) fsQueue(server, pl, i)
}

ServerEvents.tick(event => {
  var server = event.server
  if (server.tickCount % 20 !== 0) return
  try {
    server.players.forEach(pl => fsCheck(server, pl))
  } catch (err) {
    console.error('[phantom_footsteps] ' + err)
  }
})

// Тест: /phantomsteps — запустить шаги сразу (оператор).
function fsTestCommand(ctx) {
  try {
    var pl = ctx.source.getPlayerOrException()
    for (var i = 0; i < FS_STEPS; i++) fsQueue(ctx.source.server, pl, i)
  } catch (err) {
    ctx.source.sendSystemMessage(Text.red('/phantomsteps: ' + err))
  }
  return 1
}

ServerEvents.commandRegistry(event => {
  var Commands = event.commands
  event.register(Commands.literal('phantomsteps').requires(src => src.hasPermission(2)).executes(ctx => fsTestCommand(ctx)))
})
