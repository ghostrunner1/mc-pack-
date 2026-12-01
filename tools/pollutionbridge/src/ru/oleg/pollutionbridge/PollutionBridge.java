package ru.oleg.pollutionbridge;

import com.endertech.minecraft.mods.adpother.events.WorldEvents;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.neoforged.fml.common.Mod;
import net.neoforged.neoforge.fluids.FluidStack;

import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Mod("pollutionbridge")
public class PollutionBridge {
    private static final Set<String> SEEN = ConcurrentHashMap.newKeySet();

    public PollutionBridge() {
        System.out.println("[pollutionbridge] loaded: TFMG coke oven / blast furnace, Create blaze burner, C&A liquid blaze burner -> Pollution of the Realms");
    }

    private static boolean server(BlockEntity be) {
        Level level = be == null ? null : be.getLevel();
        return level != null && !level.isClientSide();
    }

    private static void first(String source) {
        if (SEEN.add(source)) System.out.println("[pollutionbridge] first emission from " + source);
    }

    public static void item(String source, ItemStack stack, int count, BlockEntity be) {
        try {
            if (count <= 0 || stack == null || stack.isEmpty() || !server(be)) return;
            WorldEvents.onFurnaceFuelBurned(stack, count, be);
            first(source);
        } catch (Throwable t) {
            if (SEEN.add("error:" + source)) {
                System.out.println("[pollutionbridge] " + source + " failed, further errors suppressed: " + t);
            }
        }
    }

    public static void fluid(String source, FluidStack drained, BlockEntity be) {
        try {
            if (drained == null || drained.isEmpty() || !server(be)) return;
            WorldEvents.onFuelBurned(drained, be);
            first(source);
        } catch (Throwable t) {
            if (SEEN.add("error:" + source)) {
                System.out.println("[pollutionbridge] " + source + " failed, further errors suppressed: " + t);
            }
        }
    }
}
