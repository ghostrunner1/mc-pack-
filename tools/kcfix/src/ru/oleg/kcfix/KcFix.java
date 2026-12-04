package ru.oleg.kcfix;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.WeakHashMap;

import net.minecraft.world.effect.MobEffectInstance;
import net.minecraft.world.effect.MobEffects;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.level.Level;
import net.neoforged.bus.api.EventPriority;
import net.neoforged.fml.common.Mod;
import net.neoforged.neoforge.common.NeoForge;
import net.neoforged.neoforge.event.entity.living.MobEffectEvent;
import net.neoforged.neoforge.event.tick.ServerTickEvent;

@Mod("kcfix")
public class KcFix {
    private static final int SPEED_NEEDED = 6;
    private static final long WINDOW = 40;

    private record Speed(int amp, long time) {}
    private static final Map<LivingEntity, Speed> SPEED = new WeakHashMap<>();
    private static final List<LivingEntity> PENDING = new ArrayList<>();
    private static volatile boolean broken = false;

    public KcFix() {
        NeoForge.EVENT_BUS.addListener(EventPriority.LOWEST, KcFix::onAdded);
        NeoForge.EVENT_BUS.addListener(EventPriority.NORMAL, KcFix::onTick);
    }

    private static void onAdded(MobEffectEvent.Added event) {
        if (broken) return;
        try { added(event); } catch (Throwable t) { broken = true; System.err.println("[kcfix] disabled: " + t); }
    }

    private static void onTick(ServerTickEvent.Post event) {
        if (broken || PENDING.isEmpty()) return;
        try { tick(); } catch (Throwable t) { broken = true; PENDING.clear(); System.err.println("[kcfix] disabled: " + t); }
    }

    private static void added(MobEffectEvent.Added event) {
        LivingEntity e = event.getEntity();
        MobEffectInstance inst = event.getEffectInstance();
        if (e == null || inst == null) return;
        Level level = e.level();
        if (level == null || level.isClientSide()) return;
        long now = level.getGameTime();
        Object effect = inst.getEffect();
        if (effect == null) return;
        if (effect == MobEffects.MOVEMENT_SPEED || effect.equals(MobEffects.MOVEMENT_SPEED)) {
            Speed old = SPEED.get(e);
            int amp = inst.getAmplifier();
            if (old != null && now - old.time() <= WINDOW && old.amp() > amp) amp = old.amp();
            SPEED.put(e, new Speed(amp, now));
            return;
        }
        if ((effect == MobEffects.MOVEMENT_SLOWDOWN || effect.equals(MobEffects.MOVEMENT_SLOWDOWN))
                && inst.getAmplifier() == 5 && inst.getDuration() <= 20) {
            Speed s = SPEED.get(e);
            if (s != null && now - s.time() <= WINDOW && s.amp() >= SPEED_NEEDED) PENDING.add(e);
        }
    }

    private static void tick() {
        List<LivingEntity> list = new ArrayList<>(PENDING);
        PENDING.clear();
        for (LivingEntity e : list) {
            MobEffectInstance cur = e.getEffect(MobEffects.MOVEMENT_SLOWDOWN);
            if (cur != null && cur.getAmplifier() == 5 && cur.getDuration() <= 20) e.removeEffect(MobEffects.MOVEMENT_SLOWDOWN);
        }
    }
}
