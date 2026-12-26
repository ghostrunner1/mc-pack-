package ru.oleg.fixes;

import euphy.upo.create_cultivation.content.climate.CCDataMaps;
import euphy.upo.create_cultivation.content.greenhouse.GreenhouseCropTracker;
import net.minecraft.core.BlockPos;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.state.BlockState;

/** Множитель урожая теплицы на время клика правой кнопкой по растению. */
public final class GreenhousePick {
    private static final ThreadLocal<Double> YIELD = new ThreadLocal<>();

    private GreenhousePick() {}

    /** Возвращает прежнее значение, его надо вернуть через {@link #end}. */
    public static Double begin(Level level, BlockPos pos, BlockState state) {
        var previous = YIELD.get();
        if (level.isClientSide || state.getBlockHolder().getData(CCDataMaps.CROP_CLIMATE) == null) return previous;
        var boost = GreenhouseCropTracker.get(level.dimension(), pos);
        if (boost != null && boost.yieldMultiplier() != 1.0) YIELD.set(boost.yieldMultiplier());
        return previous;
    }

    public static void end(Double previous) {
        if (previous == null) YIELD.remove();
        else YIELD.set(previous);
    }

    public static ItemStack apply(ItemStack stack) {
        var yield = YIELD.get();
        if (yield == null || stack.isEmpty()) return stack;
        return stack.copyWithCount((int) Math.floor(stack.getCount() * yield));
    }
}
