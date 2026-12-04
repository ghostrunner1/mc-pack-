package ru.oleg.worfix;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.entity.item.ItemEntity;
import net.minecraft.world.level.Level;
import net.neoforged.bus.api.EventPriority;
import net.neoforged.fml.common.Mod;
import net.neoforged.neoforge.common.NeoForge;
import net.neoforged.neoforge.event.entity.EntityJoinLevelEvent;
import net.neoforged.neoforge.event.entity.living.LivingDeathEvent;

@Mod("worfix")
public class WorFix {
    private static final Set<String> BOSSES = Set.of(
            "minecraft:ender_dragon", "minecraft:wither", "minecraft:warden",
            "jojowor:dio", "jojowor:jotaro_kujo");
    private static final String ARROW = "item.jojowor.stand_arrow";

    private record Death(Level level, long time, double x, double y, double z) {}
    private static final List<Death> DEATHS = new ArrayList<>();

    public WorFix() {
        NeoForge.EVENT_BUS.addListener(EventPriority.HIGHEST, WorFix::onDeath);
        NeoForge.EVENT_BUS.addListener(EventPriority.HIGHEST, WorFix::onJoin);
    }

    private static volatile boolean broken = false;

    private static void onDeath(LivingDeathEvent event) {
        if (broken) return;
        try { death(event); } catch (Throwable t) { broken = true; System.err.println("[worfix] disabled: " + t); }
    }

    private static void onJoin(EntityJoinLevelEvent event) {
        if (broken || DEATHS.isEmpty()) return;
        try { join(event); } catch (Throwable t) { broken = true; System.err.println("[worfix] disabled: " + t); }
    }

    private static void death(LivingDeathEvent event) {
        LivingEntity e = event.getEntity();
        if (e == null) return;
        Level level = e.level();
        if (level == null || level.isClientSide()) return;
        ResourceLocation id = EntityType.getKey(e.getType());
        if (id == null || !BOSSES.contains(id.toString())) return;
        long now = level.getGameTime();
        DEATHS.removeIf(d -> d.time() != now);
        DEATHS.add(new Death(level, now, e.getX(), e.getY(), e.getZ()));
    }

    private static void join(EntityJoinLevelEvent event) {
        Entity ent = event.getEntity();
        if (!(ent instanceof ItemEntity item)) return;
        Level level = event.getLevel();
        if (level == null || level.isClientSide()) return;
        if (item.getItem() == null || item.getItem().getItem() == null) return;
        if (!ARROW.equals(item.getItem().getItem().getDescriptionId())) return;
        long now = level.getGameTime();
        for (Death d : DEATHS) {
            if (d.level() == level && d.time() == now
                    && Math.abs(d.x() - item.getX()) < 0.01
                    && Math.abs(d.y() - item.getY()) < 0.01
                    && Math.abs(d.z() - item.getZ()) < 0.01) {
                event.setCanceled(true);
                return;
            }
        }
    }
}
