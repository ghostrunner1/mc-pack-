package ru.oleg.fixes.mixin;

import com.llamalad7.mixinextras.injector.ModifyExpressionValue;
import com.llamalad7.mixinextras.sugar.Local;
import com.simibubi.create.foundation.utility.BlockHelper;
import euphy.upo.create_cultivation.content.climate.CCDataMaps;
import euphy.upo.create_cultivation.content.greenhouse.GreenhouseCropTracker;
import java.util.ArrayList;
import java.util.List;
import net.minecraft.core.BlockPos;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.state.BlockState;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;

/**
 * Механизмы Create (комбайн, бур) отдают урожай мимо BlockDropsEvent, поэтому бонус теплицы Create: Cultivation
 * доставался только сбору руками. Тот же множитель и то же округление, что в GreenhouseCropBoostEvents.
 * Вне теплицы ничего не меняем.
 */
@Mixin(value = BlockHelper.class, remap = false)
public abstract class GreenhouseHarvestMixin {
    @ModifyExpressionValue(
            method = "destroyBlockAs",
            at = @At(value = "INVOKE", target = "Lnet/minecraft/world/level/block/Block;getDrops(Lnet/minecraft/world/level/block/state/BlockState;Lnet/minecraft/server/level/ServerLevel;Lnet/minecraft/core/BlockPos;Lnet/minecraft/world/level/block/entity/BlockEntity;Lnet/minecraft/world/entity/Entity;Lnet/minecraft/world/item/ItemStack;)Ljava/util/List;"))
    private static List<ItemStack> mcpack$greenhouseYield(List<ItemStack> drops, @Local(argsOnly = true) Level level, @Local(argsOnly = true) BlockPos pos, @Local BlockState state) {
        if (state.getBlockHolder().getData(CCDataMaps.CROP_CLIMATE) == null) return drops;
        var boost = GreenhouseCropTracker.get(level.dimension(), pos);
        if (boost == null || boost.yieldMultiplier() == 1.0) return drops;
        var out = new ArrayList<ItemStack>();
        for (var stack : drops) {
            int count = (int) Math.floor(stack.getCount() * boost.yieldMultiplier());
            if (count > 0) out.add(stack.copyWithCount(count));
        }
        return out;
    }
}
