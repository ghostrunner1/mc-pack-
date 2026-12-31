package ru.oleg.fixes;

import java.lang.reflect.Method;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Supplier;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.entity.Mob;
import net.minecraft.world.entity.ai.attributes.Attributes;
import net.minecraft.world.item.ItemStack;
import net.neoforged.neoforge.attachment.AttachmentType;
import net.neoforged.neoforge.registries.NeoForgeRegistries;

/** Ставит боссам (general.js, bosses.js) импланты Chromeware 1.4.3 по выбранной сборке. Без мода ничего не делает. */
public final class ChromeBoss {
    private ChromeBoss() {}

    /** Снять случайный хром, который мод раздаёт при появлении: иначе босс может стать киберпсихом. */
    public static void plain(Mob mob) {
        mob.getPersistentData().remove("chromeware_pending");
    }

    /**
     * Звать до addFreshEntity, с оружием в руках: поведение мод добавит сам при входе в мир.
     * build — имя из com.chromeware.mob.Build; tier — 1..5; psycho — нападает на всё живое;
     * need/avoid — импланты через запятую: набор случайный, поэтому перебираем, пока не подойдёт.
     */
    @SuppressWarnings({"unchecked", "rawtypes"})
    public static String outfit(Mob mob, String build, int tier, boolean psycho, String need, String avoid) throws ReflectiveOperationException {
        plain(mob);
        Class<?> mobs = Class.forName("com.chromeware.mob.ChromedMobs");
        Class<Enum> builds = (Class<Enum>) Class.forName("com.chromeware.mob.Build");
        Class<Enum> tiers = (Class<Enum>) Class.forName("com.chromeware.mob.Gear$Tier");
        Object b = Enum.valueOf(builds, build);
        Object t = Enum.valueOf(tiers, "T" + tier);
        Method archetype = builds.getMethod("archetype");
        Method outfit = Class.forName("com.chromeware.mob.Gear").getDeclaredMethod("outfit", Mob.class, builds, tiers);
        outfit.setAccessible(true);
        List<String> got = List.of();
        boolean fit = false;
        for (int i = 0; i < 200; i++) {
            clear(mob);
            mob.setData((AttachmentType) attachment(mobs, "ARCHETYPE"), archetype.invoke(b));
            mob.setData((AttachmentType) attachment(mobs, "BUILD"), b);
            if (psycho) mob.setData((AttachmentType) attachment(mobs, "CYBERPSYCHO"), true);
            outfit.invoke(null, mob, b, t);
            got = implants(mob);
            fit = has(got, need, true) && !has(got, avoid, false);
            if (fit) break;
        }
        // Импланты добавляют здоровье сверху: уменьшаем основу, чтобы у босса было ровно столько, сколько задано
        var health = mob.getAttribute(Attributes.MAX_HEALTH);
        double want = health.getBaseValue();
        for (int i = 0; i < 8 && Math.abs(health.getValue() - want) > 0.5; i++) health.setBaseValue(Math.max(1, health.getBaseValue() * want / health.getValue()));
        mob.setHealth(mob.getMaxHealth());
        return (fit ? "" : "НЕ ПОДОШЁЛ НИ ОДИН НАБОР: ") + String.join(" ", got);
    }

    /**
     * Внешний вид железа, звать после outfit. limbs — части из BodyPart через запятую: иллагерам мод сам ставит только руки.
     * metal и trim — цвета 0xRRGGBB вместо случайных.
     */
    @SuppressWarnings({"unchecked", "rawtypes"})
    public static void look(Mob mob, String limbs, int metal, int trim) throws ReflectiveOperationException {
        Class<?> frames = Class.forName("com.chromeware.body.CyberLimbs");
        Class<Enum> parts = (Class<Enum>) Class.forName("com.chromeware.body.BodyPart");
        Object frame = frames.getMethod("get", LivingEntity.class).invoke(null, mob);
        Method with = frames.getMethod("with", parts, boolean.class);
        for (String part : limbs.split(",")) frame = with.invoke(frame, Enum.valueOf(parts, part), true);
        mob.setData((AttachmentType) attachment(frames, "FRAMES"), frame);
        Class<?> colors = Class.forName("com.chromeware.cyberware.ImplantColors");
        Object paint = colors.getField("EMPTY").get(null);
        Method color = colors.getMethod("with", String.class, int.class);
        for (String implant : (List<String>) colors.getField("IMPLANTS").get(null)) {
            paint = color.invoke(paint, implant + ":brass", metal);
            paint = color.invoke(paint, implant + ":copper", trim);
        }
        mob.setData((AttachmentType) attachment(Class.forName("com.chromeware.cyberware.PlayerData"), "IMPLANT_COLORS"), paint);
    }

    /** Список имплантов моба, для журнала и проверок. */
    public static List<String> implants(LivingEntity mob) throws ReflectiveOperationException {
        List<String> out = new ArrayList<>();
        Class<?> loadout = Class.forName("com.chromeware.cyberware.Loadout");
        Object l = loadout.getMethod("get", LivingEntity.class).invoke(null, mob);
        for (Object s : (Iterable<?>) loadout.getMethod("stacks").invoke(l)) add(out, (ItemStack) s);
        return out;
    }

    private static void add(List<String> out, ItemStack stack) {
        if (!stack.isEmpty()) out.add(net.minecraft.core.registries.BuiltInRegistries.ITEM.getKey(stack.getItem()).getPath());
    }

    private static boolean has(List<String> got, String list, boolean all) {
        if (list == null || list.isEmpty()) return all;
        for (String id : list.split(",")) {
            boolean in = got.contains(id);
            if (all && !in) return false;
            if (!all && in) return true;
        }
        return all;
    }

    private static Object attachment(Class<?> mobs, String field) throws ReflectiveOperationException {
        return ((Supplier<?>) mobs.getField(field).get(null)).get();
    }

    private static void clear(Mob mob) {
        for (Map.Entry<?, AttachmentType<?>> e : NeoForgeRegistries.ATTACHMENT_TYPES.entrySet()) {
            if (NeoForgeRegistries.ATTACHMENT_TYPES.getKey(e.getValue()).getNamespace().equals("chromeware")) mob.removeData(e.getValue());
        }
    }
}
