package t;
import com.tacz.guns.api.entity.IGunOperator;
import net.minecraft.commands.Commands;
import net.minecraft.commands.arguments.EntityArgument;
import net.minecraft.world.entity.*;
import net.minecraft.world.phys.Vec3;
import net.neoforged.bus.api.*;
import net.neoforged.fml.common.Mod;
import net.neoforged.neoforge.common.NeoForge;
import net.neoforged.neoforge.event.RegisterCommandsEvent;
import net.neoforged.neoforge.event.entity.living.LivingDamageEvent;
import org.slf4j.*;
@Mod("tmod")
public class TMod {
  static final Logger L = LoggerFactory.getLogger("TMOD");
  public TMod() { NeoForge.EVENT_BUS.addListener(this::cmd); NeoForge.EVENT_BUS.addListener(this::dmg); }
  void dmg(LivingDamageEvent.Post e) {
    var t = e.getEntity(); var tags = t.getTags();
    L.info("[D] {} orig={} dealt={} -> {} hp={} armor={}", e.getSource().getMsgId(), e.getOriginalDamage(), e.getNewDamage(), tags, t.getHealth(), t.getArmorValue());
  }
  void cmd(RegisterCommandsEvent e) {
    e.getDispatcher().register(Commands.literal("tdraw").then(Commands.argument("s", EntityArgument.entity()).executes(c -> {
      var s = (LivingEntity) EntityArgument.getEntity(c, "s"); IGunOperator.fromLivingEntity(s).draw(s::getMainHandItem); return 1; })));
    e.getDispatcher().register(Commands.literal("tbolt").then(Commands.argument("s", EntityArgument.entity()).executes(c -> {
      IGunOperator.fromLivingEntity((LivingEntity) EntityArgument.getEntity(c, "s")).bolt(); return 1; })));
    e.getDispatcher().register(Commands.literal("tfire").then(Commands.argument("s", EntityArgument.entity()).then(Commands.argument("t", EntityArgument.entity()).executes(c -> {
      var s = (LivingEntity) EntityArgument.getEntity(c, "s"); var t = EntityArgument.getEntity(c, "t");
      Vec3 a = s.getEyePosition(), b = t.position().add(0, t.getBbHeight() * 0.55, 0); Vec3 d = b.subtract(a);
      float yaw = (float) Math.toDegrees(Math.atan2(-d.x, d.z)), pitch = (float) Math.toDegrees(-Math.atan2(d.y, Math.hypot(d.x, d.z)));
      L.info("[R] fire {}", IGunOperator.fromLivingEntity(s).shoot(() -> pitch, () -> yaw)); return 1; }))));
  }
}
